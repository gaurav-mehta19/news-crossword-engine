import type { z } from "zod";
import type { NewsDay } from "../domain/news";
import type { IsoDate } from "../shared/dates";

export interface NewsSource {
  fetchDay(date: IsoDate): Promise<NewsDay>;
}

export type ModelRole = "creator" | "player" | "judge";

export interface TextRequest<T> {
  readonly role: ModelRole;
  readonly task: string;
  readonly system: string;
  readonly prompt: string;
  readonly schema: z.ZodType<T>;
  readonly maxOutputTokens: number;
}

export interface TextModel {
  generate<T>(request: TextRequest<T>): Promise<T>;
}

export interface NoulQuestion {
  readonly type: "noul";
  readonly ask: string;
}

export interface ScoreQuestion {
  readonly type: "score";
  readonly ask: string;
  readonly rubric: readonly [string, string, ...string[]];
}

export interface ChoiceQuestion<Label extends string = string> {
  readonly type: "choice";
  readonly ask: string;
  readonly options: Readonly<Record<Label, string>>;
}

export type Question = NoulQuestion | ScoreQuestion | ChoiceQuestion;
export type Questions = Readonly<Record<string, Question>>;

export type AnswerOf<Q extends Question> =
  Q extends ChoiceQuestion<infer Label> ? Label : Q extends Question ? number : never;

export type Answers<Q extends Questions> = { readonly [Key in keyof Q]: AnswerOf<Q[Key]> };

export const noul = (ask: string): NoulQuestion => ({ type: "noul", ask });

export const score = <const Rubric extends readonly [string, string, ...string[]]>(
  ask: string,
  rubric: Rubric,
): ScoreQuestion => ({ type: "score", ask, rubric });

export const choice = <const Options extends Readonly<Record<string, string>>>(
  ask: string,
  options: Options,
): ChoiceQuestion<keyof Options & string> => ({ type: "choice", ask, options });

export interface DecisionCase {
  readonly id: string;
  readonly state: Readonly<Record<string, unknown>>;
}

export interface DecisionRequest<Q extends Questions> {
  readonly task: string;
  readonly context: string;
  readonly cases: readonly DecisionCase[];
  readonly questions: Q;
}

export interface DecisionModel {
  decide<Q extends Questions>(request: DecisionRequest<Q>): Promise<Map<string, Answers<Q>>>;
}

export interface Logger {
  info(message: string, fields?: Readonly<Record<string, unknown>>): void;
  warn(message: string, fields?: Readonly<Record<string, unknown>>): void;
  error(message: string, fields?: Readonly<Record<string, unknown>>): void;
}

export interface DocumentStore {
  readJson<T>(path: string, schema: z.ZodType<T>): Promise<T | null>;
  writeJson(path: string, value: unknown): Promise<void>;
  writeText(path: string, text: string): Promise<void>;
}
