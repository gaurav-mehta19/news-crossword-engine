import type { Observation } from "../../domain/difficulty/beliefs";
import type { ClueClass } from "../../domain/difficulty/clueClass";
import {
  type Access,
  accessOf,
  distanceFromBand,
  mapPersonas,
  PERSONAS,
  type PersonaId,
} from "../../domain/personas";
import type { Play, Puzzle } from "../../domain/puzzle";
import type { Topic } from "../../domain/topics";

export type WordResult = "solved" | "missed" | "unreached";

export interface PersonaOutcome {
  readonly access: Access;
  readonly result: WordResult;
  readonly guesses: readonly string[];
}

export interface WordReview {
  readonly id: string;
  readonly answer: string;
  readonly clue: string;
  readonly topic: Topic;
  readonly clueClass: ClueClass;
  readonly answerInHeadline: boolean;
  readonly outcomes: Record<PersonaId, PersonaOutcome>;
}

export interface RoundReview {
  readonly words: readonly WordReview[];
  readonly solved: Record<PersonaId, number>;
  readonly gaveUp: Record<PersonaId, boolean>;
  readonly bandMiss: number;
}

export const reviewRound = (puzzle: Puzzle, plays: readonly Play[]): RoundReview => {
  const playOf = new Map(plays.map((play) => [play.persona, play]));
  const words = puzzle.words.map((word): WordReview => {
    const insight = puzzle.insights[word.id];
    const clueClass = insight?.clueClass ?? "deep";
    return {
      id: word.id,
      answer: word.answer,
      clue: word.clue,
      topic: word.topic,
      clueClass,
      answerInHeadline: clueClass === "headline",
      outcomes: mapPersonas((persona) => {
        const guesses = (playOf.get(persona.id)?.attempts ?? [])
          .filter((attempt) => attempt.word === word.id)
          .map((attempt) => attempt.guess);
        const result: WordResult =
          guesses.length === 0 ? "unreached" : guesses.includes(word.answer) ? "solved" : "missed";
        return { access: accessOf(persona, word.topic), result, guesses };
      }),
    };
  });
  const solved = mapPersonas((persona) => playOf.get(persona.id)?.words_solved ?? 0);
  return {
    words,
    solved,
    gaveUp: mapPersonas((persona) => playOf.get(persona.id)?.gave_up ?? false),
    bandMiss: PERSONAS.reduce((sum, persona) => sum + distanceFromBand(solved[persona.id]), 0),
  };
};

export const observationsFrom = (review: RoundReview): Observation[] =>
  review.words.flatMap((word) =>
    PERSONAS.flatMap((persona) => {
      const outcome = word.outcomes[persona.id];
      if (outcome.result === "unreached") return [];
      return [
        {
          persona: persona.id,
          access: outcome.access,
          clueClass: word.clueClass,
          solved: outcome.result === "solved",
        },
      ];
    }),
  );
