import path from "node:path";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

type GuardCase = {
  readonly name: string;
  readonly filePath: string;
  readonly code: string;
  readonly ruleId: string;
};

const COMPONENT = "src/components/ui/example.tsx";

const mustFail: readonly GuardCase[] = [
  {
    name: "image without alt text (accessibility)",
    filePath: COMPONENT,
    code: `export function Example() { return <img src="/a.png" />; }`,
    ruleId: "jsx-a11y/alt-text",
  },
  {
    name: "click handler without keyboard support (accessibility, strict set)",
    filePath: COMPONENT,
    code: `export function Example({ onOpen }: { onOpen: () => void }) { return <div onClick={onOpen}>Open</div>; }`,
    ruleId: "jsx-a11y/click-events-have-key-events",
  },
  {
    name: "rendering raw HTML (security)",
    filePath: COMPONENT,
    code: `export function Example({ html }: { html: string }) { return <div dangerouslySetInnerHTML={{ __html: html }} />; }`,
    ruleId: "react/no-danger",
  },
  {
    name: "running a string as code (security)",
    filePath: "src/lib/example.ts",
    code: `export const run = (code: string) => eval(code);`,
    ruleId: "no-eval",
  },
  {
    name: "reading process.env outside src/config",
    filePath: "src/lib/example.ts",
    code: `export const apiUrl = process.env.API_URL;`,
    ruleId: "no-restricted-properties",
  },
  {
    name: "TypeScript enum",
    filePath: "src/lib/example.ts",
    code: `export enum Status { Open, Closed }`,
    ruleId: "no-restricted-syntax",
  },
  {
    name: "React.FC",
    filePath: COMPONENT,
    code: `import type React from "react"; export const Example: React.FC = () => null;`,
    ruleId: "@typescript-eslint/no-restricted-types",
  },
  {
    name: "component written as an arrow function",
    filePath: COMPONENT,
    code: `export const Example = () => <p>Hi</p>;`,
    ruleId: "react/function-component-definition",
  },
  {
    name: "default export outside Next.js special files",
    filePath: COMPONENT,
    code: `export default function Example() { return null; }`,
    ruleId: "import/no-default-export",
  },
  {
    name: "nested ternary",
    filePath: "src/lib/example.ts",
    code: `export const label = (n: number) => (n > 1 ? "many" : n === 1 ? "one" : "none");`,
    ruleId: "no-nested-ternary",
  },
  {
    name: "console.log",
    filePath: "src/lib/example.ts",
    code: `console.log("debug");`,
    ruleId: "no-console",
  },
  {
    name: "component importing a service (layer boundary)",
    filePath: COMPONENT,
    code: `import { contactService } from "@/services/contact-service"; export const s = contactService;`,
    ruleId: "no-restricted-imports",
  },
  {
    name: "route importing the HTTP client (layer boundary)",
    filePath: "src/app/page-helper.ts",
    code: `import { http } from "@/lib/http/client"; export const h = http;`,
    ruleId: "no-restricted-imports",
  },
  {
    name: "lib importing a component (layer boundary)",
    filePath: "src/lib/example.ts",
    code: `import { Button } from "@/components/ui/button"; export const b = Button;`,
    ruleId: "no-restricted-imports",
  },
  {
    name: "barrel import of a component folder",
    filePath: "src/app/page-helper.ts",
    code: `import { Button } from "@/components/ui"; export const b = Button;`,
    ruleId: "no-restricted-imports",
  },
  {
    name: "parent-relative import",
    filePath: "src/features/contact/contact-form.tsx",
    code: `import { x } from "../shared"; export const y = x;`,
    ruleId: "no-restricted-imports",
  },
];

const mustPass: readonly GuardCase[] = [
  {
    name: "page.tsx may default-export (Next.js requires it)",
    filePath: "src/app/about/page.tsx",
    code: `export default function AboutPage() { return null; }`,
    ruleId: "import/no-default-export",
  },
  {
    name: "src/config may read process.env (the one allowed place)",
    filePath: "src/config/env.ts",
    code: `export const apiUrl = process.env.API_URL;`,
    ruleId: "no-restricted-properties",
  },
  {
    name: "a route may call a service",
    filePath: "src/app/contact/page.tsx",
    code: `import { contactService } from "@/services/contact-service"; export const s = contactService;`,
    ruleId: "no-restricted-imports",
  },
  {
    name: "a service may call the HTTP client",
    filePath: "src/services/contact-service.ts",
    code: `import { http } from "@/lib/http/client"; export const h = http;`,
    ruleId: "no-restricted-imports",
  },
];

const RULES_UNDER_TEST = new Set([...mustFail, ...mustPass].map((c) => c.ruleId));

const eslint = new ESLint({
  cwd: path.resolve(import.meta.dirname, "../.."),
  // Snippets aren't files on disk, so they can't join the TypeScript program.
  overrideConfig: { languageOptions: { parserOptions: { projectService: false, project: null } } },
  ruleFilter: ({ ruleId }) => RULES_UNDER_TEST.has(ruleId),
});

async function ruleIdsReported({ code, filePath }: GuardCase): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return result?.messages.map((message) => message.ruleId ?? "parse-error") ?? [];
}

describe("ESLint guards", () => {
  it.each(mustFail)("blocks: $name", async (guardCase) => {
    expect(await ruleIdsReported(guardCase)).toContain(guardCase.ruleId);
  });

  it.each(mustPass)("allows: $name", async (guardCase) => {
    const reported = await ruleIdsReported(guardCase);
    expect(reported).not.toContain(guardCase.ruleId);
    expect(reported).not.toContain("parse-error");
  });
});
