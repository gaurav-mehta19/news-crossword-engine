import { isInBand, PERSONAS, type PersonaId, TARGET_BAND } from "../../domain/personas";
import { round } from "../../shared/text";
import { REJECTION_MEANING, type RejectionReason } from "../creator/candidateScreen";
import { MISS_CAUSE_MEANING, type MissCause } from "../learning/missDiagnoser";
import type { ImprovementEntry, ImprovementLog, RoundResult } from "./improvementEntry";

const solvedCell = (result: RoundResult, persona: PersonaId): string => {
  const mark = isInBand(result.solved[persona]) ? "" : " ✗";
  return `${result.solved[persona]}/8${result.gaveUp[persona] ? " (gave up)" : ""}${mark}`;
};

const summaryTable = (rows: readonly { label: string; result: RoundResult }[]): string => {
  const header = `| Puzzle | News date | ${PERSONAS.map((persona) => persona.label).join(" | ")} | In band | Words off target | Forecast error |`;
  const divider = `|${" --- |".repeat(PERSONAS.length + 5)}`;
  const lines = rows.map(
    ({ label, result }) =>
      `| ${label} | ${result.newsDate} | ${PERSONAS.map((persona) => solvedCell(result, persona.id)).join(" | ")} | ${result.personasInBand}/${PERSONAS.length} | ${result.bandMiss} | ${result.forecastError} |`,
  );
  return [header, divider, ...lines].join("\n");
};

const perPersona = (values: Record<PersonaId, number>): string =>
  PERSONAS.map((persona) => `${persona.label} ${values[persona.id]}`).join(", ");

const bullets = (items: readonly string[], empty: string): string =>
  items.length > 0 ? items.map((item) => `- ${item}`).join("\n") : `- ${empty}`;

const poolLine = (result: RoundResult): string => {
  const reasons = Object.entries(result.pool.rejections).map(
    ([reason, count]) => `${count} ${REJECTION_MEANING[reason as RejectionReason] ?? reason}`,
  );
  const rejected =
    reasons.length > 0 ? `; thrown away by its own checks: ${reasons.join(", ")}` : "";
  const { tested, leaked } = result.pool.closedBook;
  const closedBook = `; closed-book check: the creator answered ${leaked} of ${tested} body-only clues without the article, so those count as hinted, not deep`;
  return `${result.pool.usable} usable clues from ${result.pool.drafted} drafts${rejected}${closedBook}`;
};

const entrySection = (entry: ImprovementEntry): string => {
  const { result, changes } = entry;
  const misses = entry.diagnoses.map((diagnosis) => {
    const persona = PERSONAS.find((candidate) => candidate.id === diagnosis.persona);
    const guesses = diagnosis.guesses.map((guess) => guess || "blank").join(", ");
    const cause = MISS_CAUSE_MEANING[diagnosis.cause as MissCause] ?? diagnosis.cause;
    return `${persona?.label ?? diagnosis.persona} missed ${diagnosis.wordId} ${diagnosis.answer} (tried: ${guesses}): ${cause}`;
  });
  const rates = changes.solveRates.map(
    (change) =>
      `${change.reader} on ${change.clueClass} clues: ${Math.round(change.before * 100)}% → ${Math.round(change.after * 100)}%`,
  );
  const playbook = [
    ...changes.playbookAdded.map((rule) => `added: ${rule}`),
    ...changes.playbookDropped.map((rule) => `dropped: ${rule}`),
    `${changes.playbookKept} earlier rule(s) kept unchanged`,
  ];
  return `## Round ${entry.round}: news of ${result.newsDate}

**Words solved:** ${PERSONAS.map((persona) => `${persona.label} ${solvedCell(result, persona.id)}`).join(", ")}

**Creator's forecast before play:** ${perPersona(result.forecast)} (average error ${result.forecastError} words)

**Word mix it chose:** ${result.blueprint}

**Clue pool it chose from:** ${poolLine(result)}

**What the play showed**
${bullets(changes.takeaways, "nothing notable")}

**Misses and their causes**
${bullets(misses, "no attempted word was missed")}

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
${bullets(rates, "no estimate moved")}

Clue-writing playbook:
${bullets(playbook, "unchanged")}

Word mix planned for the next puzzle: ${changes.nextBlueprint}

Forecast for that mix: ${perPersona(changes.nextForecast)}`;
};

export const renderImprovementLog = (log: ImprovementLog): string => {
  const rows = log.entries.map((entry) => ({
    label: `Round ${entry.round}`,
    result: entry.result,
  }));
  return `# Improvement log

Written by the engine after every training round; nothing here is edited by hand.
Target: each persona solves ${TARGET_BAND.min} or ${TARGET_BAND.max} of the 8 words. ✗ marks a persona outside the target.
"Words off target" adds up how far each persona landed from the target band. "Forecast error" is the average gap between the creator's predicted and actual words solved.

${summaryTable(rows)}

${log.entries.map(entrySection).join("\n\n")}
`;
};

export const renderFinalReport = (
  results: readonly RoundResult[],
  playbook: readonly string[],
): string => {
  const rows = results.map((result) => ({ label: result.puzzleId, result }));
  const inBand = results.reduce((sum, result) => sum + result.personasInBand, 0);
  const meanError =
    results.length > 0
      ? round(results.reduce((sum, result) => sum + result.forecastError, 0) / results.length)
      : 0;
  return `# Final run

The trained creator, frozen, on news it had not seen. No learning happens during this run.

${summaryTable(rows)}

Personas inside the target band: ${inBand} of ${results.length * PERSONAS.length}. Average forecast error: ${meanError} words.

Word mix per puzzle:
${bullets(
  results.map((result) => `${result.puzzleId}: ${result.blueprint}`),
  "none",
)}

Clue-writing playbook in force:
${bullets(playbook, "empty")}
`;
};
