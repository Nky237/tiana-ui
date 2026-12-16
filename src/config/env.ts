import "server-only";

import { parseServerEnv } from "@/config/env-schema";

/** Checked, typed settings for server code. Import this, never `process.env`. */
export const env = parseServerEnv(process.env);
