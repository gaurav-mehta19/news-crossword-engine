import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type PuzzleFile, PuzzleFileSchema } from "../src/domain/puzzle";
import { findPuzzleViolations } from "../src/domain/puzzleRules";

const sample = PuzzleFileSchema.parse(JSON.parse(readFileSync("sample_puzzle.json", "utf8")));

const wordAt = (file: PuzzleFile, index: number): PuzzleFile["words"][number] =>
  file.words[index] as PuzzleFile["words"][number];

const sportsPlay = (file: PuzzleFile): PuzzleFile["plays"][number] =>
  file.plays[0] as PuzzleFile["plays"][number];

describe("findPuzzleViolations", () => {
  it("accepts the sample puzzle shipped with the assignment", () => {
    expect(findPuzzleViolations(sample)).toEqual([]);
  });

  it("flags a clue that contains its answer", () => {
    const broken = structuredClone(sample);
    wordAt(broken, 0).clue = "A trailer for the film";
    expect(findPuzzleViolations(broken)).toContain("1D: clue contains the answer");
  });

  it("flags a source from another day", () => {
    const broken = structuredClone(sample);
    wordAt(broken, 1).source.published_date = "2026-12-29";
    expect(findPuzzleViolations(broken)).toContain("2D: source is not from news_date");
  });

  it("flags play that continues after the miss limit", () => {
    const broken = structuredClone(sample);
    sportsPlay(broken).attempts = [
      { word: "8A", guess: "" },
      { word: "4D", guess: "" },
      { word: "6D", guess: "" },
      { word: "2D", guess: "WICKET" },
    ];
    expect(findPuzzleViolations(broken)).toContain("sports_fan: kept playing after giving up");
  });

  it("flags a word list that disagrees with the grid", () => {
    const broken = structuredClone(sample);
    wordAt(broken, 2).answer = "ALBUS";
    expect(findPuzzleViolations(broken).some((line) => line.startsWith("3A:"))).toBe(true);
  });
});
