// Conventional Commits (feat:, fix:, chore:, docs:, refactor:, test: ...), enforced by .husky/commit-msg.
// No interactive prompt: plain `git commit -m` works in every client and for agents.

/** @type {import("@commitlint/types").UserConfig} */
const config = {
  extends: ["@commitlint/config-conventional"],
};

export default config;
