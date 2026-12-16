import type { AppErrorCode } from "@/lib/errors/app-error";

/**
 * What people read when something fails, one message per error code. The browser only ever
 * receives the code (no backend text), and the UI looks the message up here. Plain words,
 * no blame, and a next step where there is one. Edit freely per site.
 */
export const ERROR_MESSAGES: Record<AppErrorCode, string> = {
  OFFLINE: "You're offline. Check your connection; what you typed is kept.",
  NETWORK: "We couldn't reach the server. Check your connection and try again.",
  TIMEOUT: "This is taking longer than it should. Please try again.",
  ABORTED: "The request was cancelled.",
  VALIDATION: "Some details need fixing. Check the highlighted fields.",
  UNAUTHENTICATED: "Your session has ended. Please sign in again.",
  FORBIDDEN: "You don't have access to this.",
  NOT_FOUND: "We couldn't find what you were looking for.",
  CONFLICT: "This was changed by someone else. Reload and try again.",
  RATE_LIMITED: "Too many attempts. Please wait a moment and try again.",
  UNAVAILABLE: "The service is busy or down for a moment. Please try again shortly.",
  UPSTREAM: "Something went wrong on our side. Please try again later.",
  INVALID_RESPONSE: "Something went wrong on our side. Please try again later.",
  UNKNOWN: "Something went wrong. Please try again.",
};
