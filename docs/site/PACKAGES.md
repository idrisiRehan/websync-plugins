# Package reference for the site

One section per package, covering only what the site needs: the site tools that use it, the
exports the site uses and the ones it doesn't yet, whether it runs in a browser, and the
sourced tables whose check dates the site shows. API detail lives in each package's README
(`packages/<dir>/README.md`); this page does not repeat it.

State on 2026-11-25, from the site's `growth` work (now merged into `ecommerce-tools-expansion`
in the site repository).

## Facts that hold for every package

- ESM only, TypeScript types included, no third-party runtime dependencies.
- **The library entry (`import ... from "<name>"`) runs in a browser**, with one exception:
  `store-check`, which imports `node:zlib`. Every other `node:` import is in a package's
  `cli.ts`, which is a separate `bin` file and never part of the library entry.
- Library code doesn't touch the network, except `redirect-inspector` and `store-check`
  (whose job is fetching). In a browser, `redirect-inspector` can't do its job either: it
  follows redirects with `redirect: "manual"`, which a browser answers with an opaque
  response, and cross-origin pages are blocked by CORS. Both are server-side packages.
- `package.json` `exports` has three conditions: `websync-source` (TypeScript source, used only
  inside websync-plugins), `types` and `default` (`dist/`). Bundlers that don't set
  `websync-source`, which includes the site's Next.js setup, get the compiled `dist/` files.
- Findings have the same shape across the linters: a `rule` (a stable `RuleId` string, safe to
  key site copy on), a `severity` (each package exports its own `Severity` type; mostly
  `"error" | "warning"`), a message, and a line number or JSON path where the input has one.
  The validators report per-check `CheckStatus` values instead. Rule IDs are public API:
  renaming or removing one is a major version.
- Engines: Node 22 or later for all packages except `websync-validators` (Node 18 or later).
  This matters only for the site's build and test scripts, not for browsers.

## Package by package

Dependencies between packages are shown as `uses: ...`. `Site uses` lists the exports
imported in the site repository on 2026-11-25.

### websync-validators 1.1.0 (`packages/validators`)

- **Site tools:** VAT Number Checker, IBAN Validator, IBAN Generator, ABN Validator, Routing
  Number Validator, GSTIN Validator, GTIN Converter, EAN Generator, ISBN/ASIN Validator, and
  the shared `components/ValidationChecks.tsx`.
- **Site uses:** `validateVatNumber`, `VAT_COUNTRIES`, `analyzeIban`, `IBAN_COUNTRIES`, the IBAN
  generator exports, `validateAbnOrAcn`, `validateRoutingNumber`, `validateGstin`,
  `validateGtin`, `gtinCheckDigit`, the GTIN conversion exports, `validateIsbn`, `CheckStatus`.
- **Not used yet:** `normalizeGstin`, `withGstinCheckDigit`, `GSTIN_STATE_CODES`,
  `isbn10To13`, `isbn13To10`, `isbn10CheckDigit`.
- **Browser:** yes. Offline check digits only; it never claims a number is registered.
- **1.1.0 vs 1.0.0:** 1.1.0 adds GTIN and ISBN. The site needs 1.1.0.

### security-header-audit 1.0.0

- **Site tool:** Security Header Checker. The site's PHP endpoint `apis/header-check` fetches
  the raw headers; the package grades them in the browser.
- **Site uses:** `analyzeHeaders`, `ratingFor`, types `HeaderAuditResult`, `HeaderRule`,
  `Rating`.
