import {
  type Beliefs,
  emptyBeliefs,
  type Observation,
  observe,
  PRIOR_RATE,
} from "../../domain/difficulty/beliefs";
import { type Blueprint, CELLS, rankBlueprints } from "../../domain/difficulty/blueprint";
import { CLUE_CLASSES, type ClueClass } from "../../domain/difficulty/clueClass";
import {
  ACCESS_LEVELS,
  type Access,
  accessOf,
  distanceFromBand,
  isInBand,
  PERSONA_IDS,
  PERSONAS,
} from "../../domain/personas";
import type { FanTopic } from "../../domain/topics";
import { createRng, type Rng } from "../../shared/random";
import { clamp } from "../../shared/text";

export interface PlayerProfile {
  readonly id: string;
  readonly description: string;
  readonly rates: Record<Access, Record<ClueClass, number>>;
  readonly clueSpread: number;
}

export const SAMPLE_PLAYERS: readonly PlayerProfile[] = [
  {
    id: "as-assumed",
    description: "Solves exactly as the creator assumes before round 1",
    rates: PRIOR_RATE,
    clueSpread: 0.1,
  },
  {
    id: "knows-a-lot",
    description:
      "Gets headline clues almost always and a third of body-only clues from general knowledge",
    rates: {
      fan: { headline: 0.97, hinted: 0.95, deep: 0.92 },
      outsider: { headline: 0.96, hinted: 0.45, deep: 0.32 },
    },
    clueSpread: 0.15,
  },
  {
    id: "sealed-clues",
    description: "The same strong solver once body-only clues stop leaking and fans rarely slip",
    rates: {
      fan: { headline: 0.97, hinted: 0.96, deep: 0.95 },
      outsider: { headline: 0.96, hinted: 0.3, deep: 0.05 },
    },
    clueSpread: 0.04,
  },
  {
    id: "strict-reader",
    description: "Knows only what it read: body-only clues are nearly out of reach for outsiders",
    rates: {
      fan: { headline: 0.87, hinted: 0.88, deep: 0.84 },
      outsider: { headline: 0.82, hinted: 0.08, deep: 0.04 },
    },
    clueSpread: 0.1,
  },
  {
    id: "careless-fan",
    description: "Misses about a quarter of clues even on its own topic",
    rates: {
      fan: { headline: 0.75, hinted: 0.72, deep: 0.68 },
      outsider: { headline: 0.6, hinted: 0.2, deep: 0.05 },
    },
    clueSpread: 0.1,
  },
];

export interface SimulationOptions {
  readonly trials: number;
  readonly rounds: number;
  readonly finalPuzzles: number;
  readonly seed: string;
}

export const DEFAULT_SIMULATION: SimulationOptions = {
  trials: 150,
  rounds: 5,
  finalPuzzles: 3,
  seed: "crossword",
};

export interface BandStat {
  readonly puzzles: number;
  readonly wordsOffTarget: number;
  readonly personasInBand: number;
  readonly allInBand: number;
}

export interface SimulationReport {
  readonly profile: PlayerProfile;
  readonly trials: number;
  readonly untrained: BandStat;
  readonly rounds: readonly BandStat[];
  readonly trained: BandStat;
  readonly informed: BandStat;
}

interface SimulatedWord {
  readonly topic: FanTopic;
  readonly clueClass: ClueClass;
  readonly shift: number;
}

interface Played {
  readonly wordsOffTarget: number;
  readonly personasInBand: number;
  readonly observations: Observation[];
}

const MIN_RATE = 0.01;
const MAX_RATE = 0.99;
const INFORMED_SAMPLE = 2000;

const drawWords = (blueprint: Blueprint, spread: number, rng: Rng): SimulatedWord[] =>
  CELLS.flatMap((cell) =>
    Array.from({ length: blueprint[cell.key] }, () => ({
      topic: cell.topic,
      clueClass: cell.clueClass,
      shift: (rng() * 2 - 1) * spread,
    })),
  );

