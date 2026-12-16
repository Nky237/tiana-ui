import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { parseServerEnv, serverEnvSchema } from "@/config/env-schema";

const VALID = { SITE_URL: "https://example.com", API_BASE_URL: "https://api.example.com" };

describe("parseServerEnv", () => {
  it("returns the settings, typed", () => {
    expect(parseServerEnv(VALID)).toEqual({ ...VALID, API_MOCK: false, APP_ENV: "development" });
  });

  it.each([
    ["production", "production"],
    ["preview", "preview"],
    ["development", "development"],
  ] as const)("maps VERCEL_ENV=%s to APP_ENV=%s", (vercelEnv, appEnv) => {
    expect(parseServerEnv({ ...VALID, VERCEL_ENV: vercelEnv }).APP_ENV).toBe(appEnv);
  });

  it("treats anything not deployed by Vercel as development", () => {
    expect(parseServerEnv(VALID).APP_ENV).toBe("development");
  });

  it("names every missing variable", () => {
    expect(() => parseServerEnv({})).toThrow(/SITE_URL[\s\S]*API_BASE_URL/);
  });

  it("rejects a value that is not a URL", () => {
    expect(() => parseServerEnv({ ...VALID, API_BASE_URL: "api" })).toThrow(/API_BASE_URL/);
  });

  it("never prints a value, so secrets stay out of logs", () => {
    const secret = "s3cr3t-token-value";
    expect(() => parseServerEnv({ ...VALID, API_BASE_URL: secret })).toThrow(
      expect.objectContaining({ message: expect.not.stringContaining(secret) as string }),
    );
  });

  it("rejects an unknown VERCEL_ENV", () => {
    expect(() => parseServerEnv({ ...VALID, VERCEL_ENV: "staging" })).toThrow(/VERCEL_ENV/);
  });
});

describe("API_MOCK", () => {
  it('turns the mock backend on with "true"', () => {
    expect(parseServerEnv({ ...VALID, API_MOCK: "true" }).API_MOCK).toBe(true);
  });

  it('is off when missing or "false"', () => {
    expect(parseServerEnv({ ...VALID, API_MOCK: "false" }).API_MOCK).toBe(false);
    expect(parseServerEnv(VALID).API_MOCK).toBe(false);
  });

  it("is refused in production", () => {
    expect(() => parseServerEnv({ ...VALID, API_MOCK: "true", VERCEL_ENV: "production" })).toThrow(
      /API_MOCK: the mock backend can't be used in production/,
    );
  });

  it("is allowed in preview deploys", () => {
    expect(parseServerEnv({ ...VALID, API_MOCK: "true", VERCEL_ENV: "preview" }).API_MOCK).toBe(
      true,
    );
  });
});

describe("public variables (NEXT_PUBLIC_*) can't leak secrets", () => {
  it.each([
    "NEXT_PUBLIC_STRIPE_SECRET_KEY",
    "NEXT_PUBLIC_AUTH_TOKEN",
    "NEXT_PUBLIC_DB_PASSWORD",
    "NEXT_PUBLIC_OPENAI_API_KEY",
    "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE",
  ])("refuses a secret-looking name: %s", (name) => {
    expect(() => parseServerEnv({ ...VALID, [name]: "x" })).toThrow(name);
  });

  it.each(["NEXT_PUBLIC_API_URL", "NEXT_PUBLIC_API_BASE_URL", "NEXT_PUBLIC_BACKEND"])(
    "refuses a backend address: %s",
    (name) => {
      expect(() => parseServerEnv({ ...VALID, [name]: "https://api.example.com" })).toThrow(
        /backend addresses stay on the server/,
      );
    },
  );

  it.each(["sk_live_abc123", "ghp_abc123", "sk-ant-abc", "AKIAABCDEF"])(
    "refuses a token-looking value without printing it (%s)",
    (value) => {
      expect(() => parseServerEnv({ ...VALID, NEXT_PUBLIC_ANALYTICS_ID: value })).toThrow(
        expect.objectContaining({ message: expect.not.stringContaining(value) as string }),
      );
    },
  );

  it.each([
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_RECAPTCHA_SITE_KEY",
    "NEXT_PUBLIC_SITE_NAME",
  ])("allows public-by-design names: %s", (name) => {
    expect(() => parseServerEnv({ ...VALID, [name]: "pk_live_abc" })).not.toThrow();
  });

  it("still reports schema problems alongside leaks", () => {
    expect(() => parseServerEnv({ NEXT_PUBLIC_AUTH_TOKEN: "x" })).toThrow(
      /SITE_URL[\s\S]*NEXT_PUBLIC_AUTH_TOKEN/,
    );
  });
});

describe(".env.example", () => {
  it("lists exactly the variables the schema reads", () => {
    const listed = readFileSync(".env.example", "utf8")
      .split("\n")
      .filter((line) => /^[A-Z][A-Z0-9_]*=/.test(line))
      .map((line) => line.slice(0, line.indexOf("=")))
      .sort();
    expect(listed).toEqual(Object.keys(serverEnvSchema.shape).sort());
  });

  it("has values the schema accepts, so copying it gives a working setup", () => {
    const values = Object.fromEntries(
      readFileSync(".env.example", "utf8")
        .split("\n")
        .filter((line) => /^[A-Z][A-Z0-9_]*=/.test(line))
        .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
    );
    expect(() => parseServerEnv(values)).not.toThrow();
  });
});
