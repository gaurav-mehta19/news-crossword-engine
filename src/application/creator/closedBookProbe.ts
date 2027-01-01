import { z } from "zod";
import { toAnswer } from "../../shared/text";
import type { TextModel } from "../ports";
import type { Candidate } from "./candidate";

const SYSTEM = `You are solving crossword clues about today's news, but you have not read any of the articles. For each clue you are shown only the headline of the story it comes from, the number of letters and the first letter.

Use the headline and your general knowledge. Give one word in capital letters with exactly that many letters, starting with the given letter. Always give your best guess; never leave an answer empty.`;

const guessesSchema = (ids: readonly string[]) =>
  z.object({
    guesses: z.array(
      z.object({
        id: z.enum(ids as [string, ...string[]]),
        answer: z.string(),
      }),
    ),
  });

export interface ClosedBookResult {
  readonly tested: number;
  readonly leaked: ReadonlySet<string>;
}

const clueLine = (candidate: Candidate): string =>
  `${candidate.id} | ${candidate.answer.length} letters | starts with ${candidate.answer[0]} | headline: ${candidate.article.title} | clue: ${candidate.clue}`;

export class ClosedBookProbe {
  constructor(private readonly textModel: TextModel) {}

  async probe(label: string, candidates: readonly Candidate[]): Promise<ClosedBookResult> {
    const bodyOnly = candidates.filter((candidate) => !candidate.answerInHeadline);
    if (bodyOnly.length === 0) return { tested: 0, leaked: new Set() };

    const { guesses } = await this.textModel.generate({
      role: "creator",
      task: `closed-book:${label}`,
      system: SYSTEM,
      prompt: `Clues (id | length | first letter | headline | clue):\n${bodyOnly.map(clueLine).join("\n")}\n\nAnswer every clue listed.`,
      schema: guessesSchema(bodyOnly.map((candidate) => candidate.id)),
      maxOutputTokens: 1500,
    });
    const answerOf = new Map(bodyOnly.map((candidate) => [candidate.id, candidate.answer]));
    const leaked = new Set(
      guesses
        .filter((guess) => toAnswer(guess.answer) === answerOf.get(guess.id))
        .map((guess) => guess.id),
    );
    return { tested: bodyOnly.length, leaked };
  }
}
