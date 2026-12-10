# CLAUDE.md - websync-plugins

## What this is
- npm-workspaces monorepo (`private` root, ESM, TypeScript) of WebSync's open-source offline
  validators, linters and graders, one npm package per tool (16 under `packages/`).
- Consumed by the main site `../websync` (`websync.in` tools) as vendored tarballs, and by
  outside users once published to npm (GitHub `idrisiRehan/websync-plugins`).
- Library code is pure: no network, fs or env access outside a package's CLI entry (`cli.ts`).
- Read `CONTRIBUTING.md` and `docs/adr/` (0001-0008) before design changes; `docs/ecosystem/` holds
  roadmap, naming and release notes.

## Commands (run from repo root; Node >=22.18, `.nvmrc` pins the version)
- Install: `npm install` (CI uses `npm ci`).
- Typecheck (src, test, scripts of all packages): `npm run typecheck`
- Test all: `npm test` (runs every workspace, a few minutes on the Pi; 1975 tests as of 2026-12-10).
- Build all: `npm run build` (per package `tsc -p tsconfig.json` into its `dist/`).
- Text rules: `npm run check:text`. Pack dry run: `npm run check:pack`.
- Full gate before finishing: `npm run check` (check:text, typecheck, test, build).
- Lint: no ESLint/Prettier; typecheck + `check:text` are the lint.
- One package: `npm test -w metacheck` (scoped names: `-w @rehani10/store-check`), or `-w packages/metacheck`.
- One file (fast, no build): `cd packages/metacheck && node --test test/lint.test.ts`.
  Packages with internal deps (see list, marked *) need `node --conditions=websync-source --test test/lint.test.ts`.
- Tests run TypeScript directly via Node type stripping; no build step is needed for tests.

## Layout
Each package: `src/` (`index.ts` public API, `cli.ts` if it has a CLI), `test/*.test.ts`, `examples/`,
`README.md`, `CHANGELOG.md`, `package.json`, `tsconfig.json`.
- `validators` (npm `websync-validators`): VAT, IBAN, ABN/ACN, ABA, GSTIN, GTIN/EAN/UPC, ISBN check digits.
- `metacheck`: page SEO/OG/hreflang metadata lint; owns the shared HTML tokenizer (ADR 0005).
- `robots-txt-lint`: robots.txt lint (RFC 9309), URL tests, AI crawler access.
- `sitemap-lint`: XML sitemap and index lint (own XML reader, XXE-safe).
- `schemaview`*: JSON-LD / schema.org rich-result validation (uses metacheck).
- `security-header-audit`: HTTP security header grading.
- `redirect-inspector`: redirect chain checks (shared fetcher, ADR 0008).
- `llms-txt-kit` (`@rehani10/llms-txt-kit`): llms.txt lint and generate.
- `product-csv-lint`*: Shopify/WooCommerce CSV checks (uses websync-validators).
- `product-feed-lint`*: Google Merchant / OpenAI feed lint (csv-lint, sitemap-lint, validators).
- `product-feed-build`*: builds feeds from exports, checked by the linters.
- `feed-page-check`*: feed price/availability vs product page (feed-lint, redirect-inspector, schemaview).
- `ai-crawler-log`*: AI crawler analysis of access logs (redirect-inspector, robots-txt-lint).
- `store-check` (`@rehani10/store-check`)*: one-command storefront check across the linters.
- `websync-mcp`*: local stdio MCP server wrapping the linters (no SDK runtime, ADR 0004).
- Sibling deps resolve through workspace symlinks; `package.json` exports use a `websync-source`
  condition pointing at `src/index.ts`, so tests and typecheck see source, not `dist`.

## How changes reach websync
- Not automatic. There is no `file:` link to this repo; the site installs tarballs in
  `../websync/vendor/websync-packages/*.tgz` (`file:` deps, until packages are on npm).
- To ship a change: bump `version` + `CHANGELOG.md` if the version changes, `npm run check`, then
  `npm pack -w <pkg>` (or `npm pack` in the package dir), copy the `.tgz` over the old one in
  websync `vendor/websync-packages/` (same name for the same version), run
  `npm install ./vendor/websync-packages/<file>.tgz` there, commit tarball + lockfile (owner-run).
- `validators` is vendored as `websync-validators-1.1.0.tgz`. The separate repo `../websync-validators`
  is an archived 1.0.0 copy; change validators here.
- Never edit `../websync` from a task in this repo unless asked. npm publish is owner-only
  (tag `name@version`, `release.yml`; see `docs/ecosystem/RELEASING.md`). Never publish.

## Conventions
- TS: `tsconfig.base.json` is `strict`, `noUnusedLocals/Parameters`, `noFallthroughCasesInSwitch`,
  `verbatimModuleSyntax`, `erasableSyntaxOnly` (no enums, namespaces or parameter properties),
  `module/moduleResolution: NodeNext`, target ES2022, `types: [node]`.
- Imports use explicit `.ts` extensions (`./lint.ts`); `rewriteRelativeImportExtensions` fixes them in dist.
- Use `import type` / `export type` for types. Public API is only what `src/index.ts` exports.
- Tests: `node:test` + `node:assert`, files `test/<topic>.test.ts`. Every change needs tests incl.
  malformed input; a bug fix starts with a failing test. Use published spec examples where they exist.
- Cite the spec/registry for every rule in a comment next to the code. Plain English; no em dashes
  anywhere and no relative links in package READMEs (`check:text` enforces).
- No third-party runtime dependencies (an ADR must justify one). Internal deps use `^1.0.0` ranges.
- Commit style: `type(scope): summary`. Add a line under `[Unreleased]` in the package CHANGELOG.
- Line endings: LF (`.gitattributes` `* text=auto eol=lf`, `.editorconfig`), 2-space indent, final newline.

## Do not touch
- `dist/`, `node_modules/`, `*.tgz` (gitignored build output); never commit them.
- `package-lock.json`: change only through npm (CI runs `npm ci` and `npm audit --audit-level=high`).
- `init_prompt.md` is a local, ignored brief.
- Exported function names, result shapes and check ids are public API consumed by the site: do not
  rename or reshape without a version bump and a CHANGELOG entry.
- Do not add network or fs access to library code, or new dependencies, without an ADR.
