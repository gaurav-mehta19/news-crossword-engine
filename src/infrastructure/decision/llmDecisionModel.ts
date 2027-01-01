import { z } from "zod";
import type {
  Answers,
  DecisionCase,
  DecisionModel,
  DecisionRequest,
  Question,
  Questions,
  TextModel,
} from "../../application/ports";
import { chunk } from "../../shared/async";
import { clamp } from "../../shared/text";

const CASES_PER_CALL = 24;
const TOKENS_PER_CASE = 90;
const BASE_OUTPUT_TOKENS = 900;

const describeQuestion = (key: string, question: Question): string => {
  switch (question.type) {
    case "noul":
      return `- "${key}": a probability from 0 to 1 that the answer is yes. ${question.ask}`;
    case "score":
      return `- "${key}": a number from 0 to ${question.rubric.length - 1}. ${question.ask} ${question.rubric.map((level, index) => `${index} = ${level}`).join("; ")}.`;
    case "choice":
      return `- "${key}": exactly one label. ${question.ask} ${Object.entries(question.options)
        .map(([label, meaning]) => `${label} = ${meaning}`)
        .join("; ")}.`;
  }
};

const fieldSchema = (question: Question): z.ZodType => {
  if (question.type === "choice") {
    return z.enum(Object.keys(question.options) as [string, ...string[]]);
  }
  return z.number();
};

const normalize = (question: Question, value: unknown): unknown => {
  if (question.type === "noul") return clamp(Number(value), 0, 1);
  if (question.type === "score") return clamp(Number(value), 0, question.rubric.length - 1);
  return value;
};

const renderCase = (entry: DecisionCase): string =>
  `CASE ${entry.id}\n${JSON.stringify(entry.state)}`;

export class LlmDecisionModel implements DecisionModel {
  constructor(private readonly textModel: TextModel) {}

  async decide<Q extends Questions>(request: DecisionRequest<Q>): Promise<Map<string, Answers<Q>>> {
    const keys = Object.keys(request.questions);
    const schema = z.object({
      results: z.array(
        z.object({
          id: z.string(),
          ...Object.fromEntries(
            keys.map((key) => [key, fieldSchema(request.questions[key] as Question)]),
          ),
        }),
      ),
    });
    const system = `You make careful, independent judgements. ${request.context}

For every case answer these questions:
${keys.map((key) => describeQuestion(key, request.questions[key] as Question)).join("\n")}

Return one result per case, using the case id exactly as given.`;

    const decisions = new Map<string, Answers<Q>>();
    const batches = chunk(request.cases, CASES_PER_CALL);
    for (const [index, batch] of batches.entries()) {
      const { results } = await this.textModel.generate({
        role: "judge",
        task: `${request.task}:batch-${index + 1}`,
        system,
        prompt: batch.map(renderCase).join("\n\n"),
        schema,
        maxOutputTokens: BASE_OUTPUT_TOKENS + batch.length * TOKENS_PER_CASE,
      });
      const known = new Set(batch.map((entry) => entry.id));
      for (const result of results as Record<string, unknown>[]) {
        const id = String(result.id);
        if (!known.has(id)) continue;
        decisions.set(
          id,
          Object.fromEntries(
            keys.map((key) => [key, normalize(request.questions[key] as Question, result[key])]),
          ) as Answers<Q>,
        );
      }
    }
    return decisions;
  }
}
