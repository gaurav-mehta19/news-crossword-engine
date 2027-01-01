import { accessOf, mapPersonas, PERSONAS, type PersonaId, TARGET_BAND } from "../personas";
import type { Topic } from "../topics";
import { type Beliefs, solveRate } from "./beliefs";
import type { ClueClass } from "./clueClass";

export interface Forecast {
  readonly expected: number;
  readonly inBand: number;
}

const emptyTable = (rows: number, cols: number): number[][] =>
  Array.from({ length: rows }, () => new Array<number>(cols).fill(0));

const read = (table: readonly number[][], row: number, col: number): number =>
  table[row]?.[col] ?? 0;

const add = (table: number[][], row: number, col: number, mass: number): void => {
  const cells = table[row];
  if (cells) cells[col] = (cells[col] ?? 0) + mass;
};

export const solvedDistribution = (rates: readonly number[], missLimit: number): number[] => {
  const ordered = [...rates].sort((a, b) => b - a);
  const size = ordered.length + 1;
  let live = emptyTable(size, missLimit);
  const halted = emptyTable(size, 1);
  add(live, 0, 0, 1);

  for (const rate of ordered) {
    const next = emptyTable(size, missLimit);
    for (let solved = 0; solved < size; solved += 1) {
      for (let streak = 0; streak < missLimit; streak += 1) {
        const mass = read(live, solved, streak);
        if (mass === 0) continue;
        add(next, solved + 1, 0, mass * rate);
        if (streak + 1 >= missLimit) add(halted, solved, 0, mass * (1 - rate));
        else add(next, solved, streak + 1, mass * (1 - rate));
      }
    }
    live = next;
  }

  return Array.from(
    { length: size },
    (_, solved) =>
      read(halted, solved, 0) + (live[solved] ?? []).reduce((sum, value) => sum + value, 0),
  );
};

export const summarizeDistribution = (distribution: readonly number[]): Forecast => ({
  expected: distribution.reduce((sum, mass, solved) => sum + mass * solved, 0),
  inBand: distribution
    .slice(TARGET_BAND.min, TARGET_BAND.max + 1)
    .reduce((sum, mass) => sum + mass, 0),
});

export interface ForecastWord {
  readonly topic: Topic;
  readonly clueClass: ClueClass;
}

export const forecastPuzzle = (
  beliefs: Beliefs,
  words: readonly ForecastWord[],
): Record<PersonaId, Forecast> =>
  mapPersonas((persona) =>
    summarizeDistribution(
      solvedDistribution(
        words.map((word) =>
          solveRate(beliefs, persona.id, accessOf(persona, word.topic), word.clueClass),
        ),
        persona.missLimit,
      ),
    ),
  );

export const bandScore = (forecast: Record<PersonaId, Forecast>): number =>
  PERSONAS.reduce((sum, persona) => sum + forecast[persona.id].inBand, 0);
