export const LLM_PROVIDERS = ["openai", "groq"] as const;
export type LlmProviderId = (typeof LLM_PROVIDERS)[number];

export interface ModelSet {
  readonly creator: string;
  readonly player: string;
  readonly judge: string;
}

export interface LlmProvider {
  readonly service: string;
  readonly endpoint: string;
  readonly apiKey: string;
  readonly tokensPerMinute: number;
  readonly sampling: (model: string) => Readonly<Record<string, unknown>>;
}

export const DEFAULT_MODELS: Record<LlmProviderId, ModelSet> = {
  openai: { creator: "gpt-5.6-sol", player: "gpt-4.1", judge: "gpt-4o" },
  groq: {
    creator: "openai/gpt-oss-120b",
    player: "qwen/qwen3.8-27b",
    judge: "openai/gpt-oss-20b",
  },
};

const DETERMINISTIC = { temperature: 0 } as const;

const PROVIDERS: Record<LlmProviderId, Omit<LlmProvider, "apiKey">> = {
  openai: {
    service: "OpenAI",
    endpoint: "https://api.openai.com/v1/chat/completions",
    tokensPerMinute: 10_000,
    sampling: (model) =>
      model.startsWith("gpt-5") ? { ...DETERMINISTIC, reasoning_effort: "none" } : DETERMINISTIC,
  },
  groq: {
    service: "Groq",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    tokensPerMinute: 8_000,
    sampling: (model) =>
      model.startsWith("openai/gpt-oss")
        ? { ...DETERMINISTIC, reasoning_effort: "low" }
        : DETERMINISTIC,
  },
};

export const providerFor = (id: LlmProviderId, apiKey: string): LlmProvider => ({
  ...PROVIDERS[id],
  apiKey,
});
