import { describe, expect, it } from "vitest";
import { buildLayout } from "../src/domain/grid/layout";
import { extractRuns, isConnected } from "../src/domain/grid/runs";
import { createRng } from "../src/shared/random";

const SAMPLE_GRID = [
  "T#####W##",
  "R#####I##",
  "ALBUM#C##",
  "I#U#E#K#M",
  "L#D#D#E#E",
  "E#G#ACTOR",
  "R#E#L###G",
  "##T#####E",
  "###SINGER",
];

describe("extractRuns", () => {
  it("numbers the sample grid like a standard crossword", () => {
    const runs = extractRuns(SAMPLE_GRID);
    expect(runs.map((run) => `${run.id}:${run.answer}`)).toEqual([
      "1D:TRAILER",
      "2D:WICKET",
      "3A:ALBUM",
      "4D:BUDGET",
      "5D:MEDAL",
      "6D:MERGER",
      "7A:ACTOR",
      "8A:SINGER",
    ]);
    expect(runs[0]).toMatchObject({ row: 1, col: 1, direction: "down" });
  });

  it("detects a disconnected grid", () => {
    const rows = ["CAT######", ...Array(7).fill("#########"), "######DOG"];
    expect(isConnected(rows)).toBe(false);
    expect(isConnected(SAMPLE_GRID)).toBe(true);
  });
});

describe("buildLayout", () => {
  const answers = ["TRAILER", "WICKET", "ALBUM", "BUDGET", "MEDAL", "MERGER", "ACTOR", "SINGER"];

  it("places every word in one connected grid with no stray words", () => {
    const layout = buildLayout(answers, createRng("layout"));
    expect(layout).not.toBeNull();
    if (!layout) return;
    expect(layout.rows).toHaveLength(9);
    expect(layout.rows.every((row) => /^[A-Z#]{9}$/.test(row))).toBe(true);
    expect(layout.runs.map((run) => run.answer).sort()).toEqual([...answers].sort());
    expect(isConnected(layout.rows)).toBe(true);
    expect(layout.crossings).toBeGreaterThanOrEqual(7);
  });

  it("is reproducible for the same seed", () => {
    const first = buildLayout(answers, createRng("same"));
    const second = buildLayout(answers, createRng("same"));
    expect(first?.rows).toEqual(second?.rows);
  });

  it("gives up on words that cannot share letters", () => {
    expect(buildLayout(["AAA", "BBB", "CCC"], createRng("none"))).toBeNull();
  });
});
