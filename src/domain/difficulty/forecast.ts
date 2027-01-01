import { accessOf, mapPersonas, PERSONAS, type PersonaId, TARGET_BAND } from "../personas";
import type { Topic } from "../topics";
import { type Beliefs, solveRate } from "./beliefs";
import type { ClueClass } from "./clueClass";

export interface Forecast {
  readonly expected: number;
  readonly inBand: number;
}

export const solvedDistribution = (rates: readonly number[], missLimit: number): number[] => {
  const ordered = [...rates].sort((a, b) => b - a);
  const size = ordered.length + 1;
  let live = new Float64Array(size * missLimit);
  let next = new Float64Array(size * missLimit);
  const halted = new Float64Array(size);
  live[0] = 1;

  for (const rate of ordered) {
    next.fill(0);
    for (let solved = 0; solved < size - 1; solved += 1) {
      for (let streak = 0; streak < missLimit; streak += 1) {
        const mass = live[solved * missLimit + streak] as number;
        if (mass === 0) continue;
        const hit = (solved + 1) * missLimit;
        next[hit] = (next[hit] as number) + mass * rate;
        if (streak + 1 >= missLimit) {
          halted[solved] = (halted[solved] as number) + mass * (1 - rate);
        } else {
          const miss = solved * missLimit + streak + 1;
          next[miss] = (next[miss] as number) + mass * (1 - rate);
        }
      }
    }
    [live, next] = [next, live];
  }

  return Array.from({ length: size }, (_, solved) => {
    let mass = halted[solved] as number;
    for (let streak = 0; streak < missLimit; streak += 1) {
      mass += live[solved * missLimit + streak] as number;
    }
    return mass;
  });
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
