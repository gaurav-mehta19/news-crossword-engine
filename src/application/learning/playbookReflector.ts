import { z } from "zod";
import { CLUE_CLASS_MEANING } from "../../domain/difficulty/clueClass";
import { PERSONAS, TARGET_BAND } from "../../domain/personas";
import { REJECTION_MEANING, type RejectionReason } from "../creator/candidateScreen";
import type { PoolReport } from "../creator/creatorAgent";
import { MAX_PLAYBOOK_RULES } from "../creator/creatorState";
import type { TextModel } from "../ports";
import { type Diagnosis, MISS_CAUSE_MEANING } from "./missDiagnoser";
import type { RoundReview } from "./roundReview";

const ReflectionSchema = z.object({
  takeaways: z.array(z.string()),
  playbook: z.array(z.string()),
});

export interface Reflection {
  readonly takeaways: string[];
  readonly playbook: string[];
}

const SYSTEM = `You coach the clue writer of a daily news crossword. Three solvers played the latest puzzle: each read full articles on one topic and only the headlines of everything else. The goal is for every solver to get ${TARGET_BAND.min} or ${TARGET_BAND.max} of the 8 words: fewer means too hard, more means too easy.

A separate statistical model decides how many words of each topic and kind go into the grid, so never write rules about quantities, balance or which topic gets which kind. Your job is only the clue-writing playbook: standing instructions that make each kind of clue behave as intended.
- headline clues: any solver who glanced at the headline should get them.
- deep clues: only a solver who read the article should get them. Before the puzzle is built, the writer's own model tries every body-only clue without the article, seeing just the headline and the first letter. A clue it cannot answer is deep.
- hinted clues: body-only clues that failed that closed-book check, so a headline-only solver often gets them.
Look for where a kind misbehaved: a deep clue a headline-only solver solved, a headline clue such a solver missed, any clue a solver who read the article missed, or a wrong guess that fitted the clue just as well.

Hard limits the writer can never break. A draft that breaks one is thrown away before the puzzle is built, so a rule that asks for it destroys clues:
- A clue never contains its own answer. A headline clue therefore cannot quote the headline or reuse the answer word; it has to describe the story clearly enough that a solver recognises the headline and picks the missing word out of it.
- A clue has at most 14 words. An answer is one word of 3 to 9 letters that is printed in the article.
WRITER CHECK reports how many drafts written under the current playbook were thrown away and why. If a limit was broken often, the playbook rule that caused it must be dropped or rewritten first.

Rules for the playbook:
- Base every rule on what the play log shows, not on general crossword advice.
- Each rule is one imperative sentence of at most 25 words about how to choose answers or phrase clues of a given kind.
- Keep rules that still hold and copy them word for word; rewrite a rule only when this round's evidence refines it; drop rules the evidence contradicts.
- At most ${MAX_PLAYBOOK_RULES} rules. Never mention specific answers, people or stories, because every puzzle uses a different day's news.

Return the complete revised playbook, plus up to three one-sentence takeaways describing what this round showed.`;

const playLog = (review: RoundReview, diagnoses: readonly Diagnosis[]): string => {
  const causeOf = new Map(
    diagnoses.map((diagnosis) => [`${diagnosis.persona}:${diagnosis.wordId}`, diagnosis.cause]),
  );
  const words = review.words.map((word) => {
    const perSolver = PERSONAS.map((persona) => {
      const outcome = word.outcomes[persona.id];
      const cause = causeOf.get(`${persona.id}:${word.id}`);
      const guesses = outcome.guesses.map((guess) => guess || "(blank)").join(" then ");
      const detail =
        outcome.result === "unreached"
          ? "gave up before trying"
          : `${outcome.result}${guesses ? ` [${guesses}]` : ""}${cause ? ` (${MISS_CAUSE_MEANING[cause]})` : ""}`;
      return `  - ${persona.label} (${outcome.access === "fan" ? "read article" : "headline only"}): ${detail}`;
    });
    return `${word.id} ${word.answer} | ${word.topic} | ${word.clueClass}: ${CLUE_CLASS_MEANING[word.clueClass]}\n  clue: ${word.clue}\n${perSolver.join("\n")}`;
  });
  const totals = PERSONAS.map(
    (persona) =>
      `${persona.label}: ${review.solved[persona.id]}/8${review.gaveUp[persona.id] ? ` (gave up after ${persona.missLimit} misses in a row)` : ""}`,
  );
  return `RESULT\n${totals.join("\n")}\n\nPLAY LOG\n${words.join("\n\n")}`;
};

const writerCheck = (pool: PoolReport): string => {
  const reasons = (Object.entries(pool.rejections) as [RejectionReason, number][]).map(
    ([reason, count]) => `- ${count} thrown away: ${REJECTION_MEANING[reason]}`,
  );
  return `WRITER CHECK\n${pool.usable} of ${pool.drafted} drafts were usable.\n${reasons.length > 0 ? reasons.join("\n") : "- no draft broke a hard limit"}\n- closed-book check: ${pool.closedBook.leaked} of ${pool.closedBook.tested} body-only clues could be answered without the article`;
};

export class PlaybookReflector {
  constructor(private readonly textModel: TextModel) {}

  async reflect(
    round: number,
    review: RoundReview,
    diagnoses: readonly Diagnosis[],
    playbook: readonly string[],
    pool: PoolReport,
  ): Promise<Reflection> {
    const current =
      playbook.length > 0 ? playbook.map((rule) => `- ${rule}`).join("\n") : "(empty)";
    const reflection = await this.textModel.generate({
      role: "creator",
      task: `reflect:round-${round}`,
      system: SYSTEM,
      prompt: `CURRENT PLAYBOOK\n${current}\n\n${writerCheck(pool)}\n\n${playLog(review, diagnoses)}`,
      schema: ReflectionSchema,
      maxOutputTokens: 2000,
    });
    return {
      takeaways: reflection.takeaways
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 3),
      playbook: [...new Set(reflection.playbook.map((rule) => rule.trim()).filter(Boolean))].slice(
        0,
        MAX_PLAYBOOK_RULES,
      ),
    };
  }
}
