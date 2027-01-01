import { CLUE_CLASSES } from "../../domain/difficulty/clueClass";
import { ACCESS_LEVELS, TARGET_BAND } from "../../domain/personas";
import type { BandStat, SimulationReport } from "../simulation/learningSimulation";

const percent = (share: number): string => `${Math.round(share * 100)}%`;

const columnsOf = (report: SimulationReport): BandStat[] => [
  report.untrained,
  ...report.rounds,
  report.trained,
  report.informed,
];

const table = (reports: readonly SimulationReport[], cell: (stat: BandStat) => string): string => {
  const rounds = reports[0]?.rounds.length ?? 0;
  const roundHeads = Array.from({ length: rounds }, (_, index) => `Round ${index + 1}`);
  const heads = [
    "Sample player",
    "Untrained creator",
    ...roundHeads,
    "Trained creator, new puzzles",
    "Creator told the true rates",
  ];
  const rows = reports.map(
    (report) => `| ${[report.profile.id, ...columnsOf(report).map(cell)].join(" | ")} |`,
  );
  return [`| ${heads.join(" | ")} |`, `|${" --- |".repeat(heads.length)}`, ...rows].join("\n");
};

const playerLine = (report: SimulationReport): string => {
  const rates = ACCESS_LEVELS.map(
    (access) =>
      `${access}: ${CLUE_CLASSES.map((clueClass) => `${clueClass} ${percent(report.profile.rates[access][clueClass])}`).join(", ")}`,
  ).join("; ");
  return `- **${report.profile.id}**: ${report.profile.description}. True solve rates, ${rates}.`;
};

export const renderSimulationReport = (reports: readonly SimulationReport[]): string => {
  const trials = reports[0]?.trials ?? 0;
  const rounds = reports[0]?.rounds.length ?? 0;
  return `# Learning simulation

Written by \`pnpm simulate\`. No news and no language model are involved: each sample player is a set of hidden solve rates, and the creator's planner and learning rule are the real ones from the engine.
For every sample player the creator starts from scratch ${trials} times, learns for ${rounds} rounds from simulated play, and is then frozen and scored on new puzzles.
The "untrained" column is the creator before round 1. The last column is a creator that was handed the hidden rates, which is the best this design can do against that player.

## Puzzles with all three personas in the ${TARGET_BAND.min} to ${TARGET_BAND.max} band

${table(reports, (stat) => percent(stat.allInBand))}

## Average words off target per puzzle

${table(reports, (stat) => stat.wordsOffTarget.toFixed(2))}

## Sample players

${reports.map(playerLine).join("\n")}
`;
};
