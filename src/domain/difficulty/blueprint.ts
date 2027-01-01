import { ACCESS_LEVELS, type Access, accessOf, mapPersonas, type PersonaId } from "../personas";
import { WORD_COUNT } from "../puzzle";
import { FAN_TOPICS, type FanTopic } from "../topics";
import { type Beliefs, solveRate } from "./beliefs";
import { CLUE_CLASSES, type ClueClass } from "./clueClass";
import {
  bandScore,
  type Forecast,
  type ForecastWord,
  solvedDistribution,
  summarizeDistribution,
} from "./forecast";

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

interface ReaderGroup {
  readonly key: string;
  readonly counts: Record<Access, number[]>;
}

const groupCache = new WeakMap<readonly number[], Record<PersonaId, ReaderGroup>>();

const readerGroups = (counts: readonly number[]): Record<PersonaId, ReaderGroup> => {
  const known = groupCache.get(counts);
  if (known) return known;
  const groups = mapPersonas((persona): ReaderGroup => {
    const perAccess: Record<Access, number[]> = {
      fan: CLUE_CLASSES.map(() => 0),
      outsider: CLUE_CLASSES.map(() => 0),
    };
    CELLS.forEach((cell, index) => {
      const slot = perAccess[accessOf(persona, cell.topic)];
      const classIndex = index % CLUE_CLASSES.length;
      slot[classIndex] = (slot[classIndex] ?? 0) + (counts[index] ?? 0);
    });
    return {
      key: `${persona.id}|${perAccess.fan.join(",")}|${perAccess.outsider.join(",")}`,
      counts: perAccess,
    };
  });
  groupCache.set(counts, groups);
  return groups;
};

const forecastCounts = (
  beliefs: Beliefs,
  counts: readonly number[],
  memo: Map<string, Forecast>,
): Record<PersonaId, Forecast> => {
  const groups = readerGroups(counts);
  return mapPersonas((persona) => {
    const group = groups[persona.id];
    const known = memo.get(group.key);
    if (known) return known;
    const rates = ACCESS_LEVELS.flatMap((access) =>
      CLUE_CLASSES.flatMap((clueClass, classIndex) =>
        Array.from({ length: group.counts[access][classIndex] ?? 0 }, () =>
          solveRate(beliefs, persona.id, access, clueClass),
        ),
      ),
    );
    const forecast = summarizeDistribution(solvedDistribution(rates, persona.missLimit));
    memo.set(group.key, forecast);
    return forecast;
  });
};

let unlimitedShapes: number[][] | null = null;

const shapesFor = (availability: Record<CellKey, number>): number[][] => {
  if (availability !== UNLIMITED) return enumerate(availability);
  unlimitedShapes ??= enumerate(UNLIMITED);
  return unlimitedShapes;
};

export const rankBlueprints = (
  beliefs: Beliefs,
  availability: Record<CellKey, number> = UNLIMITED,
): RankedBlueprint[] => {
  const memo = new Map<string, Forecast>();
  return shapesFor(availability)
    .map((counts) => {
      const forecast = forecastCounts(beliefs, counts, memo);
      return {
        blueprint: Object.fromEntries(
          CELLS.map((cell, index) => [cell.key, counts[index] ?? 0]),
        ) as Blueprint,
        score: bandScore(forecast),
        forecast,
      };
    })
    .sort((a, b) => b.score - a.score);
};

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
