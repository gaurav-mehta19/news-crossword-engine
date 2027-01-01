import { type Beliefs, observe, type RateKey, rateTable } from "../../domain/difficulty/beliefs";
import { describeBlueprint, rankBlueprints } from "../../domain/difficulty/blueprint";
import { mapPersonas } from "../../domain/personas";
import { round } from "../../shared/text";
import type { CreatorState } from "../creator/creatorState";
import type { ImprovementEntry, RoundResult } from "../reporting/improvementEntry";
import type { MissDiagnoser } from "./missDiagnoser";
import type { PlaybookReflector } from "./playbookReflector";
import { observationsFrom, type RoundReview } from "./roundReview";

const RATE_CHANGE_FLOOR = 0.005;

export interface Lesson {
  readonly state: CreatorState;
  readonly entry: ImprovementEntry;
}

const rateChanges = (
  before: Beliefs,
  after: Beliefs,
): ImprovementEntry["changes"]["solveRates"] => {
  const previous = rateTable(before);
  const next = rateTable(after);
  return (Object.keys(next) as RateKey[])
    .filter((key) => Math.abs(next[key] - previous[key]) >= RATE_CHANGE_FLOOR)
    .map((key) => {
      const [reader, clueClass] = key.split(":") as [string, string];
      return { reader, clueClass, before: round(previous[key]), after: round(next[key]) };
    });
};

export class Learner {
  constructor(
    private readonly diagnoser: MissDiagnoser,
    private readonly reflector: PlaybookReflector,
  ) {}

  async learn(
    roundNumber: number,
    state: CreatorState,
    result: RoundResult,
    review: RoundReview,
  ): Promise<Lesson> {
    const diagnoses = await this.diagnoser.diagnose(review);
    const reflection = await this.reflector.reflect(
      roundNumber,
      review,
      diagnoses,
      state.playbook,
      result.pool,
    );
    const beliefs = observe(state.beliefs, observationsFrom(review));
    const next = rankBlueprints(beliefs)[0];
    const kept = reflection.playbook.filter((rule) => state.playbook.includes(rule));

    return {
      state: {
        roundsLearned: state.roundsLearned + 1,
        beliefs,
        playbook: reflection.playbook,
      },
      entry: {
        round: roundNumber,
        result,
        diagnoses: diagnoses.map((diagnosis) => ({
          ...diagnosis,
          guesses: [...diagnosis.guesses],
        })),
        changes: {
          takeaways: reflection.takeaways,
          solveRates: rateChanges(state.beliefs, beliefs),
          playbookAdded: reflection.playbook.filter((rule) => !state.playbook.includes(rule)),
          playbookDropped: state.playbook.filter((rule) => !reflection.playbook.includes(rule)),
          playbookKept: kept.length,
          nextBlueprint: next ? describeBlueprint(next.blueprint) : "unchanged",
          nextForecast: mapPersonas((persona) =>
            next ? round(next.forecast[persona.id].expected) : 0,
          ),
        },
      },
    };
  }
}
