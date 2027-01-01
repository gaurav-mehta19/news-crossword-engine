import type { IsoDate } from "../../shared/dates";
import { type CreatorState, initialCreatorState } from "../creator/creatorState";
import type { Learner } from "../learning/learner";
import type { DocumentStore, Logger } from "../ports";
import type { ImprovementLog } from "../reporting/improvementEntry";
import { renderImprovementLog } from "../reporting/renderReports";
import { OUTPUT_PATHS } from "./outputPaths";
import type { RoundRunner } from "./roundRunner";

export class TrainingRun {
  constructor(
    private readonly roundRunner: RoundRunner,
    private readonly learner: Learner,
    private readonly store: DocumentStore,
    private readonly logger: Logger,
  ) {}

  async run(dates: readonly IsoDate[]): Promise<CreatorState> {
    let state = initialCreatorState();
    const log: ImprovementLog = { entries: [] };

    for (const [index, date] of dates.entries()) {
      const roundNumber = index + 1;
      const outcome = await this.roundRunner.run(`round-${roundNumber}`, date, state);
      const lesson = await this.learner.learn(roundNumber, state, outcome.result, outcome.review);
      state = lesson.state;
      log.entries.push(lesson.entry);

      await this.store.writeJson(OUTPUT_PATHS.roundPuzzle(roundNumber), outcome.file);
      await this.store.writeJson(OUTPUT_PATHS.roundInsights(roundNumber), {
        insights: outcome.puzzle.insights,
        review: outcome.review,
      });
      await this.store.writeJson(OUTPUT_PATHS.creatorState, state);
      await this.store.writeJson(OUTPUT_PATHS.improvementLogJson, log);
      await this.store.writeText(OUTPUT_PATHS.improvementLog, renderImprovementLog(log));
      this.logger.info("creator updated", {
        round: roundNumber,
        playbookRules: state.playbook.length,
        nextMix: lesson.entry.changes.nextBlueprint,
      });
    }
    return state;
  }
}
