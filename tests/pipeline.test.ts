import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CandidateJudge } from "../src/application/creator/candidateJudge";
import { ClosedBookProbe } from "../src/application/creator/closedBookProbe";
import { ClueWriter } from "../src/application/creator/clueWriter";
import { CreatorAgent } from "../src/application/creator/creatorAgent";
import { CreatorStateSchema } from "../src/application/creator/creatorState";
import { PuzzleComposer } from "../src/application/creator/puzzleComposer";
import { Learner } from "../src/application/learning/learner";
import { MissDiagnoser } from "../src/application/learning/missDiagnoser";
import { PlaybookReflector } from "../src/application/learning/playbookReflector";
import { FinalRun } from "../src/application/pipeline/finalRun";
import { OUTPUT_PATHS } from "../src/application/pipeline/outputPaths";
import { RoundRunner } from "../src/application/pipeline/roundRunner";
import { TrainingRun } from "../src/application/pipeline/trainingRun";
import { PlayerAgent } from "../src/application/player/playerAgent";
import type { Logger } from "../src/application/ports";
import { ImprovementLogSchema } from "../src/application/reporting/improvementEntry";
import { PuzzleFileSchema } from "../src/domain/puzzle";
import { LlmDecisionModel } from "../src/infrastructure/decision/llmDecisionModel";
import { FakeNewsSource, FakeTextModel, MemoryDocumentStore } from "./support/fakes";

const silent: Logger = { info: () => {}, warn: () => {}, error: () => {} };

const build = () => {
  const textModel = new FakeTextModel();
  const store = new MemoryDocumentStore();
  const decisionModel = new LlmDecisionModel(textModel);
  const creator = new CreatorAgent(
    new ClueWriter(textModel),
    new ClosedBookProbe(textModel),
    new CandidateJudge(decisionModel),
    new PuzzleComposer(),
    silent,
  );
  const roundRunner = new RoundRunner(
    new FakeNewsSource(),
    creator,
    new PlayerAgent(textModel),
    silent,
  );
  const learner = new Learner(new MissDiagnoser(decisionModel), new PlaybookReflector(textModel));
  return {
    textModel,
    store,
    training: new TrainingRun(roundRunner, learner, store, silent),
    final: new FinalRun(roundRunner, store),
  };
};

describe("training and final run", () => {
  it("learns from each round and writes puzzles the official checker accepts", async () => {
    const { store, training, final, textModel } = build();

    const state = await training.run(["2026-12-24", "2026-12-25"]);
    expect(state.roundsLearned).toBe(2);
    expect(state.playbook).toEqual(["Prefer concrete nouns."]);

    const log = await store.readJson(OUTPUT_PATHS.improvementLogJson, ImprovementLogSchema);
    expect(log?.entries).toHaveLength(2);
    expect(log?.entries[0]?.changes.solveRates.length).toBeGreaterThan(0);
    expect(log?.entries[0]?.changes.playbookAdded).toEqual(["Prefer concrete nouns."]);
    expect(store.files.get(OUTPUT_PATHS.improvementLog)).toContain("## Round 2");

    const saved = await store.readJson(OUTPUT_PATHS.creatorState, CreatorStateSchema);
    expect(saved).toEqual(state);

    const results = await final.run(["2026-12-29", "2026-12-30", "2026-12-31"]);
    expect(results.map((result) => result.puzzleId)).toEqual(["final-1", "final-2", "final-3"]);
    expect(textModel.tasks.some((task) => task.startsWith("reflect:round-3"))).toBe(false);

    const directory = mkdtempSync(join(tmpdir(), "crossword-"));
    const paths = [1, 2, 3].map((index) => {
      const raw = store.files.get(OUTPUT_PATHS.finalPuzzle(index)) as string;
      const file = PuzzleFileSchema.parse(JSON.parse(raw));
      expect(file.news_date).toBe(`2026-12-${28 + index}`);
      expect(file.plays).toHaveLength(3);
      const path = join(directory, `final-${index}.json`);
      writeFileSync(path, raw);
      return path;
    });
    const verdict = execFileSync("python3", ["check_puzzle.py", ...paths], { encoding: "utf8" });
    expect(verdict.match(/PASS/g)).toHaveLength(3);
    expect(verdict).not.toContain("FAIL");
  });

  it("refuses a final run before any training", async () => {
    const { final } = build();
    await expect(final.run(["2026-12-31"])).rejects.toMatchObject({ code: "STATE_MISSING" });
  });

  it("never shows the player an answer it has not solved", async () => {
    const { training, textModel } = build();
    const seen: string[] = [];
    const original = textModel.generate.bind(textModel);
    textModel.generate = async (request) => {
      if (request.task.includes("pass-1")) seen.push(request.prompt);
      return original(request);
    };
    await training.run(["2026-12-24"]);
    expect(seen).toHaveLength(3);
    for (const prompt of seen) expect(prompt).not.toMatch(/[A-Z]{4,}/);
  });
});