const playPuzzle = (profile: PlayerProfile, blueprint: Blueprint, rng: Rng): Played => {
  const words = drawWords(blueprint, profile.clueSpread, rng);
  const observations: Observation[] = [];
  let wordsOffTarget = 0;
  let personasInBand = 0;

  for (const persona of PERSONAS) {
    const order = words
      .map((word) => {
        const access = accessOf(persona, word.topic);
        const rate = clamp(profile.rates[access][word.clueClass] + word.shift, MIN_RATE, MAX_RATE);
        return { access, clueClass: word.clueClass, rate };
      })
      .sort((a, b) => b.rate - a.rate);
    let solved = 0;
    let streak = 0;
    for (const word of order) {
      if (streak >= persona.missLimit) break;
      const correct = rng() < word.rate;
      observations.push({
        persona: persona.id,
        access: word.access,
        clueClass: word.clueClass,
        solved: correct,
      });
      solved += correct ? 1 : 0;
      streak = correct ? 0 : streak + 1;
    }
    wordsOffTarget += distanceFromBand(solved);
    personasInBand += isInBand(solved) ? 1 : 0;
  }
  return { wordsOffTarget, personasInBand, observations };
};

const beliefsKnowing = (profile: PlayerProfile): Beliefs => {
  const beliefs = emptyBeliefs();
  for (const persona of PERSONA_IDS) {
    for (const access of ACCESS_LEVELS) {
      for (const clueClass of CLUE_CLASSES) {
        const solved = Math.round(profile.rates[access][clueClass] * INFORMED_SAMPLE);
        beliefs[persona][access][clueClass] = { solved, missed: INFORMED_SAMPLE - solved };
      }
    }
  }
  return beliefs;
};

const planFor = (beliefs: Beliefs): Blueprint => {
  const best = rankBlueprints(beliefs)[0];
  if (!best) throw new Error("no word mix satisfies the puzzle rules");
  return best.blueprint;
};

class Tally {
  private puzzles = 0;
  private offTarget = 0;
  private inBand = 0;
  private allInBand = 0;

  add(played: Played): void {
    this.puzzles += 1;
    this.offTarget += played.wordsOffTarget;
    this.inBand += played.personasInBand;
    this.allInBand += played.personasInBand === PERSONAS.length ? 1 : 0;
  }

  stat(): BandStat {
    const count = Math.max(this.puzzles, 1);
    return {
      puzzles: this.puzzles,
      wordsOffTarget: this.offTarget / count,
      personasInBand: this.inBand / count,
      allInBand: this.allInBand / count,
    };
  }
}

export const simulateLearning = (
  profile: PlayerProfile,
  options: SimulationOptions = DEFAULT_SIMULATION,
): SimulationReport => {
  const rng = createRng(`${options.seed}:${profile.id}`);
  const untrainedPlan = planFor(emptyBeliefs());
  const informedPlan = planFor(beliefsKnowing(profile));
  const untrained = new Tally();
  const informed = new Tally();
  const trained = new Tally();
  const rounds = Array.from({ length: options.rounds }, () => new Tally());

  for (let trial = 0; trial < options.trials; trial += 1) {
    let beliefs = emptyBeliefs();
    for (const round of rounds) {
      const played = playPuzzle(profile, planFor(beliefs), rng);
      round.add(played);
      beliefs = observe(beliefs, played.observations);
    }
    const trainedPlan = planFor(beliefs);
    for (let puzzle = 0; puzzle < options.finalPuzzles; puzzle += 1) {
      trained.add(playPuzzle(profile, trainedPlan, rng));
      untrained.add(playPuzzle(profile, untrainedPlan, rng));
      informed.add(playPuzzle(profile, informedPlan, rng));
    }
  }

  return {
    profile,
    trials: options.trials,
    untrained: untrained.stat(),
    rounds: rounds.map((round) => round.stat()),
    trained: trained.stat(),
    informed: informed.stat(),
  };
};
