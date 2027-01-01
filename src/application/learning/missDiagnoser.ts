import { PERSONAS, type PersonaId } from "../../domain/personas";
import { choice, type DecisionModel } from "../ports";
import type { RoundReview } from "./roundReview";

const QUESTIONS = {
  cause: choice("Why did this solver fail to get the answer?", {
    no_access:
      "The fact needed was not in anything this solver read and the clue offered no other way in",
    vague_clue:
      "The solver had the facts, but the clue fits several answers or points somewhere else",
    near_miss: "The guess was a variant, synonym or closely related name of the right answer",
    obscure_answer:
      "The answer is an unfamiliar word or name that is hard to produce even for a reader of the story",
  }),
} as const;

export type MissCause = keyof typeof QUESTIONS.cause.options;

export const MISS_CAUSE_MEANING: Record<MissCause, string> = {
  no_access: "needed a fact the solver never read",
  vague_clue: "clue fit more than one answer",
  near_miss: "guess was a close variant",
  obscure_answer: "answer too unfamiliar to produce",
};

export interface Diagnosis {
  readonly persona: PersonaId;
  readonly wordId: string;
  readonly answer: string;
  readonly guesses: readonly string[];
  readonly cause: MissCause;
}

export class MissDiagnoser {
  constructor(private readonly decisionModel: DecisionModel) {}

  async diagnose(review: RoundReview): Promise<Diagnosis[]> {
    const misses = review.words.flatMap((word) =>
      PERSONAS.flatMap((persona) => {
        const outcome = word.outcomes[persona.id];
        if (outcome.result !== "missed") return [];
        return [{ id: `${persona.id}:${word.id}`, persona, word, outcome }];
      }),
    );
    if (misses.length === 0) return [];

    const verdicts = await this.decisionModel.decide({
      task: "diagnose-misses",
      context:
        "Each case is one crossword clue a solver failed. The solver read full articles only on their own topic and saw just the headlines of everything else.",
      cases: misses.map((miss) => ({
        id: miss.id,
        state: {
          solver: miss.persona.label,
          solver_read: miss.outcome.access === "fan" ? "the full article" : "only the headline",
          answer_printed_in_headline: miss.word.answerInHeadline,
          clue: miss.word.clue,
          answer: miss.word.answer,
          guesses: miss.outcome.guesses.map((guess) => guess || "(no answer)"),
        },
      })),
      questions: QUESTIONS,
    });

    return misses.flatMap((miss) => {
      const verdict = verdicts.get(miss.id);
      if (!verdict) return [];
      return [
        {
          persona: miss.persona.id,
          wordId: miss.word.id,
          answer: miss.word.answer,
          guesses: miss.outcome.guesses,
          cause: verdict.cause,
        },
      ];
    });
  }
}
