import { existsSync } from "node:fs";
import { z } from "zod";
import { ConfigError } from "../../shared/errors";
import { DEFAULT_MODELS, LLM_PROVIDERS, type LlmProviderId, type ModelSet } from "../llm/providers";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

const EnvSchema = z.object({
  GUARDIAN_API_KEY: z.string().min(1),
  LLM_PROVIDER: z.enum(LLM_PROVIDERS).default("openai"),
  OPENAI_API_KEY: optionalText,
  GROQ_API_KEY: optionalText,
  CREATOR_MODEL: optionalText,
  PLAYER_MODEL: optionalText,
  JUDGE_MODEL: optionalText,
  OUTPUT_DIR: z.string().min(1).default("output"),
  CACHE_DIR: z.string().min(1).default(".cache"),
});

export interface AppConfig {
  readonly guardianApiKey: string;
  readonly llmProvider: LlmProviderId;
  readonly llmApiKey: string;
  readonly models: ModelSet;
  readonly outputDir: string;
  readonly cacheDir: string;
}

const ENV_FILE = ".env";
const HINT = "copy .env.example to .env and fill in the keys";

const KEY_NAME: Record<LlmProviderId, "OPENAI_API_KEY" | "GROQ_API_KEY"> = {
  openai: "OPENAI_API_KEY",
  groq: "GROQ_API_KEY",
};

export const loadConfig = (): AppConfig => {
  if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new ConfigError(`missing or invalid environment variables: ${missing}`, { hint: HINT });
  }
  const env = parsed.data;
  const llmApiKey = env[KEY_NAME[env.LLM_PROVIDER]];
  if (!llmApiKey) {
    throw new ConfigError(`missing environment variable: ${KEY_NAME[env.LLM_PROVIDER]}`, {
      hint: HINT,
    });
  }
  const defaults = DEFAULT_MODELS[env.LLM_PROVIDER];
  return {
    guardianApiKey: env.GUARDIAN_API_KEY,
    llmProvider: env.LLM_PROVIDER,
    llmApiKey,
    models: {
      creator: env.CREATOR_MODEL ?? defaults.creator,
      player: env.PLAYER_MODEL ?? defaults.player,
      judge: env.JUDGE_MODEL ?? defaults.judge,
    },
    outputDir: env.OUTPUT_DIR,
    cacheDir: env.CACHE_DIR,
  };
};
