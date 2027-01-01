import { z } from "zod";
import { ACCESS_LEVELS, type Access, PERSONA_IDS, type PersonaId } from "../personas";
import { CLUE_CLASSES, type ClueClass } from "./clueClass";

const TallySchema = z.object({
  solved: z.number().int().min(0),
  missed: z.number().int().min(0),
});

export const BeliefsSchema = z.record(
  z.enum(PERSONA_IDS),
  z.record(z.enum(ACCESS_LEVELS), z.record(z.enum(CLUE_CLASSES), TallySchema)),
);

export type Beliefs = z.infer<typeof BeliefsSchema>;

export const PRIOR_RATE: Record<Access, Record<ClueClass, number>> = {
  fan: { headline: 0.92, hinted: 0.9, deep: 0.85 },
  outsider: { headline: 0.7, hinted: 0.6, deep: 0.1 },
};

const PRIOR_STRENGTH = 4;
const POOLING_STRENGTH = 6;

const emptyTallies = (): Record<ClueClass, { solved: number; missed: number }> => ({
  headline: { solved: 0, missed: 0 },
  hinted: { solved: 0, missed: 0 },
  deep: { solved: 0, missed: 0 },
});

export const emptyBeliefs = (): Beliefs =>
  Object.fromEntries(
    PERSONA_IDS.map((persona) => [persona, { fan: emptyTallies(), outsider: emptyTallies() }]),
  ) as Beliefs;

export interface Observation {
  readonly persona: PersonaId;
  readonly access: Access;
  readonly clueClass: ClueClass;
  readonly solved: boolean;
}

export const observe = (beliefs: Beliefs, observations: readonly Observation[]): Beliefs => {
  const next = structuredClone(beliefs);
  for (const observation of observations) {
    const tally = next[observation.persona][observation.access][observation.clueClass];
    if (observation.solved) tally.solved += 1;
    else tally.missed += 1;
  }
  return next;
};

export const pooledRate = (beliefs: Beliefs, access: Access, clueClass: ClueClass): number => {
  let solved = 0;
  let total = 0;
  for (const persona of PERSONA_IDS) {
    const tally = beliefs[persona][access][clueClass];
    solved += tally.solved;
    total += tally.solved + tally.missed;
  }
  return (PRIOR_STRENGTH * PRIOR_RATE[access][clueClass] + solved) / (PRIOR_STRENGTH + total);
};

export const solveRate = (
  beliefs: Beliefs,
  persona: PersonaId,
  access: Access,
  clueClass: ClueClass,
): number => {
  const tally = beliefs[persona][access][clueClass];
  const total = tally.solved + tally.missed;
  return (
    (POOLING_STRENGTH * pooledRate(beliefs, access, clueClass) + tally.solved) /
    (POOLING_STRENGTH + total)
  );
};

export type RateKey = `${Access}:${ClueClass}`;

export const rateTable = (beliefs: Beliefs): Record<RateKey, number> =>
  Object.fromEntries(
    ACCESS_LEVELS.flatMap((access) =>
      CLUE_CLASSES.map((clueClass) => [
        `${access}:${clueClass}`,
        pooledRate(beliefs, access, clueClass),
      ]),
    ),
  ) as Record<RateKey, number>;
