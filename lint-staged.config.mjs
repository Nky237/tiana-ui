// Runs on staged files before every commit (.husky/pre-commit).
// Globs don't overlap, so no two tasks ever edit the same file at once.

/** @type {import("lint-staged").Configuration} */
const config = {
  "*.{js,mjs,cjs,ts,tsx,mts}": ["eslint --max-warnings=0 --fix", "prettier --write"],
  "*.{json,jsonc,md,yml,yaml,css,html}": "prettier --write",
};

export default config;
