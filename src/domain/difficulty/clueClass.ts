export const CLUE_CLASSES = ["headline", "hinted", "deep"] as const;
export type ClueClass = (typeof CLUE_CLASSES)[number];

export const HINTED_GUESSABILITY_THRESHOLD = 1.5;

export const CLUE_CLASS_MEANING: Record<ClueClass, string> = {
  headline: "answer is printed in the article's headline",
  hinted: "answer is only in the article body, but the clue carries a general-knowledge hint",
  deep: "answer is only in the article body and needs the story itself",
};

export const classifyClue = (answerInHeadline: boolean, guessability: number): ClueClass => {
  if (answerInHeadline) return "headline";
  return guessability >= HINTED_GUESSABILITY_THRESHOLD ? "hinted" : "deep";
};
