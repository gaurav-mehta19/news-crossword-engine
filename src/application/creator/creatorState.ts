import { z } from "zod";
import { BeliefsSchema, emptyBeliefs } from "../../domain/difficulty/beliefs";

export const MAX_PLAYBOOK_RULES = 6;

export const CreatorStateSchema = z.object({
  roundsLearned: z.number().int().min(0),
  beliefs: BeliefsSchema,
  playbook: z.array(z.string().min(1)).max(MAX_PLAYBOOK_RULES),
});

export type CreatorState = z.infer<typeof CreatorStateSchema>;

export const initialCreatorState = (): CreatorState => ({
  roundsLearned: 0,
  beliefs: emptyBeliefs(),
  playbook: [],
});
