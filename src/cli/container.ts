import { CandidateJudge } from "../application/creator/candidateJudge";
import { ClosedBookProbe } from "../application/creator/closedBookProbe";
import { ClueWriter } from "../application/creator/clueWriter";
import { CreatorAgent } from "../application/creator/creatorAgent";
import { PuzzleComposer } from "../application/creator/puzzleComposer";
import { Learner } from "../application/learning/learner";
import { MissDiagnoser } from "../application/learning/missDiagnoser";
import { PlaybookReflector } from "../application/learning/playbookReflector";
import { FinalRun } from "../application/pipeline/finalRun";
import { RoundRunner } from "../application/pipeline/roundRunner";
import { TrainingRun } from "../application/pipeline/trainingRun";
import { PlayerAgent } from "../application/player/playerAgent";
import type { Logger } from "../application/ports";
import type { AppConfig } from "../infrastructure/config/env";
import { LlmDecisionModel } from "../infrastructure/decision/llmDecisionModel";
import { CachedTextModel } from "../infrastructure/llm/cachedTextModel";
import { ChatCompletionsTextModel } from "../infrastructure/llm/chatCompletionsTextModel";
import { providerFor } from "../infrastructure/llm/providers";
import { CachedNewsSource } from "../infrastructure/news/cachedNewsSource";
import { GuardianNewsSource } from "../infrastructure/news/guardianNewsSource";
import { FileDocumentStore } from "../infrastructure/storage/fileDocumentStore";

export interface Container {
  readonly trainingRun: TrainingRun;
  readonly finalRun: FinalRun;
}

export const buildContainer = (config: AppConfig, logger: Logger): Container => {
  const outputStore = new FileDocumentStore(config.outputDir);
  const cacheStore = new FileDocumentStore(config.cacheDir);

  const newsSource = new CachedNewsSource(
    new GuardianNewsSource(config.guardianApiKey),
    cacheStore,
  );
  const textModel = new CachedTextModel(
    new ChatCompletionsTextModel(
      providerFor(config.llmProvider, config.llmApiKey),
      config.models,
      logger,
    ),
    cacheStore,
    (role) => `${config.llmProvider}:${config.models[role]}`,
  );
  const decisionModel = new LlmDecisionModel(textModel);

  const creator = new CreatorAgent(
    new ClueWriter(textModel),
    new ClosedBookProbe(textModel),
    new CandidateJudge(decisionModel),
    new PuzzleComposer(),
    logger,
  );
  const player = new PlayerAgent(textModel);
  const roundRunner = new RoundRunner(newsSource, creator, player, logger);
  const learner = new Learner(new MissDiagnoser(decisionModel), new PlaybookReflector(textModel));

  return {
    trainingRun: new TrainingRun(roundRunner, learner, outputStore, logger),
    finalRun: new FinalRun(roundRunner, outputStore),
  };
};
