import "server-only";

import { env } from "@/config/env";
import { createHttpClient } from "@/lib/http/http-client";
import { createMockFetch } from "@/lib/http/mock-fetch";
import { MOCK_ROUTES } from "@/services/mock-backend";

/**
 * The client for this site's backend. Services import it; nothing else calls the backend.
 * With API_MOCK=true (local only, refused in production) it talks to the built-in mock.
 * A site with a different error format passes its own `mapError`; one with sessions adds
 * `headers` to forward the token from the httpOnly session cookie. See docs/adr/0011.
 */
export const backend = createHttpClient({
  baseUrl: env.API_BASE_URL,
  ...(env.API_MOCK
    ? { fetch: createMockFetch(MOCK_ROUTES, new URL(env.API_BASE_URL).pathname.replace(/\/$/, "")) }
    : {}),
});
