import { describe, expect, it } from "vitest";
import type { Candidate } from "../src/application/creator/candidate";
import { ClosedBookProbe } from "../src/application/creator/closedBookProbe";
import type { TextModel, TextRequest } from "../src/application/ports";
import { classifyClue } from "../src/domain/difficulty/clueClass";
import type { Article } from "../src/domain/news";

const article: Article = {
  id: "sport/1",
  title: "Fulham stun the league leaders",
  url: "https://example.com/sport/1",
  publishedDate: "2026-12-24",
  topic: "sports",
  section: "football",
  body: "The striker scored twice before Harmer saved a late penalty at the stadium.",
};

const candidate = (id: string, answer: string, answerInHeadline = false): Candidate => ({
  id,
  answer,
  clue: `Clue for ${id}`,
  evidence: "quoted",
  topic: "sports",
  article,
  answerInHeadline,
});

class ScriptedModel implements TextModel {
  readonly prompts: string[] = [];

  constructor(private readonly guesses: Record<string, string>) {}

  async generate<T>(request: TextRequest<T>): Promise<T> {
    this.prompts.push(request.prompt);
    return request.schema.parse({
      guesses: Object.entries(this.guesses).map(([id, answer]) => ({ id, answer })),
    });
  }
}

describe("ClosedBookProbe", () => {
  it("marks a body-only clue as leaked when it is answered without the article", async () => {
    const model = new ScriptedModel({ a: "striker", b: "HARPER" });
    const result = await new ClosedBookProbe(model).probe("test", [
      candidate("a", "STRIKER"),
      candidate("b", "HARMER"),
      candidate("c", "FULHAM", true),
    ]);
    expect(result.tested).toBe(2);
    expect([...result.leaked]).toEqual(["a"]);
  });

  it("shows the headline, length and first letter but never the article body or the answer", async () => {
    const model = new ScriptedModel({ b: "HELPER" });
    await new ClosedBookProbe(model).probe("test", [candidate("b", "HARMER")]);
    const prompt = model.prompts[0] ?? "";
    expect(prompt).toContain("Fulham stun the league leaders");
    expect(prompt).toContain("6 letters");
    expect(prompt).toContain("starts with H");
    expect(prompt).not.toContain("saved a late penalty");
    expect(prompt).not.toContain("HARMER");
  });

  it("makes no model call when every clue is a headline clue", async () => {
    const model = new ScriptedModel({});
    const result = await new ClosedBookProbe(model).probe("test", [candidate("c", "FULHAM", true)]);
    expect(result).toEqual({ tested: 0, leaked: new Set() });
    expect(model.prompts).toEqual([]);
  });
});

describe("classifyClue", () => {
  it("calls a body-only clue deep only when the closed-book check could not answer it", () => {
    expect(classifyClue(true, false)).toBe("headline");
    expect(classifyClue(false, true)).toBe("hinted");
    expect(classifyClue(false, false)).toBe("deep");
  });
});
