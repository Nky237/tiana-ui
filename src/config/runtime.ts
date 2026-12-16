/**
 * Facts about how the app is running, for code that can't import the server-only `env`
 * (e.g. src/proxy.ts). Reading process.env is allowed only in src/config.
 */

/** True under `next dev`. `next build` and `next start` run as production. */
export const IS_DEVELOPMENT = process.env.NODE_ENV === "development";
