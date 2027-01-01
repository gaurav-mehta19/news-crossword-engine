import { describeBlueprint } from "../../domain/difficulty/blueprint";
import { isInBand, mapPersonas, PERSONAS } from "../../domain/personas";
import { PlaySession } from "../../domain/play/playSession";
import {
  type Play,
  type Puzzle,
  type PuzzleFile,
  PuzzleFileSchema,
  toPlayerView,
  toPuzzleFile,
} from "../../domain/puzzle";
import { findPuzzleViolations } from "../../domain/puzzleRules";
import type { IsoDate } from "../../shared/dates";
import { PuzzleInvalidError } from "../../shared/errors";
import { round } from "../../shared/text";
import type { CreatorAgent } from "../creator/creatorAgent";
import type { CreatorState } from "../creator/creatorState";
import { type RoundReview, reviewRound } from "../learning/roundReview";
import type { PlayerAgent } from "../player/playerAgent";
import type { Logger, NewsSource } from "../ports";
import type { RoundResult } from "../reporting/improvementEntry";

export interface RoundOutcome {
  readonly puzzle: Puzzle;
  readonly file: PuzzleFile;
  readonly review: RoundReview;
  readonly result: RoundResult;
}

export class RoundRunner {
  constructor(
    private readonly newsSource: NewsSource,
    private readonly creator: CreatorAgent,
    private readonly player: PlayerAgent,
    private readonly logger: Logger,
  ) {}

  async run(puzzleId: string, date: IsoDate, state: CreatorState): Promise<RoundOutcome> {
    this.logger.info("round started", { puzzleId, date });
    const news = await this.newsSource.fetchDay(date);
    const creation = await this.creator.create(puzzleId, news, state);
    const clues = toPlayerView(creation.puzzle);

    const plays: Play[] = [];
    for (const persona of PERSONAS) {
      const session = new PlaySession(creation.puzzle, persona);
      await this.player.play(puzzleId, clues, session, persona, news);
      plays.push(session.toPlay());
    }

    const file = PuzzleFileSchema.parse(toPuzzleFile(creation.puzzle, plays));
    const violations = findPuzzleViolations(file);
    if (violations.length > 0) {
      throw new PuzzleInvalidError(`${puzzleId} breaks the puzzle format`, { violations });
    }

    const review = reviewRound(creation.puzzle, plays);
    const forecast = mapPersonas((persona) => round(creation.forecast[persona.id].expected));
    const result: RoundResult = {
      puzzleId,
      newsDate: date,
      blueprint: describeBlueprint(creation.blueprint),
      pool: creation.pool,
      forecast,
      solved: review.solved,
      gaveUp: review.gaveUp,
      personasInBand: PERSONAS.filter((persona) => isInBand(review.solved[persona.id])).length,
      bandMiss: review.bandMiss,
      forecastError: round(
        PERSONAS.reduce(
          (sum, persona) => sum + Math.abs(forecast[persona.id] - review.solved[persona.id]),
          0,
        ) / PERSONAS.length,
      ),
    };
    this.logger.info("round played", {
      puzzleId,
      solved: result.solved,
      bandMiss: result.bandMiss,
    });
    return { puzzle: creation.puzzle, file, review, result };
  }
}
