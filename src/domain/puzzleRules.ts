import { lettersOnly } from "../shared/text";
import { extractRuns, isConnected } from "./grid/runs";
import { PERSONA_IDS, PERSONAS } from "./personas";
import { type PuzzleFile, WORD_COUNT } from "./puzzle";

export const clueRevealsAnswer = (clue: string, answer: string): boolean =>
  lettersOnly(clue).includes(answer.toLowerCase());

const describe = (entry: unknown): string => JSON.stringify(entry ?? null);

export const findPuzzleViolations = (file: PuzzleFile): string[] => {
  const violations: string[] = [];
  const listed = new Map(file.words.map((word) => [word.id, word]));

  if (file.words.length !== WORD_COUNT || listed.size !== WORD_COUNT) {
    violations.push(`need exactly ${WORD_COUNT} words with unique ids`);
  }
  if (new Set(file.words.map((word) => word.answer)).size !== file.words.length) {
    violations.push("duplicate answer");
  }

  const runs = new Map(extractRuns(file.grid).map((run) => [run.id, run]));
  for (const id of new Set([...runs.keys(), ...listed.keys()])) {
    const run = runs.get(id);
    const word = listed.get(id);
    const matches =
      run !== undefined &&
      word !== undefined &&
      run.direction === word.direction &&
      run.row === word.row &&
      run.col === word.col &&
      run.answer === word.answer;
    if (!matches) violations.push(`${id}: grid has ${describe(run)}, words has ${describe(word)}`);
  }

  if (!isConnected(file.grid)) violations.push("words are not all connected");

  for (const word of file.words) {
    if (clueRevealsAnswer(word.clue, word.answer)) {
      violations.push(`${word.id}: clue contains the answer`);
    }
    if (word.source.published_date !== file.news_date) {
      violations.push(`${word.id}: source is not from news_date`);
    }
  }

  const personas = file.plays.map((play) => play.persona).sort();
  if (personas.join() !== [...PERSONA_IDS].sort().join()) {
    violations.push("need one play per persona");
  }

  for (const play of file.plays) {
    const limit = PERSONAS.find((persona) => persona.id === play.persona)?.missLimit;
    if (limit === undefined) continue;
    let streak = 0;
    const solved = new Set<string>();
    for (const attempt of play.attempts) {
      const word = listed.get(attempt.word);
      if (!word) {
        violations.push(`${play.persona}: unknown word ${attempt.word}`);
        continue;
      }
      if (streak >= limit) {
        violations.push(`${play.persona}: kept playing after giving up`);
        break;
      }
      if (attempt.guess === word.answer) {
        solved.add(word.id);
        streak = 0;
      } else {
        streak += 1;
      }
    }
    if (play.gave_up !== streak >= limit) {
      violations.push(`${play.persona}: gave_up does not match attempts`);
    }
    if (play.words_solved !== solved.size) {
      violations.push(`${play.persona}: words_solved should be ${solved.size}`);
    }
  }

  return violations;
};
