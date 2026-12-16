import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Finds template placeholders such as [SITE NAME] or [CONTACT EMAIL] left in the site's copy.
 * next.config.ts runs it for production deploys: a production site can't go live saying
 * "[COMPANY NAME]". Development and preview builds allow them. See docs/adr/0014.
 */

/** Square brackets around capitals, e.g. [SITE NAME], [CUSTOMER ROLE, COMPANY]. */
export const PLACEHOLDER = /\[[A-Z][A-Z0-9 ,'’&/-]*[A-Z0-9]\]/g;

/** Where page copy and site facts live. */
export const PLACEHOLDER_PATHS = ["src/content", "src/config/site.ts"] as const;

export type PlaceholderFile = { path: string; text: string };

/** Each placeholder found, as "path: [PLACEHOLDER]", once per file. */
export function findPlaceholders(files: readonly PlaceholderFile[]): string[] {
  return files.flatMap(({ path, text }) =>
    [...new Set(text.match(PLACEHOLDER) ?? [])].map((placeholder) => `${path}: ${placeholder}`),
  );
}

function listFiles(path: string): string[] {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path, { recursive: true, encoding: "utf8" })
    .map((entry) => join(path, entry))
    .filter((entry) => /\.(ts|tsx|md|json)$/.test(entry));
}

/** Reads the copy from disk and throws a readable list if any placeholder is left. */
export function assertNoPlaceholders(root = process.cwd()): void {
  const files = PLACEHOLDER_PATHS.flatMap((path) => listFiles(join(root, path))).map((path) => ({
    path: path.slice(root.length + 1),
    text: readFileSync(path, "utf8"),
  }));
  const found = findPlaceholders(files);
  if (found.length > 0) {
    throw new Error(
      `Placeholders are still in the site's copy. Fill them in before a production deploy:\n${found
        .map((line) => `- ${line}`)
        .join("\n")}`,
    );
  }
}
