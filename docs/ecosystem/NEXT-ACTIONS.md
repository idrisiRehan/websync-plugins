# Next actions

Exact steps to continue. The top section needs the owner. The rest can proceed without input.

**Scope (owner, 2026-11-25):** this repository and its agent own the packages only. The
WebSync website has its own agent; the packages agent does not edit the site repository. What
the site needs from the packages is written in [../site/](../site/README.md), and the site
agent picks it up from there.

## Owner

1. **Publication.** The owner reported publishing all fifteen packages on 2026-11-25. A
   registry check at 2026-11-25 09:59 UTC did not confirm it: the fourteen new names returned
   404 and `websync-validators` was still at 1.0.0 only. Check again with:

   ```sh
   npm view <name> version --prefer-online
   ```

   Rechecked 2026-12-05: still not published (fourteen names 404, `websync-validators` at
   1.0.0); `npm run check` and `npm run check:pack` pass. Quickest route: `npm login`, then
   `node scripts/publish-first-time.mjs` (publishes every missing version in the order below,
   skips ones already on npm, stops at the first failure; `--dry-run` to preview).

   2026-12-05: the first six (through `schemaview`) are published. npm refused the plain
   names `llms-txt-kit` and `store-check` (too close to `llmstxt-kit` and `storecheck`), so
   both are now scoped as `@rehani10/...`; their command names are unchanged.
   If a name is still missing, publish it from its folder. The order matters because of the
   dependencies (`product-csv-lint` needs validators 1.1.0, `schemaview` needs `metacheck`,
   and so on). First publish of a new name is manual (RELEASING.md step 5).
   - `security-header-audit` 1.0.0: `cd packages/security-header-audit && npm publish --access public`
   - `sitemap-lint` 1.0.0: `cd packages/sitemap-lint && npm publish --access public`
   - `websync-validators` 1.1.0: `cd packages/validators && npm publish`
   - `product-csv-lint` 1.0.0: `cd packages/product-csv-lint && npm publish --access public`
   - `metacheck` 1.0.0: `cd packages/metacheck && npm publish --access public`
   - `schemaview` 1.0.0: `cd packages/schemaview && npm publish --access public`
   - `redirect-inspector` 1.0.0: `cd packages/redirect-inspector && npm publish --access public`
   - `robots-txt-lint` 1.0.0: `cd packages/robots-txt-lint && npm publish --access public`
   - `product-feed-lint` 1.0.0: `cd packages/product-feed-lint && npm publish --access public`
   - `product-feed-build` 1.0.0: `cd packages/product-feed-build && npm publish --access public`
   - `feed-page-check` 1.0.0: `cd packages/feed-page-check && npm publish --access public`
   - `ai-crawler-log` 1.0.0: `cd packages/ai-crawler-log && npm publish --access public`
   - `@rehani10/llms-txt-kit` 1.0.0: `cd packages/llms-txt-kit && npm publish --access public`
   - `@rehani10/store-check` 1.0.0: `cd packages/store-check && npm publish --access public`
   - `websync-mcp` 1.0.0 (last): `cd packages/websync-mcp && npm publish --access public`
2. **After publishing, on npmjs.com:** link each package to the trusted publisher
   (`release.yml`), so later releases go by tag (RELEASING.md).
3. **GitHub** (`idrisiRehan/websync-plugins`, pushed 2026-11-25): enable private vulnerability
   reporting and add repo topics. Archive `idrisiRehan/websync-validators` with a pointer here
   (R-8).
4. **Approve the external steps after publishing:** submit `websync-mcp` to the MCP server
   registry (registry.modelcontextprotocol.io) and work through the distribution checklist in
   CONTENT-STRATEGY.md.

Decided on 2026-11-25: SECURITY.md acknowledges reports within 7 days (contact@websync.in or
GitHub private vulnerability reporting); R-4 (`Server` without a version is not disclosure) is
in `security-header-audit` 1.0.0; commits are authored as `WebSync <contact@websync.in>`.

## Agent (no approval needed)

1. **Once the registry lists every package:** run RELEASING.md "After publishing" (install
   each in a scratch folder, run its README's first example), mark them `RELEASED` in
   ROADMAP.md, record it in WORKLOG.md, and add an entry to
   [../site/CHANGES.md](../site/CHANGES.md) saying the site can switch to npm. Compare each
   `dist.shasum` with the SHA-1s in [../site/SWITCH-TO-NPM.md](../site/SWITCH-TO-NPM.md) and
   say in that entry whether they match.
2. **Keep the site handoff current.** Every release, rule change or table recheck that changes
   what a site tool shows gets a [../site/CHANGES.md](../site/CHANGES.md) entry with a
   "Site action" line, and [../site/PACKAGES.md](../site/PACKAGES.md) is updated to match.
3. **Next builds** are ranked in CANDIDATE-PIPELINE.md: the cookie audit
   (`security-header-audit` 1.1) and `email-auth-lint`. If the site asks for a Store Check
   tool, `store-check` 1.1 replaces `node:zlib` with `DecompressionStream` so it runs in a
   browser (site OPPORTUNITIES.md section 3).
4. **When the site reports its seven new tools are live,** fill the "Web tool" cells in the
   root README, and add the links to each package README at its next release.
5. **Every quarter, recheck the sourced tables:** `schemaview` against Google's structured data
   docs and updates log (R-16), the AI crawler table and both feed tables (R-21). Next check:
   2027-02. Each recheck gets a site CHANGES.md entry, since the site shows these dates.
6. **Monthly:** record npm weekly downloads for each package in WORKLOG.md. Use them to decide
   further work on published packages.

## Stopping point (2026-11-25)

The repository is committed; the site handoff commit is not pushed yet. `npm run check` passes (1,970 tests across fifteen
packages). Fourteen packages are at 1.0.0 and `websync-validators` at 1.1.0. Publication is
reported by the owner but not yet visible on the registry. The site handoff is in
[../site/](../site/README.md).
