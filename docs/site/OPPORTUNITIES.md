# What the packages make possible on the site

Suggestions from the packages side, for the site agent and the owner to accept or drop. Each
one is tied to a package that already works. The site's own rules still apply: guides, tools
and research only, no services or sales copy (the site's AGENTS.md), every claim sourced.

Ordered roughly by value for the site's goal (search and AI-citation traffic, ecommerce
first) against effort.

## 1. Site code that duplicates a package

The site's rule is "when a package does the job, import it". Two places don't yet.

### Shopify to WooCommerce CSV Converter

`features/shopify-woocommerce-csv-converter/lib/convert.ts` parses with the site's own
`lib/csv.ts` (now used only by this converter) and maps columns itself. `product-csv-lint`
already has both halves of the input side: `parseCsv` (RFC 4180, tabs, BOM, line numbers) and
`readProducts`, which reads Shopify current, Shopify legacy and WooCommerce exports into one
product and variant model, checked against both platforms' own sample exports. Moving the
converter onto `readProducts` removes `lib/csv.ts`, and the converter reads every export format
the validator accepts, including Shopify's legacy one. The writing side (WooCommerce or Shopify CSV
out) stays on the site, unless the owner wants it as a package.

### SEO Analyzer and `metacheck`

Already an open decision in the site's `docs/CURRENT-STATE.md`. What each side has:

| | Site's SEO Analyzer | `metacheck` |
|---|---|---|
| Output | A score and grouped checks | Unscored findings, each with a rule ID, line number and fix |
| Coverage | The site's own checks | Title, description, canonical, robots, Open Graph, X cards, headings, hreflang, and metadata a browser moved out of `<head>` |
| Sources | Varies | Each rule cites Google or the spec it comes from |

A middle path keeps the site's score and presentation but takes the checks from
`lintMetadata`, so the rules exist in one place. The length constants (`TITLE_MAX_LENGTH`
and the others) are exported for the copy.

## 2. Small additions to existing tools

- **Security Header Checker: paste mode.** `parseRawHeaders` turns pasted `curl -I` output or
  DevTools headers into input for `analyzeHeaders`. That grades a staging or intranet site
  the PHP endpoint can't reach, and makes no request at all.
- **Sitemap Validator:** quote `MAX_ENTRIES`, `MAX_BYTES` and `MAX_LOC_LENGTH` from the package
  instead of hard-coded numbers.
- **"Use this in your own code"** on every tool page backed by a package: one line, the
  `npm install` command and the npm link. The five validator pages already do this. Add it
  only once the package is on npm (SWITCH-TO-NPM.md step 1).

## 3. New tools

### Feed vs Page Checker (`feed-page-check`, browser-safe library)

Finds products whose feed price, sale price, currency or availability differs from the
Product structured data on their own page: the mismatch Google Merchant Center disapproves
for (its help pages are quoted in the package README). It sits naturally between the Product
Feed Checker and the Structured Data Validator.

- The library is offline: `checkFeedAgainstPages(feedText, pages, options)` takes the feed text
  and `pages` as `{ url, html }` objects, the URL being the item's link from the feed. The pages can come from the existing `apis/seo-fetch` endpoint (already
  rate limited and SSRF-guarded), or be pasted for a single product.
- The site must cap the number of pages fetched per run (the package CLI uses a request
  budget for the same reason); the first N items of a feed is enough to find a systematic
  problem.
- Worked example material exists: the packages agent found a real mismatch on a well-known
  store (JSON-LD price 73 where the page showed 73.50) while testing. Re-verify any example
  before quoting it; stores change.

### Redirect Checker (`redirect-inspector`, needs a server-side fetch)

`inspectRedirects(url, { fetch })` accepts any `fetch` implementation. The site's PHP
backend can't run the package, but it can be the transport:

1. A new endpoint that makes **one** request through `safeFetch()` without following redirects
   and returns the status, the response headers (including `Location`) and no body.
2. In the browser, a small `fetch`-shaped function that calls that endpoint and returns
   `new Response(null, { status, headers })`.
3. Pass it as the `fetch` option. The package follows the chain hop by hop, so each hop goes
   back through PHP and is vetted by `safeFetch()` again.

The same endpoint and shim power the redirect map check (`--map` in the CLI: verify a whole
old-to-new list after a migration), which is a common search query around site moves.

### Store Check (`store-check`, needs one package change first)

A one-page report of what search engines and AI agents see on a store (redirects, robots.txt
and AI crawler access, sitemap, llms.txt, homepage and product page metadata, Product
structured data, security headers). It would tie most of the site's SEO tools together and
link into each of them.

`checkStore(url, { fetch })` also takes a `fetch`, so the shim above would serve it, but the
package imports `node:zlib` to read `.xml.gz` sitemaps, which keeps it out of a browser bundle.
Switching that to `DecompressionStream` (available in Node and every current browser) is a
small change on the packages side. **Ask the packages agent (through the owner) if the site
wants this tool**; don't rebuild the report from the individual linters on the site, or the
orchestration ends up in two places.

## 4. Content tied to packages

Content explains software that already works. Verify every claim against the package's
README and tests before publishing; no invented numbers.

| Content | Package | Notes |
|---|---|---|
| Guide: testing security headers in CI | `security-header-audit` | `--min-score` in a CI step, asserting headers in `node:test` or Playwright, HSTS rolled out in stages (websync.in's own `max-age=300` first stage is a true worked example) |
| Guide: validating VAT numbers offline before calling VIES | `websync-validators` | What a check digit catches and what only the register can confirm |
| Guide: feed and landing page mismatches in Merchant Center | `feed-page-check` | Pairs with the Feed vs Page Checker; quote Google's help pages as the package does |
| Guide: checking your store from an AI assistant | `websync-mcp` | `npx websync-mcp` in Claude Desktop or Cursor, the nine tools, all offline |
| Guide: verifying a redirect map after a migration | `redirect-inspector` | Pairs with the Redirect Checker |
| Sitemap errors guide: "check it in your build" section | `sitemap-lint` | Extend the existing guide rather than write a new one |
| An open-source page listing the packages | all | Neutral, developer-facing: what each package does, npm and GitHub links, the matching tool. Fits a knowledge-base site; no sales copy |

Cross-posts (Dev.to, Hashnode) carry a canonical link to the websync.in guide. The channel
list and its rules are in `../ecosystem/CONTENT-STRATEGY.md` section 3.

## 5. Links back from the packages

Each package README links to its websync.in tool, and the root README of websync-plugins has a
"Web tool" column. Seven of those cells say "n/a" because the tools exist only on the
undeployed site branch: Robots.txt Tester, Structured Data Validator, llms.txt Validator,
llms.txt Generator, Product Feed Checker, Product Feed Builder, AI Crawler Log Analyzer.
**When those pages are live, tell the packages agent (through the owner) and give their
final URLs.** The packages side then adds the links (root README at once; package READMEs at
each package's next release, since a README change means a new npm version).
