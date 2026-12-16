// @ts-check
// ESLint flat config. Why each block exists: docs/adr/0006-linting-and-formatting.md
// Warnings are blocking: every script and hook runs ESLint with --max-warnings=0.

import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";

/** Forbidden everywhere in src/. Layer rules below extend this list. */
const BASE_IMPORT_RULES = [
  {
    group: ["../*"],
    message: "Use the @/ alias instead of parent-relative imports.",
  },
  {
    regex: "^@/components/(ui|blocks|layout|sections)$",
    message:
      "Import the component file directly (e.g. @/components/ui/button). Barrel files defeat tree-shaking.",
  },
];

/** Forbids importing a module (or anything inside it) from a layer. */
function forbid(modulePath, reason) {
  return { regex: `^${modulePath}(/|$)`, message: reason };
}

const NO_APP = forbid("@/app", "Lower layers never import from routes.");
const NO_COMPONENTS = forbid("@/components", "Only UI layers import components.");
const NO_FEATURES = forbid("@/features", "Only routes and features import features.");
const NO_SERVICES = forbid(
  "@/services",
  "UI components never call services; pass data in as props.",
);
const NO_CONTENT = forbid("@/content", "Only routes and components read page copy.");
const NO_HTTP = forbid("@/lib/http", "Only services call the HTTP client.");

/**
 * Enforces "dependencies only point downward" (docs/ARCHITECTURE.md):
 * app → features → services → lib/http. config/ and content/ sit at the bottom.
 */
function layer(name, files, rules) {
  return {
    name: `tiana/layers/${name}`,
    files,
    rules: {
      "no-restricted-imports": ["error", { patterns: [...BASE_IMPORT_RULES, ...rules] }],
    },
  };
}

/** Files Next.js requires to have a default export. */
const NEXT_DEFAULT_EXPORT_FILES = [
  "src/app/**/{page,layout,template,default,loading,error,global-error,not-found,forbidden,unauthorized}.tsx",
  "src/app/**/{opengraph-image,twitter-image,icon,apple-icon}.tsx",
  "src/app/**/{sitemap,robots,manifest}.ts",
];

export default defineConfig([
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),

  // Baselines: ESLint core, Next.js (React, hooks + React Compiler rules, Core Web Vitals),
  // and the strictest type-aware TypeScript presets.
  js.configs.recommended,
  ...nextVitals,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    name: "tiana/typescript-project",
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },

  // Accessibility: Next enables only 6 jsx-a11y rules; we enforce the full strict set.
  {
    name: "tiana/accessibility",
    files: ["**/*.tsx"],
    rules: jsxA11y.flatConfigs.strict.rules,
  },

  // Security, using built-in rules only (no plugin needed; see docs/adr/0006).
  // typescript-eslint strict already adds no-implied-eval (string code in setTimeout etc.).
  {
    name: "tiana/security",
    rules: {
      // Remote or user text is rendered as text, never as HTML.
      "react/no-danger": "error",
      // Never run strings as code.
      "no-eval": "error",
      "no-new-func": "error",
      "no-script-url": "error",
    },
  },

  // Code style the brief requires (docs/adr/0006).
  {
    name: "tiana/conventions",
    rules: {
      // Catch deprecated APIs as soon as a dependency deprecates them.
      "@typescript-eslint/no-deprecated": "error",
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/no-restricted-types": [
        "error",
        {
          types: {
            "React.FC": "Type props with `type ...Props` and use a function declaration.",
            FC: "Type props with `type ...Props` and use a function declaration.",
          },
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "TSEnumDeclaration",
          message: "Use a union type or an `as const` object instead of enum.",
        },
      ],
      "react/function-component-definition": [
        "error",
        { namedComponents: "function-declaration", unnamedComponents: "arrow-function" },
      ],
      "no-nested-ternary": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "import/order": [
        "error",
        {
          groups: ["builtin", "external", "internal", ["parent", "sibling", "index"], "type"],
          pathGroups: [{ pattern: "@/**", group: "internal" }],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
    },
  },

  // Configuration is read in one place only (src/config, Phase 2).
  {
    name: "tiana/no-direct-env",
    files: ["**/*.{ts,tsx,mts}"],
    ignores: ["src/config/**", "next.config.ts", "playwright.config.ts"],
    rules: {
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          message: "Read configuration from @/config, never from process.env directly.",
        },
      ],
    },
  },

  // Playwright fixtures: their callback is named `use` (not a React hook), and a fixture that
  // needs no other fixtures must still destructure an empty object.
  {
    name: "tiana/playwright-fixtures",
    files: ["tests/e2e/**/*.ts"],
    rules: { "react-hooks/rules-of-hooks": "off", "no-empty-pattern": "off" },
  },

  // Named exports only, except where Next.js requires a default export.
  {
    name: "tiana/named-exports",
    files: ["src/**/*.{ts,tsx}"],
    ignores: NEXT_DEFAULT_EXPORT_FILES,
    rules: { "import/no-default-export": "error" },
  },

  // Layer boundaries. Later entries override earlier ones for matching files.
  layer("all", ["src/**/*.{ts,tsx}"], []),
  layer("app", ["src/app/**/*.{ts,tsx}"], [NO_HTTP]),
  layer("layout", ["src/layout/**/*.{ts,tsx}"], [NO_APP, NO_FEATURES, NO_SERVICES, NO_HTTP]),
  layer("features", ["src/features/**/*.{ts,tsx}"], [NO_APP, NO_HTTP]),
  layer(
    "components",
    ["src/components/**/*.{ts,tsx}"],
    [NO_APP, NO_FEATURES, NO_SERVICES, NO_HTTP],
  ),
  layer(
    "services",
    ["src/services/**/*.{ts,tsx}"],
    [NO_APP, NO_COMPONENTS, NO_FEATURES, NO_CONTENT],
  ),
  layer(
    "lib",
    ["src/lib/**/*.{ts,tsx}"],
    [NO_APP, NO_COMPONENTS, NO_FEATURES, NO_SERVICES, NO_CONTENT],
  ),
  layer(
    "config-content-validations",
    ["src/{config,content,validations}/**/*.{ts,tsx}"],
    [NO_APP, NO_COMPONENTS, NO_FEATURES, NO_SERVICES, NO_HTTP],
  ),

  // Plain JS files (tool configs) are outside the TypeScript project.
  {
    name: "tiana/javascript-files",
    files: ["**/*.{js,mjs,cjs}"],
    extends: [tseslint.configs.disableTypeChecked],
  },
]);
