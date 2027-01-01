const MINUTE_MS = 60_000;
const CHARS_PER_TOKEN = 3.4;

export const estimateTokens = (text: string): number => Math.ceil(text.length / CHARS_PER_TOKEN);

export class TokenBudget {
  private limit: number;
  private remaining: number;
  private measuredAt = Date.now();

  constructor(initialLimit: number) {
    this.limit = initialLimit;
    this.remaining = initialLimit;
  }

  waitFor(tokens: number): number {
    const needed = Math.min(tokens, this.limit);
    const available = this.available();
    if (available >= needed) return 0;
    return Math.ceil(((needed - available) / this.limit) * MINUTE_MS);
  }

  spend(tokens: number): void {
    this.remaining = Math.max(0, this.available() - tokens);
    this.measuredAt = Date.now();
  }

  sync(headers: Headers): void {
    const limit = Number(headers.get("x-ratelimit-limit-tokens"));
    const remaining = Number(headers.get("x-ratelimit-remaining-tokens"));
    if (Number.isFinite(limit) && limit > 0) this.limit = limit;
    if (headers.has("x-ratelimit-remaining-tokens") && Number.isFinite(remaining)) {
      this.remaining = remaining;
      this.measuredAt = Date.now();
    }
  }

  private available(): number {
    const refilled = ((Date.now() - this.measuredAt) / MINUTE_MS) * this.limit;
    return Math.min(this.limit, this.remaining + refilled);
  }
}