- **Not used yet:** `parseRawHeaders` (turns pasted `curl -I` output into headers: a "paste
  headers" mode needs no fetch at all), `normalizeHeaders`.
- **Browser:** yes.
- **Behaviour the site's copy should match:** a `Server` value without a version number is not
  disclosure (R-4); a CSP must restrict script sources to count; `frame-ancestors *` is not
  clickjacking protection.

### sitemap-lint 1.0.0

- **Site tool:** Sitemap Validator.
- **Site uses:** `lintSitemap`.
- **Not used yet:** `parseXml` (strict XML reader, no DTD processing), the limit constants
  `MAX_BYTES` (50 MB), `MAX_ENTRIES` (50,000), `MAX_LOC_LENGTH` (2,048), which the page can
  quote instead of hard-coding.
- **Browser:** yes. The library takes text; decompressing `.xml.gz` is the caller's job
  (`DecompressionStream` in a browser).

### product-csv-lint 1.0.0 (uses: websync-validators)

- **Site tools:** Product CSV Validator, WooCommerce CSV Validator (via
  `components/ProductCsvCheck.tsx`).
- **Site uses:** `lintProductCsv`, `detectPlatform`, `parseCsv`.
- **Not used yet:** `readProducts`, which reads a Shopify (current or legacy) or WooCommerce
  export into one platform-neutral product and variant model. See OPPORTUNITIES.md: the
  Shopify to WooCommerce CSV Converter has its own parser and mapping.
- **Browser:** yes.

### metacheck 1.0.0

- **Site tools:** none directly. Installed because `schemaview` and `product-feed-build` use it.
- **Not used yet:** `lintMetadata` (title, description, canonical, robots, Open Graph, X cards,
  headings, hreflang, metadata placed outside `<head>`), its length constants
  (`TITLE_MIN_LENGTH`, `DESCRIPTION_MAX_LENGTH` and the others), and the HTML tokenizer
  (`tokenizeHtml`, `decodeEntities`).
  The site's SEO Analyzer has its own scored checks; whether to adopt this package's rules is
  an open site decision (see OPPORTUNITIES.md).
- **Browser:** yes.

### schemaview 1.0.0 (uses: metacheck)

- **Site tool:** Structured Data Validator.
- **Site uses:** `validateStructuredData`, `RICH_RESULT_TYPES`.
- **Not used yet:** `readProducts` (reads Product, Offer, AggregateOffer and ProductGroup data
  from a page into plain values; it is what `feed-page-check` compares against).
- **Browser:** yes.
- **Sourced table:** Google rich result requirements in `src/rich-results.ts`, each type with
  its own `checked` date (2026-11-24, ProductGroup 2026-11-25). Rechecked every quarter (next:
  2027-02). Google retired the FAQ rich result on 7 May 2026; the package reflects that.

### llms-txt-kit 1.0.0

- **Site tools:** llms.txt Validator, llms.txt Generator.
- **Site uses:** `lintLlmsTxt`, `buildLlmsTxt`.
- **Browser:** yes.
- **Source:** the llmstxt.org proposal, checked 2026-11-24.

### redirect-inspector 1.0.0

- **Site tools:** none. Installed because `ai-crawler-log` uses its fetcher in its CLI.
- **What it does:** follows a redirect chain hop by hop and reports loops, HTTPS downgrades,
  long chains and bad final statuses; verifies a whole old-to-new redirect map.
- **Browser:** no, for the reasons above. A site tool needs a server-side fetch (see
  OPPORTUNITIES.md for what the PHP backend would have to return).

### robots-txt-lint 1.0.0

- **Site tool:** Robots.txt Tester.
- **Site uses:** `lintRobotsTxt`, `isAllowed`, `aiCrawlerReport`, `AiCrawlerAccess`.
- **Not used yet:** `AI_CRAWLERS` directly (the tester reads the list through
  `aiCrawlerReport`).
- **Browser:** yes.
- **Sourced table:** `AI_CRAWLERS`, 21 tokens from 10 operators, each with a `checked` date
  (all 2026-11-24). The tester's page computes "checked on" from these dates and its copy says
  "21 AI crawler tokens from 10 operators": both move when the table changes. Rechecked every
  quarter (next: 2027-02).

### product-feed-lint 1.0.0 (uses: product-csv-lint, sitemap-lint, websync-validators)

- **Site tool:** Product Feed Checker; also the Product Feed Builder's tests.
- **Site uses:** `lintProductFeed`, `GOOGLE_ATTRIBUTES`, `OPENAI_ATTRIBUTES`, and types.
- **Not used yet:** `readFeedItems`, `detectFormat`.
- **Browser:** yes.
- **Sourced tables:** Google Merchant Center product data specification and OpenAI's product
  feed spec, both `CHECKED = "2026-11-24"` (`src/google.ts`, `src/openai.ts`). Rechecked every
  quarter (next: 2027-02).

### product-feed-build 1.0.0 (uses: metacheck, product-csv-lint, product-feed-lint)

- **Site tool:** Product Feed Builder.
- **Site uses:** `buildProductFeed` and its types.
- **Browser:** yes. Every feed it writes is linted with `product-feed-lint` first.

### ai-crawler-log 1.0.0 (uses: robots-txt-lint, redirect-inspector)

- **Site tool:** AI Crawler Log Analyzer, running in a Web Worker.
- **Site uses:** `createLogAnalyzer`, `reportHighlights`, `DEFAULT_PRODUCT_PATTERNS`, types.
- **Not used directly:** `parseLogLine`, `LOG_FORMATS`, `IpRangeSet`, `verifyIp`,
  `parseRangeFile`, `CRAWLERS`, `SEARCH_CRAWLERS`, `RANGE_URLS`, `matchCrawler`.
- **Browser:** yes. Memory stays bounded on very large logs.
- **IP lists:** the package knows 15 operators' published IP list URLs (`RANGE_URLS`) but does
  not fetch them in the library. The site keeps a dated snapshot of those lists, refreshed by
  its own `scripts/refresh-ai-crawler-ranges.mjs`. When the package's `RANGE_URLS` or crawler
  table changes (see CHANGES.md), refresh the snapshot and the "lists as of" date.

### store-check 1.0.0 (uses: llms-txt-kit, metacheck, redirect-inspector, robots-txt-lint, schemaview, security-header-audit, sitemap-lint)

- **Site tools:** none. Not vendored.
- **What it does:** one report of what search engines and AI agents see on a store: redirects,
  robots.txt and AI crawler access, sitemap, llms.txt, homepage and one product page's
  metadata and Product structured data, security headers. At most 20 requests per run.
- **Browser:** no (`node:zlib`, cross-origin fetches). See OPPORTUNITIES.md for building the
  same report from the site's PHP fetch endpoint plus the browser-safe linters.

### feed-page-check 1.0.0 (uses: product-feed-lint, redirect-inspector, schemaview)

- **Site tools:** none. Not vendored.
- **What it does:** finds products whose feed price, sale price, currency or availability
  differs from the Product structured data on their own page, variant by variant, compared as
  exact decimals. These are the mismatches Google Merchant Center disapproves for.
- **Browser:** the library yes (`checkFeedAgainstPages` takes the feed text and the page HTML
  the caller already has). Only its CLI fetches pages.

### websync-mcp 1.0.0 (uses: the nine offline linters)

- **Site tools:** none, and none needed: it is a local MCP server for AI assistants (Claude
  Desktop, Cursor and others) run with `npx websync-mcp`.
- **Tools it exposes:** `validate_identifier`, `grade_security_headers`, `lint_sitemap`,
  `lint_product_csv`, `lint_page_metadata`, `validate_structured_data`, `lint_llms_txt`,
  `lint_robots_txt`, `lint_product_feed`. No network or filesystem access.
- **Relevance to the site:** content and a link, not code (see OPPORTUNITIES.md).
