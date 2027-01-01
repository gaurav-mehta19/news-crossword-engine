import { z } from "zod";
import type { NewsDay } from "../../domain/news";
import type { Persona } from "../../domain/personas";
import type { BoardWord, GameTable } from "../../domain/play/playSession";
import type { PlayerWordView } from "../../domain/puzzle";
import { toAnswer } from "../../shared/text";
import type { TextModel } from "../ports";
import { buildReadingList, renderReadingList } from "./readingList";

const MAX_PASSES = 2;
const MAX_EMPTY_RETRIES = 1;
const NO_ANSWER = "";
const EMPTY_REPLY_NUDGE =
  "\n\nYour last reply had no answer that fits. Give your best guess for every clue you can, each with exactly the stated number of letters.";

const answersSchema = (openIds: readonly string[]) =>
  z.object({
    answers: z.array(
      z.object({
        clue_id: z.enum(openIds as [string, ...string[]]),
        answer: z.string(),
        confidence: z.number(),
      }),
    ),
  });

interface Move {
  readonly word: string;
  readonly guess: string;
  readonly confidence: number;
}

const systemPrompt = (persona: Persona, news: NewsDay): string =>
  `You are a ${persona.label.toLowerCase()} solving today's news crossword (${news.date}).

Everything you know about today's news is in YOUR READING below, and nothing more:
- You follow ${persona.interests}, so you read those articles in full.
- For every other story you only glanced at the headline.
You also have the everyday general knowledge of a well-read adult, but you have seen no other coverage of today's events. Do not pretend to know details of stories you only saw as headlines.

How to answer:
- For each clue return its id in "clue_id" (for example 3A) and your single best answer in "answer": one word in capital letters, with exactly the stated number of letters and matching any letters already filled in.
- If you cannot think of a word that fits, answer with an empty string. Never pad or invent a word.
- confidence is your honest 0-100 estimate that the answer is correct.

YOUR READING

${renderReadingList(buildReadingList(persona, news))}`;

const fits = (guess: string, pattern: string): boolean =>
  guess.length === pattern.length &&
  [...pattern].every((letter, index) => letter === "_" || letter === guess[index]);

const clueLine = (clue: PlayerWordView, open: BoardWord, misfits: readonly string[]): string => {
  const tried =
    open.wrongGuesses.length > 0
      ? ` | already tried and wrong: ${open.wrongGuesses.join(", ")}`
      : "";
  const unfit = misfits.length > 0 ? ` | does not fit the squares: ${misfits.join(", ")}` : "";
  return `${clue.id} | ${clue.direction} | ${clue.length} letters | ${open.pattern.split("").join(" ")} | ${clue.clue}${tried}${unfit}`;
};

export class PlayerAgent {
  constructor(private readonly textModel: TextModel) {}

  async play(
    puzzleId: string,
    clues: readonly PlayerWordView[],
    table: GameTable,
    persona: Persona,
    news: NewsDay,
  ): Promise<void> {
    const system = systemPrompt(persona, news);
    const clueById = new Map(clues.map((clue) => [clue.id, clue]));
    const misfits = new Map<string, Set<string>>();
    const noteMisfit = (word: string, guess: string): void => {
      if (guess.length === 0) return;
      misfits.set(word, (misfits.get(word) ?? new Set<string>()).add(guess));
    };

    let pass = 1;
    let retriesLeft = MAX_EMPTY_RETRIES;
    let nudge = "";
    while (pass <= MAX_PASSES && !table.isOver) {
      const open = table.openWords();
      const lines = open.flatMap((word) => {
        const clue = clueById.get(word.id);
        return clue ? [clueLine(clue, word, [...(misfits.get(word.id) ?? [])])] : [];
      });
      const { answers } = await this.textModel.generate({
        role: "player",
        task: `play:${puzzleId}:${persona.id}:pass-${pass}${nudge ? "-retry" : ""}`,
        system,
        prompt: `Open clues (id | direction | length | letters known so far | clue):\n${lines.join("\n")}\n\nAnswer every clue listed.${nudge}`,
        schema: answersSchema(open.map((word) => word.id)),
        maxOutputTokens: 1200,
      });
      const patterns = new Map(open.map((word) => [word.id, word.pattern]));
      const moves = this.usableMoves(
        answers.map((entry) => ({
          word: entry.clue_id,
          guess: entry.answer,
          confidence: entry.confidence,
        })),
        patterns,
        table,
        noteMisfit,
      );
      if (moves.length === 0) {
        if (retriesLeft === 0 || pass > 1) break;
        retriesLeft -= 1;
        nudge = EMPTY_REPLY_NUDGE;
        continue;
      }
      nudge = "";
      for (const move of moves) {
        if (table.isOver) break;
        const current = table.openWords().find((word) => word.id === move.word);
        if (!current) continue;
        if (!fits(move.guess, current.pattern)) {
          noteMisfit(move.word, move.guess);
          continue;
        }
        if (table.canAttempt(move.word)) table.submit(move.word, move.guess);
      }
      pass += 1;
    }

    for (const word of table.openWords()) {
      if (table.isOver) break;
      if (word.attempts === 0) table.submit(word.id, NO_ANSWER);
    }
  }

  private usableMoves(
    answers: readonly Move[],
    patterns: ReadonlyMap<string, string>,
    table: GameTable,
    noteMisfit: (word: string, guess: string) => void,
  ): Move[] {
    const seen = new Set<string>();
    return answers
      .map((answer) => ({ ...answer, guess: toAnswer(answer.guess) }))
      .filter((move) => {
        const pattern = patterns.get(move.word);
        if (!pattern || seen.has(move.word)) return false;
        if (!fits(move.guess, pattern)) {
          noteMisfit(move.word, move.guess);
          return false;
        }
        if (table.hasTried(move.word, move.guess)) return false;
        seen.add(move.word);
        return true;
      })
      .sort((a, b) => b.confidence - a.confidence);
  }
}
