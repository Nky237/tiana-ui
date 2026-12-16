/**
 * One error type for every failure, from the network to the backend to our own checks.
 * Code decides what to do from `code`; people see a message looked up from `code` in
 * src/lib/constants/error-messages.ts. See docs/adr/0011.
 */

export const APP_ERROR_CODES = [
  /** The browser has no connection (browser only). */
  "OFFLINE",
  /** The request never got a response: DNS, refused connection, reset. */
  "NETWORK",
  /** No answer in time: one attempt, the whole call, or a 504 from a gateway. */
  "TIMEOUT",
  /** The caller cancelled the request. Not shown to people. */
  "ABORTED",
  /** The input was rejected (400, 422). May carry field errors. */
  "VALIDATION",
  /** Not signed in, or the session expired (401). */
  "UNAUTHENTICATED",
  /** Signed in, but not allowed (403). */
  "FORBIDDEN",
  "NOT_FOUND",
  /** The data changed underneath, or already exists (409, 412). */
  "CONFLICT",
  /** Too many requests (429). May say when to retry. */
  "RATE_LIMITED",
  /** The backend is down or overloaded (502, 503). Worth retrying. */
  "UNAVAILABLE",
  /** The backend failed (500 and other 5xx). Not retried: it is likely to fail again. */
  "UPSTREAM",
  /** The backend answered, but not in the shape we expect. */
  "INVALID_RESPONSE",
  "UNKNOWN",
] as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[number];

/** Form field name → message, as the form names its fields. */
export type FieldErrors = Readonly<Record<string, string>>;

export type AppErrorOptions = {
  /** The HTTP status that caused it, if any. Server-side only. */
  status?: number;
  fieldErrors?: FieldErrors;
  /** How long the server asked us to wait before trying again. */
  retryAfterMs?: number;
  /** Our request ID, so a support ticket can be matched to server logs. */
  requestId?: string;
  cause?: unknown;
};

export class AppError extends Error {
  override readonly name = "AppError";
  readonly code: AppErrorCode;
  readonly status: number | undefined;
  readonly fieldErrors: FieldErrors | undefined;
  readonly retryAfterMs: number | undefined;
  readonly requestId: string | undefined;

  /** `message` is for logs only; it never reaches the browser (see serializeAppError). */
  constructor(code: AppErrorCode, message: string = code, options: AppErrorOptions = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.code = code;
    this.status = options.status;
    this.fieldErrors = options.fieldErrors;
    this.retryAfterMs = options.retryAfterMs;
    this.requestId = options.requestId;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

/** Turns anything thrown into an AppError, keeping the original as `cause` for the logs. */
export function toAppError(error: unknown): AppError {
  if (isAppError(error)) return error;
  if (error instanceof DOMException && error.name === "AbortError") {
    return new AppError("ABORTED", "The request was cancelled.", { cause: error });
  }
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return new AppError("TIMEOUT", "The request timed out.", { cause: error });
  }
  return new AppError("UNKNOWN", "An unexpected error occurred.", { cause: error });
}

/**
 * The only error shape that leaves the server: a code and safe details. No message text,
 * status, stack, backend body or URL, so nothing internal reaches the browser.
 */
export type SerializedAppError = {
  code: AppErrorCode;
  fieldErrors?: FieldErrors;
  retryAfterSeconds?: number;
  requestId?: string;
};

export function serializeAppError(error: unknown): SerializedAppError {
  const appError = toAppError(error);
  return {
    code: appError.code,
    ...(appError.fieldErrors ? { fieldErrors: appError.fieldErrors } : {}),
    ...(appError.retryAfterMs === undefined
      ? {}
      : { retryAfterSeconds: Math.ceil(appError.retryAfterMs / 1000) }),
    ...(appError.requestId ? { requestId: appError.requestId } : {}),
  };
}

export function isSerializedAppError(value: unknown): value is SerializedAppError {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    (APP_ERROR_CODES as readonly unknown[]).includes(value.code)
  );
}

/** Rebuilds an AppError in the browser from what our server sent. */
export function deserializeAppError(error: SerializedAppError, status?: number): AppError {
  return new AppError(error.code, error.code, {
    ...(status === undefined ? {} : { status }),
    ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
    ...(error.retryAfterSeconds === undefined
      ? {}
      : { retryAfterMs: error.retryAfterSeconds * 1000 }),
    ...(error.requestId ? { requestId: error.requestId } : {}),
  });
}

/** The status our own Route Handlers answer with, for each code. */
const STATUS_FOR_CODE: Record<AppErrorCode, number> = {
  OFFLINE: 503,
  NETWORK: 502,
  TIMEOUT: 504,
  ABORTED: 499,
  VALIDATION: 422,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  UNAVAILABLE: 503,
  UPSTREAM: 502,
  INVALID_RESPONSE: 502,
  UNKNOWN: 500,
};

/** For Route Handlers: answers with the safe error shape and the matching status. */
export function errorResponse(error: unknown): Response {
  const body = serializeAppError(error);
  return Response.json(body, {
    status: STATUS_FOR_CODE[body.code],
    headers: {
      "Cache-Control": "no-store",
      ...(body.retryAfterSeconds === undefined
        ? {}
        : { "Retry-After": String(body.retryAfterSeconds) }),
    },
  });
}

/** What a Server Action returns, so forms can show field errors without throwing. */
export type ActionResult<T = undefined> =
  { ok: true; data: T } | { ok: false; error: SerializedAppError };

export function actionError(error: unknown): ActionResult<never> {
  return { ok: false, error: serializeAppError(error) };
}
