import { describe, expect, it } from "vitest";
import { emptyBeliefs, observe, pooledRate, solveRate } from "../src/domain/difficulty/beliefs";
import { describeBlueprint, rankBlueprints } from "../src/domain/difficulty/blueprint";
import { solvedDistribution, summarizeDistribution } from "../src/domain/difficulty/forecast";

describe("solvedDistribution", () => {
  it("sums to one and matches certain outcomes", () => {
    const distribution = solvedDistribution([1, 1, 1, 1, 1, 0, 0, 0], 6);
    expect(distribution.reduce((sum, mass) => sum + mass, 0)).toBeCloseTo(1);
    expect(distribution[5]).toBeCloseTo(1);
    expect(summarizeDistribution(distribution)).toMatchObject({ expected: 5, inBand: 1 });
  });

  it("lets an early run of misses end the game for an impatient solver", () => {
    const rates = new Array(8).fill(0.5);
    const patient = summarizeDistribution(solvedDistribution(rates, 8)).expected;
    const impatient = summarizeDistribution(solvedDistribution(rates, 3)).expected;
    expect(patient).toBeCloseTo(4);
    expect(impatient).toBeLessThan(patient);
  });
});

describe("beliefs", () => {
  it("moves the shared estimate toward what was observed", () => {
    const before = emptyBeliefs();
    const after = observe(
      before,
      Array.from({ length: 6 }, () => ({
        persona: "sports_fan" as const,
        access: "outsider" as const,
        clueClass: "deep" as const,
        solved: true,
      })),
    );
    expect(pooledRate(before, "outsider", "deep")).toBeCloseTo(0.1);
    expect(pooledRate(after, "outsider", "deep")).toBeCloseTo(0.64);
    expect(solveRate(after, "sports_fan", "outsider", "deep")).toBeGreaterThan(
      solveRate(after, "entertainment_fan", "outsider", "deep"),
    );
    expect(solveRate(after, "entertainment_fan", "outsider", "deep")).toBeGreaterThan(0.1);
  });
});

describe("rankBlueprints", () => {
  it("plans eight words with every topic represented", () => {
    const [best] = rankBlueprints(emptyBeliefs());
    expect(best).toBeDefined();
    if (!best) return;
    expect(Object.values(best.blueprint).reduce((sum, count) => sum + count, 0)).toBe(8);
    expect(describeBlueprint(best.blueprint)).not.toContain("none");
    expect(best.score).toBeGreaterThan(1.5);
  });

  it("plans harder puzzles once outsiders prove to solve everything", () => {
    const easyWorld = observe(
      emptyBeliefs(),
      (["sports_fan", "entertainment_fan", "current_affairs_fan"] as const).flatMap((persona) =>
        (["headline", "hinted"] as const).flatMap((clueClass) =>
          Array.from({ length: 10 }, () => ({
            persona,
            access: "outsider" as const,
            clueClass,
            solved: true,
          })),
        ),
      ),
    );
    const deepWords = (beliefs: ReturnType<typeof emptyBeliefs>): number => {
      const blueprint: Record<string, number> = rankBlueprints(beliefs)[0]?.blueprint ?? {};
      return Object.entries(blueprint)
        .filter(([key]) => key.endsWith(":deep"))
        .reduce((sum, [, count]) => sum + count, 0);
    };
    expect(deepWords(easyWorld)).toBeGreaterThan(deepWords(emptyBeliefs()));
  });
});
