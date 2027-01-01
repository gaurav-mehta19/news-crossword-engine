import { describe, expect, it } from "vitest";
import type { ClueDraft } from "../src/application/creator/candidate";
import { screenDrafts } from "../src/application/creator/candidateScreen";
import type { Article } from "../src/domain/news";

const article: Article = {
  id: "sport/1",
  title: "Fulham stun the league leaders",
  url: "https://example.com/sport/1",
  publishedDate: "2026-12-24",
  topic: "sports",
  section: "football",
  body: "The striker scored twice before the keeper saved a late penalty at the stadium.",
};

const draft = (answer: string, clue: string, articleNumber = 1): ClueDraft => ({
  articleNumber,
  answer,
  clue,
  evidence: "quoted",
});

describe("screenDrafts", () => {
  it("keeps a sound draft and records where the answer was printed", () => {
    const { candidates, rejections } = screenDrafts(
      "sports",
      [article],
      [
        draft("Fulham", "London club that stunned the league leaders."),
        draft("striker", "Player who scored twice"),
      ],
    );
    expect(candidates.map((candidate) => candidate.answer)).toEqual(["FULHAM", "STRIKER"]);
    expect(candidates.map((candidate) => candidate.answerInHeadline)).toEqual([true, false]);
    expect(candidates[0]?.clue).toBe("London club that stunned the league leaders");
    expect(rejections).toEqual({});
  });

  it("throws away a clue that quotes the headline and so contains its answer", () => {
    const { candidates, rejections } = screenDrafts(
      "sports",
      [article],
      [draft("Fulham", "Fulham stun the league leaders")],
    );
    expect(candidates).toEqual([]);
    expect(rejections).toEqual({ clue_reveals_answer: 1 });
  });

  it("counts every other reason a draft is unusable", () => {
    const { candidates, rejections } = screenDrafts(
      "sports",
      [article],
      [
        draft("keeper", "Shot stopper who saved the penalty"),
        draft("keeper", "Late penalty hero"),
        draft("Wembley", "Famous London ground"),
        draft("to", "Short preposition"),
        draft("penalty", "Spot kick", 4),
      ],
    );
    expect(candidates.map((candidate) => candidate.answer)).toEqual(["KEEPER"]);
    expect(rejections).toEqual({
      filler_or_repeat: 1,
      answer_not_in_article: 1,
      answer_length: 1,
      unknown_article: 1,
    });
  });
});
