import "server-only";

import { env } from "@/config/env";
import { createHttpClient } from "@/lib/http/http-client";

/**
 * The client for this site's backend. Services import it; nothing else calls the backend.
 * A site with a different error format passes its own `mapError`; one with sessions adds
 * `headers` to forward the token from the httpOnly session cookie. See docs/adr/0011.
 */
export const backend = createHttpClient({ baseUrl: env.API_BASE_URL });
