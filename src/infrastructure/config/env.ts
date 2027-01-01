import { existsSync } from "node:fs";
import { z } from "zod";
import { ConfigError } from "../../shared/errors";

const EnvSchema = z.object({
  GUARDIAN_API_KEY: z.string().min(1),
  GROQ_API_KEY: z.string().min(1),
  CREATOR_MODEL: z.string().min(1).default("openai/gpt-oss-120b"),
  PLAYER_MODEL: z.string().min(1).default("qwen/qwen3.8-27b"),
  JUDGE_MODEL: z.string().min(1).default("openai/gpt-oss-20b"),
  OUTPUT_DIR: z.string().min(1).default("output"),
  CACHE_DIR: z.string().min(1).default(".cache"),
});

export interface AppConfig {
  readonly guardianApiKey: string;
  readonly groqApiKey: string;
  readonly models: { readonly creator: string; readonly player: string; readonly judge: string };
  readonly outputDir: string;
  readonly cacheDir: string;
}

const ENV_FILE = ".env";

export const loadConfig = (): AppConfig => {
  if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new ConfigError(`missing or invalid environment variables: ${missing}`, {
      hint: "copy .env.example to .env and fill in the keys",
    });
  }
  const env = parsed.data;
  return {
    guardianApiKey: env.GUARDIAN_API_KEY,
    groqApiKey: env.GROQ_API_KEY,
    models: { creator: env.CREATOR_MODEL, player: env.PLAYER_MODEL, judge: env.JUDGE_MODEL },
    outputDir: env.OUTPUT_DIR,
    cacheDir: env.CACHE_DIR,
  };
};
