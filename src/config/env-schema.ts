import { z } from "zod";

/**
 * Server settings you set yourself (in .env.local, or the host's dashboard). Every key here
 * must also appear in .env.example: a test keeps the two in step.
 */
export const serverEnvSchema = z.object({
  /** The site's public address, e.g. https://example.com. Used for canonical URLs and links. */
  SITE_URL: z.url(),
  /** The backend the server talks to. Server-only: the browser never sees it (ADR 0005). */
  API_BASE_URL: z.url(),
  /**
   * "true" swaps the backend for the built-in mock (src/services/mock-backend.ts), so the site
   * works locally with no backend running. Refused in production.
   */
  API_MOCK: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true"),
});

/** Set by the hosting platform, never by hand. Vercel sets VERCEL_ENV on every deploy. */
const platformEnvSchema = z.object({
  VERCEL_ENV: z.enum(["production", "preview", "development"]).optional(),
});

export type AppEnv = "production" | "preview" | "development";

export type ServerEnv = z.infer<typeof serverEnvSchema> & {
  /** Which deploy this is. Anything not deployed by Vercel counts as development. */
  APP_ENV: AppEnv;
};

/** Names that say "secret". Public-by-design keys (publishable, site keys) are allowed. */
const SECRET_NAME = /SECRET|TOKEN|PASSWORD|PRIVATE|CREDENTIAL|API_?KEY|ACCESS_?KEY|SERVICE_ROLE/;
const PUBLIC_BY_DESIGN = /PUBLISHABLE|SITE_?KEY/;
/** Backend addresses stay server-only (ADR 0005). */
const BACKEND_URL_NAME = /API_?(BASE_?)?URL|BACKEND/;
/** Prefixes of well-known secret tokens: Stripe, AWS, GitHub, Anthropic, OpenAI, GitLab, Slack, Hugging Face. */
const SECRET_VALUE =
  /^(sk_|rk_live_|rk_test_|AKIA|ASIA|ghp_|gho_|ghu_|ghs_|github_pat_|sk-ant-|sk-proj-|glpat-|xox[abps]-|hf_)/;

/**
 * NEXT_PUBLIC_* values are copied into the JavaScript every visitor downloads. Refuses any
 * whose name looks like a secret or a backend address, or whose value looks like a known
 * token. Returns problems by name only, never value.
 */
export function findLeakyPublicVariables(
  source: Readonly<Record<string, string | undefined>>,
): string[] {
  const problems: string[] = [];
  for (const [name, value] of Object.entries(source)) {
    if (!name.startsWith("NEXT_PUBLIC_")) continue;
    const rest = name.slice("NEXT_PUBLIC_".length);
    if (SECRET_NAME.test(rest) && !PUBLIC_BY_DESIGN.test(rest)) {
      problems.push(
        `- ${name}: looks like a secret. Remove NEXT_PUBLIC_ so it stays on the server.`,
      );
    } else if (BACKEND_URL_NAME.test(rest)) {
      problems.push(`- ${name}: backend addresses stay on the server (ADR 0005).`);
    } else if (value !== undefined && SECRET_VALUE.test(value.trim())) {
      problems.push(`- ${name}: its value looks like a secret token.`);
    }
  }
  return problems;
}

/**
 * Checks the settings and returns them typed. A failure names each broken variable but never
 * prints its value, so secrets stay out of build and server logs.
 */
export function parseServerEnv(source: Readonly<Record<string, string | undefined>>): ServerEnv {
  const result = serverEnvSchema.extend(platformEnvSchema.shape).safeParse(source);
  const problems = [
    ...(result.success
      ? []
      : result.error.issues.map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)),
    ...findLeakyPublicVariables(source),
    ...(source.VERCEL_ENV === "production" && source.API_MOCK === "true"
      ? ["- API_MOCK: the mock backend can't be used in production. Remove it or set it to false."]
      : []),
  ];
  if (problems.length > 0 || !result.success) {
    throw new Error(`Invalid environment variables:\n${problems.join("\n")}\nSee .env.example.`);
  }

  const { VERCEL_ENV, ...settings } = result.data;
  return { ...settings, APP_ENV: VERCEL_ENV ?? "development" };
}
