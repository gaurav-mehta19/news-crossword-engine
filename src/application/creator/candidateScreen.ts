import { type Article, digestOf } from "../../domain/news";
import { MIN_ANSWER_LENGTH } from "../../domain/puzzle";
import { clueRevealsAnswer } from "../../domain/puzzleRules";
import type { FanTopic } from "../../domain/topics";
import { toAnswer, tokenize } from "../../shared/text";
import type { Candidate, ClueDraft } from "./candidate";

const MAX_ANSWER_LENGTH = 9;
const MAX_CLUE_WORDS = 18;

const FILLER = new Set([
  "ABOUT",
  "AFTER",
  "AGAIN",
  "ALSO",
  "BEEN",
  "BEFORE",
  "BEING",
  "COULD",
  "EVERY",
  "FIRST",
  "FROM",
  "HAVE",
  "INTO",
  "LAST",
  "MORE",
  "MOST",
  "OTHER",
  "OVER",
  "PEOPLE",
  "SAID",
  "SAYS",
  "SINCE",
  "SOME",
  "THAN",
  "THAT",
  "THEIR",
  "THEM",
  "THERE",
  "THESE",
  "THEY",
  "THIS",
  "THOSE",
  "UNDER",
  "WEEK",
  "WERE",
  "WHAT",
  "WHEN",
  "WHERE",
  "WHICH",
  "WHILE",
  "WILL",
  "WITH",
  "WOULD",
  "YEAR",
  "YEARS",
  "THE",
  "AND",
  "FOR",
  "BUT",
  "NOT",
  "WAS",
  "HAS",
  "HAD",
  "ARE",
  "HIS",
  "HER",
  "ITS",
  "WHO",
  "NEW",
  "ONE",
  "TWO",
]);

const wordCount = (text: string): number => text.trim().split(/\s+/).length;

const plainPunctuation = (text: string): string =>
  text
    .replace(/[\u2010\u2011\u2012]/g, "-")
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"');

export const REJECTION_MEANING = {
  unknown_article: "pointed at an article that was not given",
  answer_length: "answer was not 3 to 9 letters",
  filler_or_repeat: "answer was filler or already used",
  clue_length: "clue was empty or too long",
  clue_reveals_answer: "clue contained its own answer",
  answer_not_in_article: "answer was not a word in the article",
} as const;

export type RejectionReason = keyof typeof REJECTION_MEANING;

export const REJECTION_REASONS = Object.keys(REJECTION_MEANING) as RejectionReason[];

export interface Screening {
  readonly candidates: Candidate[];
  readonly rejections: Partial<Record<RejectionReason, number>>;
}

const cleanClue = (clue: string): string =>
  plainPunctuation(clue).trim().replace(/\s+/g, " ").replace(/\.$/, "");

export const screenDrafts = (
  topic: FanTopic,
  articles: readonly Article[],
  drafts: readonly ClueDraft[],
): Screening => {
  const candidates: Candidate[] = [];
  const rejections: Partial<Record<RejectionReason, number>> = {};
  const seen = new Set<string>();

  const rejectionOf = (draft: ClueDraft, answer: string, clue: string): RejectionReason | null => {
    const article = articles[draft.articleNumber - 1];
    if (!article) return "unknown_article";
    if (answer.length < MIN_ANSWER_LENGTH || answer.length > MAX_ANSWER_LENGTH) {
      return "answer_length";
    }
    if (FILLER.has(answer) || seen.has(answer)) return "filler_or_repeat";
    if (clue.length === 0 || wordCount(clue) > MAX_CLUE_WORDS) return "clue_length";
    if (clueRevealsAnswer(clue, answer)) return "clue_reveals_answer";
    const inArticle =
      tokenize(article.title).includes(answer) || tokenize(digestOf(article)).includes(answer);
    return inArticle ? null : "answer_not_in_article";
  };

  for (const draft of drafts) {
    const answer = toAnswer(draft.answer);
    const clue = cleanClue(draft.clue);
    const reason = rejectionOf(draft, answer, clue);
    if (reason) {
      rejections[reason] = (rejections[reason] ?? 0) + 1;
      continue;
    }
    const article = articles[draft.articleNumber - 1] as Article;
    seen.add(answer);
    candidates.push({
      id: `${topic}-${candidates.length + 1}`,
      answer,
      clue,
      evidence: draft.evidence.trim(),
      topic,
      article,
      answerInHeadline: tokenize(article.title).includes(answer),
    });
  }
  return { candidates, rejections };
};
