import { describe, expect, it } from "vitest";
import { renderSimulationReport } from "../src/application/reporting/renderSimulation";
import {
  type PlayerProfile,
  SAMPLE_PLAYERS,
  simulateLearning,
} from "../src/application/simulation/learningSimulation";

const OPTIONS = { trials: 30, rounds: 5, finalPuzzles: 3, seed: "test" };

const player = (id: string): PlayerProfile =>
  SAMPLE_PLAYERS.find((profile) => profile.id === id) as PlayerProfile;

describe("simulateLearning", () => {
  it("is repeatable for a given seed", () => {
    const first = simulateLearning(player("knows-a-lot"), { ...OPTIONS, trials: 5 });
    const second = simulateLearning(player("knows-a-lot"), { ...OPTIONS, trials: 5 });
    expect(second).toEqual(first);
    expect(first.rounds).toHaveLength(OPTIONS.rounds);
    expect(first.trained.puzzles).toBe(5 * OPTIONS.finalPuzzles);
  });

  it("gets closer to the band against a player the starting guesses are wrong about", () => {
    const report = simulateLearning(player("knows-a-lot"), OPTIONS);
    expect(report.trained.wordsOffTarget).toBeLessThan(report.untrained.wordsOffTarget - 0.5);
    expect(report.trained.allInBand).toBeGreaterThan(report.untrained.allInBand);
  });

  it("puts all three personas in the band most of the time once clues stop leaking", () => {
    const report = simulateLearning(player("sealed-clues"), OPTIONS);
    expect(report.trained.allInBand).toBeGreaterThan(0.5);
    expect(report.trained.allInBand).toBeGreaterThan(report.untrained.allInBand + 0.3);
  });

  it("renders one row per sample player", () => {
    const report = simulateLearning(player("strict-reader"), { ...OPTIONS, trials: 3 });
    const text = renderSimulationReport([report]);
    expect(text).toContain("| strict-reader |");
    expect(text).toContain("Round 5");
  });
});
