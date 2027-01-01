import { z } from "zod";
import type { FanTopic, Topic } from "./topics";

export const PERSONA_IDS = ["sports_fan", "entertainment_fan", "current_affairs_fan"] as const;
export const PersonaIdSchema = z.enum(PERSONA_IDS);
export type PersonaId = z.infer<typeof PersonaIdSchema>;

export interface Persona {
  readonly id: PersonaId;
  readonly label: string;
  readonly topic: FanTopic;
  readonly interests: string;
  readonly missLimit: number;
}

export const PERSONAS: readonly Persona[] = [
  {
    id: "sports_fan",
    label: "Sports fan",
    topic: "sports",
    interests: "cricket, football and other sports",
    missLimit: 3,
  },
  {
    id: "entertainment_fan",
    label: "Entertainment fan",
    topic: "entertainment",
    interests: "films, music and celebrities",
    missLimit: 4,
  },
  {
    id: "current_affairs_fan",
    label: "Current affairs fan",
    topic: "current_affairs",
    interests: "politics, business and tech",
    missLimit: 6,
  },
];

export const TARGET_BAND = { min: 5, max: 6 } as const;

export const isInBand = (solved: number): boolean =>
  solved >= TARGET_BAND.min && solved <= TARGET_BAND.max;

export const distanceFromBand = (solved: number): number => {
  if (solved < TARGET_BAND.min) return TARGET_BAND.min - solved;
  if (solved > TARGET_BAND.max) return solved - TARGET_BAND.max;
  return 0;
};

export const ACCESS_LEVELS = ["fan", "outsider"] as const;
export type Access = (typeof ACCESS_LEVELS)[number];

export const accessOf = (persona: Persona, topic: Topic): Access =>
  persona.topic === topic ? "fan" : "outsider";

export const mapPersonas = <T>(build: (persona: Persona) => T): Record<PersonaId, T> =>
  Object.fromEntries(PERSONAS.map((persona) => [persona.id, build(persona)])) as Record<
    PersonaId,
    T
  >;
