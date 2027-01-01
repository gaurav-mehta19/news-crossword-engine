import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PERSONAS, type Persona } from "../src/domain/personas";
import { PlaySession } from "../src/domain/play/playSession";
import { type Puzzle, PuzzleFileSchema } from "../src/domain/puzzle";

const file = PuzzleFileSchema.parse(JSON.parse(readFileSync("sample_puzzle.json", "utf8")));
const puzzle: Puzzle = {
  id: file.puzzle_id,
  newsDate: file.news_date,
  grid: file.grid,
  words: file.words,
  insights: {},
};
const sportsFan = PERSONAS.find((persona) => persona.id === "sports_fan") as Persona;

describe("PlaySession", () => {
  it("reveals crossing letters only from solved words", () => {
    const session = new PlaySession(puzzle, sportsFan);
    expect(session.openWords().find((word) => word.id === "3A")?.pattern).toBe("_____");
    session.submit("1D", "trailer");
    expect(session.openWords().find((word) => word.id === "3A")?.pattern).toBe("A____");
  });

  it("stops the sports fan after three misses in a row", () => {
    const session = new PlaySession(puzzle, sportsFan);
    session.submit("2D", "WICKET");
    session.submit("8A", "");
    session.submit("4D", "BUDGIE");
    expect(session.isOver).toBe(false);
    session.submit("6D", "");
    expect(session.gaveUp).toBe(true);
    expect(session.submit("5D", "MEDAL")).toBe(false);
    expect(session.toPlay()).toMatchObject({ gave_up: true, words_solved: 1 });
    expect(session.toPlay().attempts).toHaveLength(4);
  });

  it("resets the streak on a correct answer and caps retries per word", () => {
    const session = new PlaySession(puzzle, sportsFan);
    session.submit("4D", "BUDGIE");
    session.submit("4D", "BUDGED");
    expect(session.canAttempt("4D")).toBe(false);
    session.submit("5D", "MEDAL");
    session.submit("6D", "");
    session.submit("8A", "");
    expect(session.gaveUp).toBe(false);
  });
});
