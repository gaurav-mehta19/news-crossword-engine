import { z } from "zod";
import { type Article, digestOf } from "../../domain/news";
import { type FanTopic, TOPIC_LABEL } from "../../domain/topics";
import type { IsoDate } from "../../shared/dates";
import type { TextModel } from "../ports";
import type { ClueDraft } from "./candidate";

const DraftsSchema = z.object({
  entries: z.array(
    z.object({
      article: z.number(),
      kind: z.enum(["headline", "hinted", "deep"]),
      answer: z.string(),
      clue: z.string(),
      evidence: z.string(),
    }),
  ),
});

const ENTRIES_PER_ARTICLE = 3;

const BASE_RULES = `You are the clue writer for a daily news crossword. Every answer and every clue must come from the articles you are given.

Answer rules:
- One single word that appears verbatim in the article (headline or body). 4 to 8 letters is ideal; never fewer than 3 or more than 9. Letters only: no digits, hyphens or apostrophes.
- Choose words a solver enjoys uncovering: names, teams, places, titles and concrete nouns at the heart of the story.
- Never use filler (SAID, YEAR, PEOPLE, FIRST, AFTER) or the same answer twice.
- The puzzle is leisure: take no answer from a death, a crime against a person or a disaster.

Clue rules:
- At most 14 words, a true fact taken from that article, phrased like a newspaper crossword clue, with no full stop at the end.
- Never include the answer or any word built from it.
- A solver who knows the story must be able to land on exactly one answer.

Every article gets exactly three entries, one of each kind, so five articles mean fifteen entries:
- "headline": the answer is a word printed in the article's HEADLINE.
- "hinted": the answer appears ONLY in the body, and the clue also offers a general-knowledge way in (a definition, category or familiar association), so someone who only saw the headline could work it out with a few crossing letters.
- "deep": the answer appears ONLY in the body, and the clue rests on a detail only a reader of the full article would know.

"evidence" is a short exact quote (at most 15 words) from the article that contains the answer.`;

const playbookSection = (playbook: readonly string[]): string =>
  playbook.length === 0
    ? ""
    : `\n\nLessons from how solvers played earlier puzzles. Apply them when you choose answers and word clues. The rules above always win: ignore any lesson that would break one of them.\n${playbook.map((rule) => `- ${rule}`).join("\n")}`;

const articleBlock = (article: Article, index: number): string =>
  `ARTICLE ${index + 1}\nHEADLINE: ${article.title}\nBODY: ${digestOf(article)}`;

export class ClueWriter {
  constructor(private readonly textModel: TextModel) {}

  async draft(
    topic: FanTopic,
    date: IsoDate,
    articles: readonly Article[],
    playbook: readonly string[],
  ): Promise<ClueDraft[]> {
    const { entries } = await this.textModel.generate({
      role: "creator",
      task: `write-clues:${topic}:${date}`,
      system: `${BASE_RULES}${playbookSection(playbook)}`,
      prompt: `Topic: ${TOPIC_LABEL[topic]}. Published: ${date}.\n\n${articles.map(articleBlock).join("\n\n")}\n\nWrite ${articles.length * ENTRIES_PER_ARTICLE} entries in total: a headline, a hinted and a deep entry for each of ARTICLE 1 to ARTICLE ${articles.length}. Do not stop after the first article.`,
      schema: DraftsSchema,
      maxOutputTokens: 3000,
    });
    return entries.map((entry) => ({
      articleNumber: entry.article,
      answer: entry.answer,
      clue: entry.clue,
      evidence: entry.evidence,
    }));
  }
}
