import { z } from "zod";

export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "not a calendar date");

export type IsoDate = z.infer<typeof IsoDateSchema>;

const toIso = (date: Date): IsoDate => date.toISOString().slice(0, 10);

export const addDays = (date: IsoDate, days: number): IsoDate => {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return toIso(value);
};

export const daysEndingOn = (end: IsoDate, count: number): IsoDate[] =>
  Array.from({ length: count }, (_, index) => addDays(end, index - count + 1));

export const yesterday = (now: Date = new Date()): IsoDate => {
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12);
  return `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, "0")}-${String(local.getDate()).padStart(2, "0")}`;
};
