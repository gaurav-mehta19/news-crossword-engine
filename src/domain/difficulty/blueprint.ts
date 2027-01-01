import type { PersonaId } from "../personas";
import { WORD_COUNT } from "../puzzle";
import { FAN_TOPICS, type FanTopic } from "../topics";
import type { Beliefs } from "./beliefs";
import { CLUE_CLASSES, type ClueClass } from "./clueClass";
import { bandScore, type Forecast, type ForecastWord, forecastPuzzle } from "./forecast";

export type CellKey = `${FanTopic}:${ClueClass}`;

export const CELLS: readonly { key: CellKey; topic: FanTopic; clueClass: ClueClass }[] =
  FAN_TOPICS.flatMap((topic) =>
    CLUE_CLASSES.map((clueClass) => ({
      key: `${topic}:${clueClass}` as CellKey,
      topic,
      clueClass,
    })),
  );

export const cellKey = (topic: FanTopic, clueClass: ClueClass): CellKey => `${topic}:${clueClass}`;

export type Blueprint = Record<CellKey, number>;

export interface RankedBlueprint {
  readonly blueprint: Blueprint;
  readonly score: number;
  readonly forecast: Record<PersonaId, Forecast>;
}

const MIN_WORDS_PER_TOPIC = 2;
const MAX_WORDS_PER_TOPIC = 4;

const blueprintWords = (counts: readonly number[]): ForecastWord[] =>
  CELLS.flatMap((cell, index) =>
    Array.from({ length: counts[index] ?? 0 }, () => ({
      topic: cell.topic,
      clueClass: cell.clueClass,
    })),
  );

const topicTotals = (counts: readonly number[]): number[] =>
  FAN_TOPICS.map((_, topicIndex) =>
    counts
      .slice(topicIndex * CLUE_CLASSES.length, (topicIndex + 1) * CLUE_CLASSES.length)
      .reduce((sum, count) => sum + count, 0),
  );

const enumerate = (availability: Record<CellKey, number>): number[][] => {
  const results: number[][] = [];
  const counts = new Array<number>(CELLS.length).fill(0);
  const fill = (index: number, remaining: number): void => {
    if (index === CELLS.length) {
      if (remaining !== 0) return;
      const totals = topicTotals(counts);
      if (totals.every((total) => total >= MIN_WORDS_PER_TOPIC && total <= MAX_WORDS_PER_TOPIC)) {
        results.push([...counts]);
      }
      return;
    }
    const cell = CELLS[index] as (typeof CELLS)[number];
    const cap = Math.min(remaining, availability[cell.key]);
    for (let count = 0; count <= cap; count += 1) {
      counts[index] = count;
      fill(index + 1, remaining - count);
    }
    counts[index] = 0;
  };
  fill(0, WORD_COUNT);
  return results;
};

const UNLIMITED: Record<CellKey, number> = Object.fromEntries(
  CELLS.map((cell) => [cell.key, WORD_COUNT]),
) as Record<CellKey, number>;

export const rankBlueprints = (
  beliefs: Beliefs,
  availability: Record<CellKey, number> = UNLIMITED,
): RankedBlueprint[] =>
  enumerate(availability)
    .map((counts) => {
      const forecast = forecastPuzzle(beliefs, blueprintWords(counts));
      return {
        blueprint: Object.fromEntries(
          CELLS.map((cell, index) => [cell.key, counts[index] ?? 0]),
        ) as Blueprint,
        score: bandScore(forecast),
        forecast,
      };
    })
    .sort((a, b) => b.score - a.score);

export const describeBlueprint = (blueprint: Blueprint): string =>
  FAN_TOPICS.map((topic) => {
    const parts = CLUE_CLASSES.map((clueClass) => ({
      clueClass,
      count: blueprint[cellKey(topic, clueClass)],
    }))
      .filter((part) => part.count > 0)
      .map((part) => `${part.count} ${part.clueClass}`);
    return `${topic}: ${parts.length > 0 ? parts.join(" + ") : "none"}`;
  }).join("; ");

export const blueprintOf = (words: readonly ForecastWord[]): Blueprint => {
  const blueprint = Object.fromEntries(CELLS.map((cell) => [cell.key, 0])) as Blueprint;
  for (const word of words) {
    if (word.topic === "other") continue;
    blueprint[cellKey(word.topic, word.clueClass)] += 1;
  }
  return blueprint;
};
