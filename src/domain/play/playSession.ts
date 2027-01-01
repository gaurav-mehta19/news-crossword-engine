import { toAnswer } from "../../shared/text";
import { cellsOf } from "../grid/runs";
import type { Persona } from "../personas";
import type { Attempt, Play, Puzzle, PuzzleWord } from "../puzzle";

export const MAX_ATTEMPTS_PER_WORD = 2;
const UNKNOWN_LETTER = "_";

export interface BoardWord {
  readonly id: string;
  readonly pattern: string;
  readonly attempts: number;
  readonly wrongGuesses: readonly string[];
}

export interface GameTable {
  readonly isOver: boolean;
  openWords(): BoardWord[];
  canAttempt(wordId: string): boolean;
  hasTried(wordId: string, guess: string): boolean;
  submit(wordId: string, guess: string): boolean;
}

export class PlaySession implements GameTable {
  private readonly attempts: Attempt[] = [];
  private readonly solved = new Set<string>();
  private readonly tries = new Map<string, string[]>();
  private readonly words: ReadonlyMap<string, PuzzleWord>;
  private streak = 0;

  constructor(
    puzzle: Puzzle,
    private readonly persona: Persona,
  ) {
    this.words = new Map(puzzle.words.map((word) => [word.id, word]));
  }

  get gaveUp(): boolean {
    return this.streak >= this.persona.missLimit;
  }

  get isOver(): boolean {
    return this.gaveUp || this.openWords().length === 0;
  }

  canAttempt(wordId: string): boolean {
    return (
      !this.gaveUp &&
      this.words.has(wordId) &&
      !this.solved.has(wordId) &&
      (this.tries.get(wordId)?.length ?? 0) < MAX_ATTEMPTS_PER_WORD
    );
  }

  submit(wordId: string, rawGuess: string): boolean {
    const word = this.words.get(wordId);
    if (!word || !this.canAttempt(wordId)) return false;
    const guess = toAnswer(rawGuess);
    this.attempts.push({ word: wordId, guess });
    this.tries.set(wordId, [...(this.tries.get(wordId) ?? []), guess]);
    if (guess === word.answer) {
      this.solved.add(wordId);
      this.streak = 0;
      return true;
    }
    this.streak += 1;
    return false;
  }

  openWords(): BoardWord[] {
    return [...this.words.values()]
      .filter((word) => this.canAttemptIgnoringStreak(word.id))
      .map((word) => ({
        id: word.id,
        pattern: this.patternOf(word),
        attempts: this.tries.get(word.id)?.length ?? 0,
        wrongGuesses: (this.tries.get(word.id) ?? []).filter((guess) => guess.length > 0),
      }));
  }

  hasTried(wordId: string, rawGuess: string): boolean {
    return (this.tries.get(wordId) ?? []).includes(toAnswer(rawGuess));
  }

  toPlay(): Play {
    return {
      persona: this.persona.id,
      attempts: [...this.attempts],
      gave_up: this.gaveUp,
      words_solved: this.solved.size,
    };
  }

  private canAttemptIgnoringStreak(wordId: string): boolean {
    return (
      !this.solved.has(wordId) && (this.tries.get(wordId)?.length ?? 0) < MAX_ATTEMPTS_PER_WORD
    );
  }

  private patternOf(word: PuzzleWord): string {
    const known = new Map<string, string>();
    for (const id of this.solved) {
      const solvedWord = this.words.get(id);
      if (!solvedWord) continue;
      cellsOf(solvedWord).forEach((cell, index) => {
        known.set(`${cell.row},${cell.col}`, solvedWord.answer[index] as string);
      });
    }
    return cellsOf(word)
      .map((cell) => known.get(`${cell.row},${cell.col}`) ?? UNKNOWN_LETTER)
      .join("");
  }
}
