import { z } from "zod";
import { IsoDateSchema } from "../shared/dates";
import { CLUE_CLASSES } from "./difficulty/clueClass";
import { DIRECTIONS, GRID_SIZE } from "./grid/runs";
import { PersonaIdSchema } from "./personas";
import { TopicSchema } from "./topics";

export const WORD_COUNT = 8;
export const MIN_ANSWER_LENGTH = 3;

export const SourceSchema = z.object({
  title: z.string().min(1),
  url: z.string().startsWith("http"),
  published_date: IsoDateSchema,
});

export const PuzzleWordSchema = z.object({
  id: z.string().regex(/^\d+[AD]$/),
  direction: z.enum(DIRECTIONS),
  row: z.number().int().min(1).max(GRID_SIZE),
  col: z.number().int().min(1).max(GRID_SIZE),
  answer: z.string().regex(/^[A-Z]{3,9}$/),
  clue: z.string().min(1),
  topic: TopicSchema,
  source: SourceSchema,
});

export const AttemptSchema = z.object({
  word: z.string(),
  guess: z.string().regex(/^[A-Z]*$/),
});

export const PlaySchema = z.object({
  persona: PersonaIdSchema,
  attempts: z.array(AttemptSchema),
  gave_up: z.boolean(),
  words_solved: z.number().int().min(0).max(WORD_COUNT),
});

export const PuzzleFileSchema = z.object({
  puzzle_id: z.string().min(1),
  news_date: IsoDateSchema,
  grid: z.array(z.string().regex(/^[A-Z#]{9}$/)).length(GRID_SIZE),
  words: z.array(PuzzleWordSchema).length(WORD_COUNT),
  plays: z.array(PlaySchema),
});

export type PuzzleWord = z.infer<typeof PuzzleWordSchema>;
export type Attempt = z.infer<typeof AttemptSchema>;
export type Play = z.infer<typeof PlaySchema>;
export type PuzzleFile = z.infer<typeof PuzzleFileSchema>;

export const WordInsightSchema = z.object({
  articleId: z.string(),
  clueClass: z.enum(CLUE_CLASSES),
  guessability: z.number(),
  appeal: z.number(),
});

export type WordInsight = z.infer<typeof WordInsightSchema>;

export const PuzzleSchema = z.object({
  id: z.string().min(1),
  newsDate: IsoDateSchema,
  grid: PuzzleFileSchema.shape.grid,
  words: z.array(PuzzleWordSchema).length(WORD_COUNT),
  insights: z.record(z.string(), WordInsightSchema),
});

export type Puzzle = z.infer<typeof PuzzleSchema>;

export interface PlayerWordView {
  readonly id: string;
  readonly direction: PuzzleWord["direction"];
  readonly length: number;
  readonly clue: string;
}

export const toPuzzleFile = (puzzle: Puzzle, plays: readonly Play[]): PuzzleFile => ({
  puzzle_id: puzzle.id,
  news_date: puzzle.newsDate,
  grid: puzzle.grid,
  words: puzzle.words,
  plays: [...plays],
});

export const toPlayerView = (puzzle: Puzzle): PlayerWordView[] =>
  puzzle.words.map((word) => ({
    id: word.id,
    direction: word.direction,
    length: word.answer.length,
    clue: word.clue,
  }));
