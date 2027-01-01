import { sleep } from "../../shared/async";
import { UpstreamError } from "../../shared/errors";

export const HttpStatus = {
  badRequest: 400,
  unauthorized: 401,
  forbidden: 403,
  requestTimeout: 408,
  payloadTooLarge: 413,
  tooManyRequests: 429,
  internalServerError: 500,
} as const;

export interface HttpRequest {
  readonly service: string;
  readonly url: string;
  readonly method?: "GET" | "POST";
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: unknown;
  readonly timeoutMs?: number;
  readonly maxRetries?: number;
  readonly maxRateLimitWaitMs?: number;
}

export interface HttpResponse {
  readonly status: number;
  readonly headers: Headers;
  readonly body: unknown;
}

const DEFAULTS = {
  timeoutMs: 60_000,
  maxRetries: 3,
  maxRateLimitWaitMs: 90_000,
  backoffMs: 1_000,
};

const retryAfterMs = (headers: Headers): number | null => {
  const value = headers.get("retry-after");
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return seconds * 1000;
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(0, date - Date.now());
};

const readBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const messageFrom = (body: unknown): string => {
  if (typeof body === "string") return body.slice(0, 300);
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const error = record.error;
    if (typeof error === "string") return error;
    if (error && typeof error === "object") {
      const message = (error as Record<string, unknown>).message;
      if (typeof message === "string") return message;
    }
    if (typeof record.message === "string") return record.message;
  }
  return "no error message";
};

const isRetryable = (status: number): boolean =>
  status === HttpStatus.requestTimeout || status >= HttpStatus.internalServerError;

export const requestJson = async (request: HttpRequest): Promise<HttpResponse> => {
  const timeoutMs = request.timeoutMs ?? DEFAULTS.timeoutMs;
  const maxRetries = request.maxRetries ?? DEFAULTS.maxRetries;
  const maxRateLimitWaitMs = request.maxRateLimitWaitMs ?? DEFAULTS.maxRateLimitWaitMs;

  for (let attempt = 0; ; attempt += 1) {
    const canRetry = attempt < maxRetries;
    let response: Response;
    try {
      response = await fetch(request.url, {
        method: request.method ?? "GET",
        headers: {
          accept: "application/json",
          ...(request.body === undefined ? {} : { "content-type": "application/json" }),
          ...request.headers,
        },
        body: request.body === undefined ? undefined : JSON.stringify(request.body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (cause) {
      if (canRetry) {
        await sleep(DEFAULTS.backoffMs * 2 ** attempt);
        continue;
      }
      throw new UpstreamError(
        "UPSTREAM_UNAVAILABLE",
        request.service,
        "request failed before a response arrived",
        null,
        {},
        cause,
      );
    }

    const body = await readBody(response);
    if (response.ok) return { status: response.status, headers: response.headers, body };

    const { status } = response;
    const message = messageFrom(body);

    if (status === HttpStatus.unauthorized || status === HttpStatus.forbidden) {
      throw new UpstreamError(
        "UPSTREAM_AUTH",
        request.service,
        `rejected the API key: ${message}`,
        status,
      );
    }
    if (status === HttpStatus.tooManyRequests) {
      const waitMs = retryAfterMs(response.headers) ?? DEFAULTS.backoffMs * 2 ** (attempt + 2);
      if (waitMs > maxRateLimitWaitMs) {
        throw new UpstreamError(
          "UPSTREAM_QUOTA_EXHAUSTED",
          request.service,
          `quota used up; retry in about ${Math.ceil(waitMs / 60_000)} minute(s): ${message}`,
          status,
          { retryAfterMs: waitMs },
        );
      }
      if (canRetry) {
        await sleep(waitMs + 250);
        continue;
      }
      throw new UpstreamError("UPSTREAM_RATE_LIMITED", request.service, message, status);
    }
    if (isRetryable(status)) {
      if (canRetry) {
        await sleep(DEFAULTS.backoffMs * 2 ** attempt);
        continue;
      }
      throw new UpstreamError("UPSTREAM_UNAVAILABLE", request.service, message, status);
    }
    throw new UpstreamError("UPSTREAM_REJECTED", request.service, message, status, { body });
  }
};
