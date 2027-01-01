import { z } from "zod";
import { PERSONA_IDS } from "../../domain/personas";
import { IsoDateSchema } from "../../shared/dates";

const perPersona = <T extends z.ZodType>(value: T) => z.record(z.enum(PERSONA_IDS), value);

export const RoundResultSchema = z.object({
  puzzleId: z.string(),
  newsDate: IsoDateSchema,
  blueprint: z.string(),
  pool: z.object({
    drafted: z.number().int(),
    usable: z.number().int(),
    rejections: z.record(z.string(), z.number().int()),
    closedBook: z.object({ tested: z.number().int(), leaked: z.number().int() }),
  }),
  forecast: perPersona(z.number()),
  solved: perPersona(z.number().int()),
  gaveUp: perPersona(z.boolean()),
  personasInBand: z.number().int(),
  bandMiss: z.number().int(),
  forecastError: z.number(),
});

export type RoundResult = z.infer<typeof RoundResultSchema>;

export const ImprovementEntrySchema = z.object({
  round: z.number().int().min(1),
  result: RoundResultSchema,
  diagnoses: z.array(
    z.object({
      persona: z.enum(PERSONA_IDS),
      wordId: z.string(),
      answer: z.string(),
      guesses: z.array(z.string()),
      cause: z.string(),
    }),
  ),
  changes: z.object({
    takeaways: z.array(z.string()),
    solveRates: z.array(
      z.object({
        reader: z.string(),
        clueClass: z.string(),
        before: z.number(),
        after: z.number(),
      }),
    ),
    playbookAdded: z.array(z.string()),
    playbookDropped: z.array(z.string()),
    playbookKept: z.number().int(),
    nextBlueprint: z.string(),
    nextForecast: perPersona(z.number()),
  }),
});

export type ImprovementEntry = z.infer<typeof ImprovementEntrySchema>;

export const ImprovementLogSchema = z.object({
  entries: z.array(ImprovementEntrySchema),
});

export type ImprovementLog = z.infer<typeof ImprovementLogSchema>;
