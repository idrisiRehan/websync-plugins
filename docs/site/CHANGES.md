# Package changes for the site

Newest first. One entry per change that the site should know about: a release, a rule change
that alters a tool's output, a sourced table that was rechecked, a package the site could now
use. Each entry ends with **Site action**: what the site has to do, or "none".

The packages agent appends here; the site agent reads the newest entries at the start of each
session and records what it did in the site's own docs, not here.

## 2026-12-11: 1.0.1 releases prepared (not yet published)

- Six packages whose websync.in tools are now live get the tool page as their npm `homepage`
  and a README link to it: `robots-txt-lint` (Robots.txt Tester), `schemaview` (Structured Data
  Validator), `@rehani10/llms-txt-kit` (llms.txt Validator and Generator), `product-feed-lint`
  (Product Feed Checker), `product-feed-build` (Product Feed Builder), `ai-crawler-log` (AI
  Crawler Log Analyzer). The root README's "Web tool" column links them too. No code changes.
- `product-csv-lint` 1.0.1: the WooCommerce SKU case fix of 2026-12-07 (commit `34d8e13`),
  which the published 1.0.0 lacks. The site already runs it from its vendored tarball.
- The site switched to the registry versions on 2026-12-11, except `product-csv-lint`.

**Site action:** after the owner publishes, `npm install` the seven at `^1.0.1`, remove
`vendor/websync-packages/`, run the site's checks. No tool output changes.

## 2026-11-25: handoff; publication reported

- Fifteen packages are finished at the versions in [PACKAGES.md](PACKAGES.md). 1,970 tests
  pass.
- The owner reported publishing them on 2026-11-25. The registry, checked at 09:59 UTC, did
  not yet list the fourteen new names or `websync-validators` 1.1.0.
- The site's twelve vendored tarballs are byte-identical to `npm pack` at websync-plugins
  commit `cd00c32`, the release commit. Their SHA-1s are in SWITCH-TO-NPM.md step 2.
- Ownership: the packages agent no longer edits the site repository. This folder is how it
  reports to the site.

**Site action:** when SWITCH-TO-NPM.md step 1 passes, switch to the registry versions (steps
2 to 5). Then update the site's AGENTS.md and `docs/CURRENT-STATE.md`, which still describe
vendored tarballs. When the seven new tools are live, send their URLs to the packages agent
through the owner (OPPORTUNITIES.md section 5).

## 2026-11-25: rule changes already in the vendored tarballs

These went into the tarballs vendored on 2026-11-25, so the site already has them. Listed so
the tool copy can be checked against them.

- `security-header-audit`: a `Server` header without a version number no longer counts as
  version disclosure (R-4). A CSP only counts if it restricts script sources.
  `frame-ancestors *` is no longer treated as clickjacking protection.
- `schemaview`: ProductGroup (variants) rich-result checks; a `www.schema.org` `@context` is
  a warning.

**Site action:** none if the Security Header Checker and Structured Data Validator copy
already matches (it was updated with the tarballs). Check it once if unsure.
