import { AppError, type AppErrorCode, type FieldErrors } from "@/lib/errors/app-error";
import { parseRetryAfter } from "@/lib/http/retry";

/** Turns a backend's error response into an AppError. One per backend error format. */
export type BackendErrorMapper = (response: Response, body: unknown, now: number) => AppError;

export function codeForStatus(status: number): AppErrorCode {
  if (status === 400 || status === 422) return "VALIDATION";
  if (status === 401) return "UNAUTHENTICATED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404 || status === 410) return "NOT_FOUND";
  if (status === 409 || status === 412) return "CONFLICT";
  if (status === 408 || status === 504) return "TIMEOUT";
  if (status === 429) return "RATE_LIMITED";
  if (status === 502 || status === 503) return "UNAVAILABLE";
  if (status >= 500) return "UPSTREAM";
  return "UNKNOWN";
}

type ProblemDetails = {
  title?: unknown;
  detail?: unknown;
  errors?: unknown;
};

function asProblem(body: unknown): ProblemDetails {
  return typeof body === "object" && body !== null ? body : {};
}

/** "#/address/city" or "/address/city" → "address.city"; plain names pass through. */
function fieldName(pointer: string): string {
  return pointer.replace(/^#?\//, "").replaceAll("/", ".");
}

/**
 * Reads field errors in the two shapes backends commonly use with RFC 9457:
 * - a list: `errors: [{ pointer: "#/email", detail: "Already taken" }]` (also `field`/`name`
 *   and `message`);
 * - a map: `errors: { email: "Already taken" }` or `{ email: ["Already taken"] }`.
 * Backend names are renamed to form names with `fieldMap`. The first message per field wins.
 */
function readFieldErrors(errors: unknown, fieldMap: Readonly<Record<string, string>>): FieldErrors {
  const result: Record<string, string> = {};
  const add = (name: string, message: unknown) => {
    const text = Array.isArray(message) ? (message as unknown[])[0] : message;
    if (typeof text !== "string" || name === "") return;
    const formName = fieldMap[name] ?? name;
    result[formName] ??= text;
  };

  if (Array.isArray(errors)) {
    for (const item of errors as unknown[]) {
      if (typeof item !== "object" || item === null) continue;
      const { pointer, field, name, detail, message } = item as Record<string, unknown>;
      const where = [pointer, field, name].find((value) => typeof value === "string");
      if (typeof where === "string") add(fieldName(where), detail ?? message);
    }
  } else if (typeof errors === "object" && errors !== null) {
    for (const [name, message] of Object.entries(errors)) add(fieldName(name), message);
  }
  return result;
}

/**
 * The default mapper, for backends that answer errors with RFC 9457 "problem details"
 * (application/problem+json). It also copes with plain JSON or empty bodies: the status alone
 * then decides the code.
 */
export function problemDetailsMapper(
  fieldMap: Readonly<Record<string, string>> = {},
): BackendErrorMapper {
  return (response, body, now) => {
    const problem = asProblem(body);
    const fieldErrors = readFieldErrors(problem.errors, fieldMap);
    const retryAfterMs = parseRetryAfter(response.headers.get("Retry-After"), now);
    const summary = [problem.title, problem.detail].filter((part) => typeof part === "string");

    return new AppError(
      codeForStatus(response.status),
      `Backend answered ${String(response.status)}${summary.length > 0 ? `: ${summary.join(" — ")}` : ""}`,
      {
        status: response.status,
        ...(Object.keys(fieldErrors).length > 0 ? { fieldErrors } : {}),
        ...(retryAfterMs === undefined ? {} : { retryAfterMs }),
      },
    );
  };
}
