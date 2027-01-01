import type { IsoDate } from "../../shared/dates";
import { StateError } from "../../shared/errors";
import { CreatorStateSchema } from "../creator/creatorState";
import type { DocumentStore } from "../ports";
import type { RoundResult } from "../reporting/improvementEntry";
import { renderFinalReport } from "../reporting/renderReports";
import { OUTPUT_PATHS } from "./outputPaths";
import type { RoundRunner } from "./roundRunner";

export class FinalRun {
  constructor(
    private readonly roundRunner: RoundRunner,
    private readonly store: DocumentStore,
  ) {}

  async run(dates: readonly IsoDate[]): Promise<RoundResult[]> {
    const state = await this.store.readJson(OUTPUT_PATHS.creatorState, CreatorStateSchema);
    if (!state || state.roundsLearned === 0) {
      throw new StateError("no trained creator found; run the training rounds first", {
        path: OUTPUT_PATHS.creatorState,
      });
    }

    const results: RoundResult[] = [];
    for (const [index, date] of dates.entries()) {
      const puzzleId = `final-${index + 1}`;
      const outcome = await this.roundRunner.run(puzzleId, date, state);
      results.push(outcome.result);
      await this.store.writeJson(OUTPUT_PATHS.finalPuzzle(index + 1), outcome.file);
      await this.store.writeText(
        OUTPUT_PATHS.finalReport,
        renderFinalReport(results, state.playbook),
      );
    }
    return results;
  }
}
