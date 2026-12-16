import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { assertNoPlaceholders, findPlaceholders } from "@/lib/placeholders";

describe("findPlaceholders", () => {
  it.each(["[SITE NAME]", "[CONTACT EMAIL]", "[CUSTOMER ROLE, COMPANY]", "[EFFECTIVE DATE]"])(
    "finds %s",
    (placeholder) => {
      expect(findPlaceholders([{ path: "a.ts", text: `title: "${placeholder}"` }])).toEqual([
        `a.ts: ${placeholder}`,
      ]);
    },
  );

  it.each(["[Roadmap]", "[a]", "array[0]", "[]", "see [1]"])("ignores %s", (text) => {
    expect(findPlaceholders([{ path: "a.ts", text }])).toEqual([]);
  });

  it("lists each placeholder once per file", () => {
    expect(findPlaceholders([{ path: "a.ts", text: "[COMPANY NAME] and [COMPANY NAME]" }])).toEqual(
      ["a.ts: [COMPANY NAME]"],
    );
  });
});

describe("assertNoPlaceholders", () => {
  function project(files: Record<string, string>): string {
    const root = mkdtempSync(join(tmpdir(), "tiana-placeholders-"));
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(root, path, ".."), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    return root;
  }

  it("fails listing every file and placeholder left", () => {
    const root = project({
      "src/content/home.ts": 'export const A = "[SITE NAME]";',
      "src/content/legal/terms.ts": 'export const B = "[COUNTRY]";',
      "src/config/site.ts": 'export const C = "Acme";',
    });
    expect(() => {
      assertNoPlaceholders(root);
    }).toThrow(
      /src\/content\/home\.ts: \[SITE NAME\][\s\S]*src\/content\/legal\/terms\.ts: \[COUNTRY\]/,
    );
  });

  it("passes when everything is filled in", () => {
    const root = project({
      "src/content/home.ts": 'export const A = "Acme";',
      "src/config/site.ts": 'export const C = "Acme";',
    });
    expect(() => {
      assertNoPlaceholders(root);
    }).not.toThrow();
  });

  it("finds the placeholders this template ships with, so a real deploy must fill them in", () => {
    expect(() => {
      assertNoPlaceholders();
    }).toThrow(/\[SITE NAME\]/);
  });
});
