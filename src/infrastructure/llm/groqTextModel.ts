import { z } from "zod";
import type { Logger, ModelRole, TextModel, TextRequest } from "../../application/ports";
import { createSerialQueue, sleep } from "../../shared/async";
import { UpstreamError } from "../../shared/errors";
import { HttpStatus, requestJson } from "../http/httpClient";
import { estimateTokens, TokenBudget } from "./tokenBudget";

const SERVICE = "Groq";
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const TOKENS_PER_MINUTE = 8000;
const OUTPUT_ATTEMPTS = 2;
const BASE_SEED = 7;

const CompletionSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({ content: z.string().nullable() }),
        finish_reason: z.string().nullable().optional(),
      }),
    )
    .min(1),
  usage: z.object({ total_tokens: z.number() }).optional(),
});

interface ModelLane {
  readonly enqueue: ReturnType<typeof createSerialQueue>;
  readonly budget: TokenBudget;
}

const supportsReasoningEffort = (model: string): boolean => model.startsWith("openai/gpt-oss");

const schemaName = (task: string): string => task.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60);

export class GroqTextModel implements TextModel {
  private readonly lanes = new Map<string, ModelLane>();

  constructor(
    private readonly apiKey: string,
    private readonly models: Readonly<Record<ModelRole, string>>,
    private readonly logger: Logger,
  ) {}

  generate<T>(request: TextRequest<T>): Promise<T> {
    const model = this.models[request.role];
    const lane = this.laneFor(model);
    return lane.enqueue(async () => {
      let lastError: UpstreamError | null = null;
      for (let attempt = 0; attempt < OUTPUT_ATTEMPTS; attempt += 1) {
        try {
          return await this.complete(model, lane.budget, request, BASE_SEED + attempt);
        } catch (error) {
          if (!(error instanceof UpstreamError) || error.code !== "UPSTREAM_BAD_OUTPUT")
            throw error;
          lastError = error;
          this.logger.warn("model returned unusable output; retrying", {
            task: request.task,
            model,
            reason: error.message,
          });
        }
      }
      throw lastError;
    });
  }

  private laneFor(model: string): ModelLane {
    const existing = this.lanes.get(model);
    if (existing) return existing;
    const lane = { enqueue: createSerialQueue(), budget: new TokenBudget(TOKENS_PER_MINUTE) };
    this.lanes.set(model, lane);
    return lane;
  }

  private async complete<T>(
    model: string,
    budget: TokenBudget,
    request: TextRequest<T>,
    seed: number,
  ): Promise<T> {
    const { $schema: _dialect, ...jsonSchema } = z.toJSONSchema(request.schema) as Record<
      string,
      unknown
    >;
    const estimate =
      estimateTokens(request.system) + estimateTokens(request.prompt) + request.maxOutputTokens;
    const waitMs = budget.waitFor(estimate);
    if (waitMs > 0) {
      this.logger.info("waiting for token budget", { model, seconds: Math.ceil(waitMs / 1000) });
      await sleep(waitMs);
    }
    budget.spend(estimate);

    const response = await this.send(model, request, jsonSchema, seed);
    budget.sync(response.headers);

    const completion = CompletionSchema.safeParse(response.body);
    const content = completion.success ? completion.data.choices[0]?.message.content : null;
    if (!content) {
      throw new UpstreamError("UPSTREAM_BAD_OUTPUT", SERVICE, "empty completion", response.status);
    }
    let payload: unknown;
    try {
      payload = JSON.parse(content);
    } catch (cause) {
      throw new UpstreamError(
        "UPSTREAM_BAD_OUTPUT",
        SERVICE,
        "completion is not valid JSON",
        response.status,
        { task: request.task },
        cause,
      );
    }
    const parsed = request.schema.safeParse(payload);
    if (!parsed.success) {
      throw new UpstreamError(
        "UPSTREAM_BAD_OUTPUT",
        SERVICE,
        "completion does not match the requested schema",
        response.status,
        { task: request.task, issues: parsed.error.issues.slice(0, 5) },
      );
    }
    this.logger.info("model call done", {
      task: request.task,
      model,
      tokens: completion.success ? completion.data.usage?.total_tokens : undefined,
    });
    return parsed.data;
  }

  private async send<T>(
    model: string,
    request: TextRequest<T>,
    jsonSchema: Record<string, unknown>,
    seed: number,
  ) {
    try {
      return await requestJson({
        service: SERVICE,
        url: ENDPOINT,
        method: "POST",
        headers: { authorization: `Bearer ${this.apiKey}` },
        timeoutMs: 120_000,
        body: {
          model,
          temperature: 0,
          seed,
          max_completion_tokens: request.maxOutputTokens,
          ...(supportsReasoningEffort(model) ? { reasoning_effort: "low" } : {}),
          messages: [
            { role: "system", content: request.system },
            { role: "user", content: request.prompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: schemaName(request.task), strict: true, schema: jsonSchema },
          },
        },
      });
    } catch (error) {
      if (
        error instanceof UpstreamError &&
        error.httpStatus === HttpStatus.badRequest &&
        /json|schema|generat/i.test(error.message)
      ) {
        throw new UpstreamError(
          "UPSTREAM_BAD_OUTPUT",
          SERVICE,
          error.message,
          error.httpStatus,
          { task: request.task },
          error,
        );
      }
      throw error;
    }
  }
}
