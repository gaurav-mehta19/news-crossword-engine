export const ExitCode = {
  ok: 0,
  usage: 64,
  dataInvalid: 65,
  unavailable: 69,
  internal: 70,
  temporaryFailure: 75,
  noPermission: 77,
  config: 78,
} as const;

export type ExitCodeValue = (typeof ExitCode)[keyof typeof ExitCode];

export type ErrorCode =
  | "USAGE"
  | "CONFIG_INVALID"
  | "STATE_MISSING"
  | "NEWS_INSUFFICIENT"
  | "PUZZLE_UNBUILDABLE"
  | "PUZZLE_INVALID"
  | "UPSTREAM_AUTH"
  | "UPSTREAM_RATE_LIMITED"
  | "UPSTREAM_QUOTA_EXHAUSTED"
  | "UPSTREAM_REJECTED"
  | "UPSTREAM_UNAVAILABLE"
  | "UPSTREAM_BAD_OUTPUT";

export interface ErrorDetails {
  readonly [key: string]: unknown;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly exitCode: ExitCodeValue;
  readonly details: ErrorDetails;

  constructor(
    code: ErrorCode,
    message: string,
    exitCode: ExitCodeValue,
    details: ErrorDetails = {},
    cause?: unknown,
  ) {
    super(message, { cause });
    this.name = new.target.name;
    this.code = code;
    this.exitCode = exitCode;
    this.details = details;
  }
}

export class UsageError extends AppError {
  constructor(message: string) {
    super("USAGE", message, ExitCode.usage);
  }
}

export class ConfigError extends AppError {
  constructor(message: string, details: ErrorDetails = {}) {
    super("CONFIG_INVALID", message, ExitCode.config, details);
  }
}

export class StateError extends AppError {
  constructor(message: string, details: ErrorDetails = {}) {
    super("STATE_MISSING", message, ExitCode.dataInvalid, details);
  }
}

export class NewsError extends AppError {
  constructor(message: string, details: ErrorDetails = {}) {
    super("NEWS_INSUFFICIENT", message, ExitCode.dataInvalid, details);
  }
}

export class PuzzleBuildError extends AppError {
  constructor(message: string, details: ErrorDetails = {}) {
    super("PUZZLE_UNBUILDABLE", message, ExitCode.internal, details);
  }
}

export class PuzzleInvalidError extends AppError {
  constructor(message: string, details: ErrorDetails = {}) {
    super("PUZZLE_INVALID", message, ExitCode.dataInvalid, details);
  }
}

type UpstreamCode = Extract<ErrorCode, `UPSTREAM_${string}`>;

const UPSTREAM_EXIT: Record<UpstreamCode, ExitCodeValue> = {
  UPSTREAM_AUTH: ExitCode.noPermission,
  UPSTREAM_RATE_LIMITED: ExitCode.temporaryFailure,
  UPSTREAM_QUOTA_EXHAUSTED: ExitCode.temporaryFailure,
  UPSTREAM_REJECTED: ExitCode.internal,
  UPSTREAM_UNAVAILABLE: ExitCode.unavailable,
  UPSTREAM_BAD_OUTPUT: ExitCode.unavailable,
};

export class UpstreamError extends AppError {
  readonly service: string;
  readonly httpStatus: number | null;

  constructor(
    code: UpstreamCode,
    service: string,
    message: string,
    httpStatus: number | null = null,
    details: ErrorDetails = {},
    cause?: unknown,
  ) {
    super(code, `${service}: ${message}`, UPSTREAM_EXIT[code], { ...details, httpStatus }, cause);
    this.service = service;
    this.httpStatus = httpStatus;
  }
}
