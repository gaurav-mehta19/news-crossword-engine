import type { ClueClass } from "../../domain/difficulty/clueClass";
import type { Article } from "../../domain/news";
import type { FanTopic } from "../../domain/topics";

export interface ClueDraft {
  readonly articleNumber: number;
  readonly answer: string;
  readonly clue: string;
  readonly evidence: string;
}

export interface Candidate {
  readonly id: string;
  readonly answer: string;
  readonly clue: string;
  readonly evidence: string;
  readonly topic: FanTopic;
  readonly article: Article;
  readonly answerInHeadline: boolean;
}

export interface JudgedCandidate extends Candidate {
  readonly clueClass: ClueClass;
  readonly guessability: number;
  readonly appeal: number;
  readonly quality: number;
}
