export const OUTPUT_PATHS = {
  creatorState: "creator-state.json",
  improvementLog: "improvement-log.md",
  improvementLogJson: "improvement-log.json",
  finalReport: "final-report.md",
  simulation: "simulation.md",
  roundPuzzle: (round: number): string => `rounds/round-${round}.json`,
  roundInsights: (round: number): string => `rounds/round-${round}.insights.json`,
  finalPuzzle: (index: number): string => `puzzles/final-${index}.json`,
} as const;
