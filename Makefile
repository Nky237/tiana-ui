# Short names for the pnpm scripts in package.json. Run `make` to list them.
# package.json stays the source of truth; each target only calls a script.

.DEFAULT_GOAL := help
.PHONY: help setup dev build start check lint fix format typecheck test test-watch spell e2e lighthouse clean

help: ## List the commands
	@grep -E '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  make %-11s %s\n", $$1, $$2}'

setup: ## First run: install packages, the test browser, and create .env.local if missing
	pnpm install
	pnpm exec playwright install chromium
	@test -f .env.local || (cp .env.example .env.local && echo "Created .env.local from .env.example")

dev: ## Start the development server (http://localhost:3001)
	pnpm dev

build: ## Production build
	pnpm build

start: ## Serve the production build (run make build first)
	pnpm start

check: ## Everything CI runs: format, spell, lint, types, tests, build
	pnpm check

lint: ## ESLint (any warning fails)
	pnpm lint

fix: ## Auto-fix lint problems and format every file
	pnpm lint:fix
	pnpm format

format: ## Format every file with Prettier
	pnpm format

typecheck: ## Generate route types, then check types
	pnpm typecheck

test: ## Unit tests (Vitest)
	pnpm test

test-watch: ## Unit tests, re-run on every save
	pnpm test:watch

spell: ## Spell-check the site copy
	pnpm spell

e2e: ## Build, then run the browser tests (Playwright + axe)
	pnpm test:e2e

lighthouse: ## Lighthouse budgets (run make e2e first)
	pnpm lighthouse

clean: ## Delete build output and test reports
	rm -rf .next playwright-report test-results .lighthouseci
