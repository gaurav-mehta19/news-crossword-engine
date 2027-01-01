import { classifyClue } from "../../domain/difficulty/clueClass";
import { type DecisionModel, noul, score } from "../ports";
import type { Candidate, JudgedCandidate } from "./candidate";

const MIN_SUPPORTED = 0.6;
const MIN_SPECIFIC = 0.5;

const QUESTIONS = {
  supported: noul(
    "Is the clue a true statement about the answer according to the headline and evidence?",
  ),
  specific: noul(
    "Would a solver who knows this story land on exactly this answer rather than several equally good ones?",
  ),
  guessability: score(
    "How easily could an adult who has NOT read this article, and saw at most its headline, get the answer from the clue?",
    [
      "Impossible without reading the article",
      "Only a lucky guess, even with some crossing letters",
      "Likely once a few crossing letters are known",
      "Obvious from the clue and general knowledge alone",
    ],
  ),
  appeal: score("How satisfying is this answer as a crossword entry for a news reader?", [
    "Filler or generic word",
    "Acceptable",
    "A name, place or vivid word readers enjoy uncovering",
  ]),
} as const;

const MAX_APPEAL = QUESTIONS.appeal.rubric.length - 1;

export class CandidateJudge {
  constructor(private readonly decisionModel: DecisionModel) {}

  async judge(
    candidates: readonly Candidate[],
    leaked: ReadonlySet<string>,
  ): Promise<JudgedCandidate[]> {
    const verdicts = await this.decisionModel.decide({
      task: "judge-clues",
      context:
        "Each case is one crossword clue written from a news article. Judge every case independently.",
      cases: candidates.map((candidate) => ({
        id: candidate.id,
        state: {
          clue: candidate.clue,
          answer: candidate.answer,
          headline: candidate.article.title,
          evidence: candidate.evidence,
        },
      })),
      questions: QUESTIONS,
    });

    return candidates.flatMap((candidate) => {
      const verdict = verdicts.get(candidate.id);
      if (!verdict) return [];
      if (verdict.supported < MIN_SUPPORTED || verdict.specific < MIN_SPECIFIC) return [];
      return [
        {
          ...candidate,
          clueClass: classifyClue(candidate.answerInHeadline, leaked.has(candidate.id)),
          guessability: verdict.guessability,
          appeal: verdict.appeal,
          quality: 0.4 + 0.4 * (verdict.appeal / MAX_APPEAL) + 0.2 * verdict.specific,
        },
      ];
    });
  }
}
