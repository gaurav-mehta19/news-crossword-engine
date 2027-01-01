import type { Beliefs } from "../../domain/difficulty/beliefs";
import {
  type Blueprint,
  blueprintOf,
  CELLS,
  type CellKey,
  cellKey,
  rankBlueprints,
} from "../../domain/difficulty/blueprint";
import { bandScore, type Forecast, forecastPuzzle } from "../../domain/difficulty/forecast";
import { buildLayoutFromPool, type Layout } from "../../domain/grid/layout";
import type { PersonaId } from "../../domain/personas";
import { type Puzzle, type PuzzleWord, WORD_COUNT } from "../../domain/puzzle";
import type { IsoDate } from "../../shared/dates";
import { PuzzleBuildError } from "../../shared/errors";
import type { Rng } from "../../shared/random";
import type { JudgedCandidate } from "./candidate";

const BLUEPRINTS_TO_TRY = 40;
const FEASIBLE_BLUEPRINTS_TO_COMPARE = 3;
const MAX_WORDS_PER_ARTICLE = 2;
const CROSSING_WEIGHT = 0.02;
const QUALITY_WEIGHT = 0.1;
const ANY_GROUP = "any";

export interface Composition {
  readonly puzzle: Puzzle;
  readonly blueprint: Blueprint;
  readonly forecast: Record<PersonaId, Forecast>;
}

interface Draft {
  readonly selection: readonly JudgedCandidate[];
  readonly layout: Layout;
  readonly value: number;
}

const meanQuality = (selection: readonly JudgedCandidate[]): number =>
  selection.reduce((sum, candidate) => sum + candidate.quality, 0) / selection.length;

const byNumber = (a: PuzzleWord, b: PuzzleWord): number =>
  Number.parseInt(a.id, 10) - Number.parseInt(b.id, 10) || a.id.localeCompare(b.id);

export class PuzzleComposer {
  compose(
    puzzleId: string,
    newsDate: IsoDate,
    pool: readonly JudgedCandidate[],
    beliefs: Beliefs,
    rng: Rng,
  ): Composition {
    const draft = this.planned(pool, beliefs, rng) ?? this.unplanned(pool, beliefs, rng);
    if (!draft) {
      throw new PuzzleBuildError(
        `could not fit ${WORD_COUNT} connected words from ${pool.length} usable clues`,
        { newsDate, poolSize: pool.length },
      );
    }
    const byAnswer = new Map(draft.selection.map((candidate) => [candidate.answer, candidate]));
    const words: PuzzleWord[] = [];
    const insights: Puzzle["insights"] = {};
    for (const run of draft.layout.runs) {
      const candidate = byAnswer.get(run.answer) as JudgedCandidate;
      words.push({
        id: run.id,
        direction: run.direction,
        row: run.row,
        col: run.col,
        answer: run.answer,
        clue: candidate.clue,
        topic: candidate.topic,
        source: {
          title: candidate.article.title,
          url: candidate.article.url,
          published_date: candidate.article.publishedDate,
        },
      });
      insights[run.id] = {
        articleId: candidate.article.id,
        clueClass: candidate.clueClass,
        guessability: candidate.guessability,
        appeal: candidate.appeal,
      };
    }
    words.sort(byNumber);
    return {
      puzzle: { id: puzzleId, newsDate, grid: draft.layout.rows, words, insights },
      blueprint: blueprintOf(draft.selection),
      forecast: forecastPuzzle(beliefs, draft.selection),
    };
  }

  private planned(pool: readonly JudgedCandidate[], beliefs: Beliefs, rng: Rng): Draft | null {
    const availability = Object.fromEntries(CELLS.map((cell) => [cell.key, 0])) as Record<
      CellKey,
      number
    >;
    for (const candidate of pool) availability[cellKey(candidate.topic, candidate.clueClass)] += 1;

    const drafts: Draft[] = [];
    for (const ranked of rankBlueprints(beliefs, availability).slice(0, BLUEPRINTS_TO_TRY)) {
      const draft = this.layOut(
        pool,
        (candidate) => cellKey(candidate.topic, candidate.clueClass),
        ranked.blueprint,
        ranked.score,
        rng,
      );
      if (draft) drafts.push(draft);
      if (drafts.length >= FEASIBLE_BLUEPRINTS_TO_COMPARE) break;
    }
    return drafts.sort((a, b) => b.value - a.value)[0] ?? null;
  }

  private unplanned(pool: readonly JudgedCandidate[], beliefs: Beliefs, rng: Rng): Draft | null {
    const draft = this.layOut(pool, () => ANY_GROUP, { [ANY_GROUP]: WORD_COUNT }, 0, rng);
    if (!draft) return null;
    return { ...draft, value: bandScore(forecastPuzzle(beliefs, draft.selection)) };
  }

  private layOut(
    pool: readonly JudgedCandidate[],
    groupOf: (candidate: JudgedCandidate) => string,
    quotas: Readonly<Record<string, number>>,
    score: number,
    rng: Rng,
  ): Draft | null {
    const layout = buildLayoutFromPool(
      {
        words: pool.map((candidate) => ({
          answer: candidate.answer,
          group: groupOf(candidate),
          bucket: candidate.article.id,
          weight: candidate.quality,
        })),
        quotas,
        maxPerBucket: MAX_WORDS_PER_ARTICLE,
      },
      rng,
    );
    if (!layout) return null;
    const byAnswer = new Map(pool.map((candidate) => [candidate.answer, candidate]));
    const selection = layout.answers.flatMap((answer) => byAnswer.get(answer) ?? []);
    if (selection.length !== WORD_COUNT) return null;
    return {
      selection,
      layout,
      value: score + CROSSING_WEIGHT * layout.crossings + QUALITY_WEIGHT * meanQuality(selection),
    };
  }
}
