import { articlesOn, type NewsDay } from "../../domain/news";
import { FAN_TOPICS } from "../../domain/topics";
import { NewsError } from "../../shared/errors";
import { createRng } from "../../shared/random";
import type { Logger } from "../ports";
import type { CandidateJudge } from "./candidateJudge";
import { REJECTION_REASONS, type RejectionReason, screenDrafts } from "./candidateScreen";
import type { ClosedBookProbe } from "./closedBookProbe";
import type { ClueWriter } from "./clueWriter";
import type { CreatorState } from "./creatorState";
import type { Composition, PuzzleComposer } from "./puzzleComposer";

const MIN_ARTICLES_PER_TOPIC = 3;

export interface PoolReport {
  readonly drafted: number;
  readonly usable: number;
  readonly rejections: Partial<Record<RejectionReason, number>>;
  readonly closedBook: { readonly tested: number; readonly leaked: number };
}

export interface Creation extends Composition {
  readonly pool: PoolReport;
}

export class CreatorAgent {
  constructor(
    private readonly clueWriter: ClueWriter,
    private readonly closedBook: ClosedBookProbe,
    private readonly judge: CandidateJudge,
    private readonly composer: PuzzleComposer,
    private readonly logger: Logger,
  ) {}

  async create(puzzleId: string, news: NewsDay, state: CreatorState): Promise<Creation> {
    const perTopic = await Promise.all(
      FAN_TOPICS.map(async (topic) => {
        const articles = articlesOn(news, topic);
        if (articles.length < MIN_ARTICLES_PER_TOPIC) {
          throw new NewsError(`only ${articles.length} ${topic} articles on ${news.date}`, {
            topic,
            date: news.date,
          });
        }
        const drafts = await this.clueWriter.draft(topic, news.date, articles, state.playbook);
        return { drafted: drafts.length, ...screenDrafts(topic, articles, drafts) };
      }),
    );
    const answers = new Set<string>();
    const screened = perTopic
      .flatMap((topic) => topic.candidates)
      .filter((candidate) => {
        if (answers.has(candidate.answer)) return false;
        answers.add(candidate.answer);
        return true;
      });
    const probe = await this.closedBook.probe(puzzleId, screened);
    const pool = await this.judge.judge(screened, probe.leaked);
    const rejections: Partial<Record<RejectionReason, number>> = {};
    for (const reason of REJECTION_REASONS) {
      const count = perTopic.reduce((sum, topic) => sum + (topic.rejections[reason] ?? 0), 0);
      if (count > 0) rejections[reason] = count;
    }
    const report: PoolReport = {
      drafted: perTopic.reduce((sum, topic) => sum + topic.drafted, 0),
      usable: pool.length,
      rejections,
      closedBook: { tested: probe.tested, leaked: probe.leaked.size },
    };
    this.logger.info("clue pool ready", { puzzleId, ...report });
    const composition = this.composer.compose(
      puzzleId,
      news.date,
      pool,
      state.beliefs,
      createRng(`${news.date}:${puzzleId}`),
    );
    return { ...composition, pool: report };
  }
}
