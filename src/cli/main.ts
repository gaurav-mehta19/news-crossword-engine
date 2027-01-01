import { parseArgs } from "node:util";
import { OUTPUT_PATHS } from "../application/pipeline/outputPaths";
import { renderSimulationReport } from "../application/reporting/renderSimulation";
import { SAMPLE_PLAYERS, simulateLearning } from "../application/simulation/learningSimulation";
import { loadConfig } from "../infrastructure/config/env";
import { consoleLogger } from "../infrastructure/logging/consoleLogger";
import { FileDocumentStore } from "../infrastructure/storage/fileDocumentStore";
import { addDays, daysEndingOn, type IsoDate, IsoDateSchema, yesterday } from "../shared/dates";
import { AppError, ExitCode, UsageError } from "../shared/errors";
import { buildContainer } from "./container";

const COMMANDS = ["all", "train", "final", "simulate"] as const;
type Command = (typeof COMMANDS)[number];

const TRAINING_ROUNDS = 5;
const FINAL_PUZZLES = 3;

const USAGE = `Usage: pnpm start [--final-end YYYY-MM-DD]
  pnpm start   five training rounds, then the three final puzzles
  pnpm train   only the five training rounds
  pnpm final   only the three final puzzles, using the trained creator
  pnpm simulate  offline check of the learning loop against sample players
  --final-end  last news day of the final run (default: yesterday)`;

interface Invocation {
  readonly command: Command;
  readonly trainingDates: IsoDate[];
  readonly finalDates: IsoDate[];
}

const parseInvocation = (argv: readonly string[]): Invocation => {
  let parsed: ReturnType<typeof parseArgs>;
  try {
    parsed = parseArgs({
      args: [...argv],
      allowPositionals: true,
      options: { "final-end": { type: "string" } },
    });
  } catch (error) {
    throw new UsageError(`${error instanceof Error ? error.message : String(error)}\n${USAGE}`);
  }
  const command = (parsed.positionals[0] ?? "all") as Command;
  if (!COMMANDS.includes(command)) throw new UsageError(`unknown command "${command}"\n${USAGE}`);

  const finalEnd = IsoDateSchema.safeParse(parsed.values["final-end"] ?? yesterday());
  if (!finalEnd.success)
    throw new UsageError(`--final-end must be a date like 2026-12-31\n${USAGE}`);

  const finalDates = daysEndingOn(finalEnd.data, FINAL_PUZZLES);
  const trainingDates = daysEndingOn(addDays(finalEnd.data, -FINAL_PUZZLES), TRAINING_ROUNDS);
  return { command, trainingDates, finalDates };
};

const DEFAULT_OUTPUT_DIR = "output";

const simulate = async (): Promise<void> => {
  const report = renderSimulationReport(
    SAMPLE_PLAYERS.map((profile) => {
      consoleLogger.info("simulating", { player: profile.id });
      return simulateLearning(profile);
    }),
  );
  const store = new FileDocumentStore(process.env.OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR);
  await store.writeText(OUTPUT_PATHS.simulation, report);
  process.stdout.write(`\n${report}`);
};

const main = async (): Promise<void> => {
  const invocation = parseInvocation(process.argv.slice(2));
  if (invocation.command === "simulate") {
    await simulate();
    return;
  }
  const container = buildContainer(loadConfig(), consoleLogger);

  if (invocation.command !== "final") {
    consoleLogger.info("training", { dates: invocation.trainingDates });
    await container.trainingRun.run(invocation.trainingDates);
  }
  if (invocation.command !== "train") {
    consoleLogger.info("final run", { dates: invocation.finalDates });
    await container.finalRun.run(invocation.finalDates);
  }
};

main().then(
  () => {
    process.exitCode = ExitCode.ok;
  },
  (error: unknown) => {
    if (error instanceof AppError) {
      consoleLogger.error(error.message, { code: error.code, ...error.details });
      process.exitCode = error.exitCode;
      return;
    }
    consoleLogger.error("unexpected failure", {
      error: error instanceof Error ? (error.stack ?? error.message) : String(error),
    });
    process.exitCode = ExitCode.internal;
  },
);
