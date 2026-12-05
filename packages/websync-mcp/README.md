# websync-mcp

A local [Model Context Protocol](https://modelcontextprotocol.io) server that gives AI
assistants (Claude Code, Claude Desktop, Cursor and any other MCP client) nine offline checks
from WebSync:

| Tool | What it does |
|---|---|
| `validate_identifier` | Check digits and format for EU/UK VAT numbers, IBANs (89 countries), Australian ABN/ACN, US routing numbers, Indian GSTINs, GTIN/EAN/UPC barcodes and ISBNs. Reports each check that passed or failed. |
| `grade_security_headers` | Grades HTTP response headers (HSTS, CSP, clickjacking, nosniff, Referrer-Policy, Permissions-Policy), with a 0-100 score and a spec-based reason for each check. |
| `lint_sitemap` | Lints an XML sitemap or sitemap index against the sitemaps.org protocol, with line numbers. |
| `lint_product_csv` | Lints a Shopify or WooCommerce product CSV before import, with spreadsheet row numbers. |
| `lint_page_metadata` | Lints a page's HTML for search and sharing metadata: title, description, canonical, robots, Open Graph, X cards, headings, hreflang. Returns the extracted metadata too. |
| `validate_structured_data` | Validates JSON-LD against the properties Google documents for rich results (Product, Article, Breadcrumb, Event, Recipe and more), with line numbers. |
| `lint_llms_txt` | Lints an `llms.txt` file against the llmstxt.org proposal. |
| `lint_robots_txt` | Lints a robots.txt file against RFC 9309 and Google's rules, reports which AI crawlers may crawl the site, and tests a URL against the rules. |
| `lint_product_feed` | Lints a product feed for Google Merchant Center (TSV, RSS, Atom) or OpenAI's product feed spec for ChatGPT shopping (JSONL, CSV, TSV), with row or line numbers, item ids and attributes. |

**No network access.** Every tool works only on the text the assistant passes in. The server
never fetches URLs, reads or writes files, or opens sockets. To check a live site, the
assistant fetches the headers, page, sitemap or file with its own tools and passes the text. That
leaves no SSRF surface and no way to make the server reach your internal network.

Each tool is a thin adapter over a published package:
[`websync-validators`](https://www.npmjs.com/package/websync-validators), [`security-header-audit`](https://www.npmjs.com/package/security-header-audit),
[`sitemap-lint`](https://www.npmjs.com/package/sitemap-lint), [`product-csv-lint`](https://www.npmjs.com/package/product-csv-lint),
[`metacheck`](https://www.npmjs.com/package/metacheck), [`schemaview`](https://www.npmjs.com/package/schemaview),
[`@rehani10/llms-txt-kit`](https://www.npmjs.com/package/@rehani10/llms-txt-kit), [`robots-txt-lint`](https://www.npmjs.com/package/robots-txt-lint) and
[`product-feed-lint`](https://www.npmjs.com/package/product-feed-lint). The server
itself has no other dependencies.

## Set up

Requires Node 22 or later.

**Claude Code**

```sh
claude mcp add websync -- npx -y websync-mcp
```

**Claude Desktop, Cursor and other clients** that use an `mcpServers` config file:

```json
{
  "mcpServers": {
    "websync": {
      "command": "npx",
      "args": ["-y", "websync-mcp"]
    }
  }
}
```

Then ask in plain language, for example:

- "Is DE136695976 a valid VAT number?"
- "Fetch the headers for https://example.com and grade them."
- "Check public/sitemap.xml against the sitemap protocol."
- "Lint products_export.csv before I import it into Shopify."
- "Fetch https://example.com/pricing and check its metadata and structured data."
- "Is our llms.txt well formed?"

## Tool reference

Every tool returns its result twice: as `structuredContent` (an object) and as the same JSON in
a text block, for clients that only read text. Bad arguments, such as an unknown identifier
type or a CSV whose platform can't be detected, come back as a tool result with `isError: true`
and a message the assistant can act on. All tools are marked read-only, idempotent and
closed-world.

| Tool | Arguments | Result |
|---|---|---|
| `validate_identifier` | `type`: one of `vat`, `iban`, `abn` (ABN or ACN), `routing`, `gstin`, `gtin`, `isbn`. `value`: up to 256 characters | The validator's result: `valid`, normalized value, and `checks` with `pass`/`fail`/`skipped` for each |
| `grade_security_headers` | `headers`: raw `Name: value` lines or `curl -sI` output, up to 64 KB | `score`, `rating`, `rules` |
| `lint_sitemap` | `xml`: up to 50 MB | `valid`, `kind`, `entryCount`, `locCount`, `findings` |
| `lint_product_csv` | `csv`: up to 50 MB. `platform` (optional): `shopify` or `woocommerce` | `valid`, `platform`, counts, `findings` |
| `lint_page_metadata` | `html`: up to 10 MB. `url` (optional): the page's absolute URL | `valid`, counts, `findings`, `metadata` |
| `validate_structured_data` | `input`: HTML or JSON-LD, up to 10 MB. `url` (optional) | `valid`, `format`, counts, `findings`, `entities` (first 200), `entityCount` |
| `lint_llms_txt` | `text`: up to 10 MB. `url` (optional): where the file is served | `valid`, counts, `findings`, `outline` (title, summary, sections with link counts) |
| `lint_robots_txt` | `text`: up to 1 MB. `url` (optional): where the file is served. `test_url` (optional): a URL or path to test. `user_agent` (optional, with `test_url`): a product token, default `*` | `valid`, counts, `findings`, `groupCount`, `sitemaps`, `aiCrawlers` (token, operator, purpose, access), and `access` (allowed, the deciding rule) when `test_url` is given |
| `lint_product_feed` | `feed`: up to 50 MB. `target` (optional): `google` (default) or `openai`. `format` (optional): `tsv`, `csv`, `xml` or `jsonl` | `valid`, `target`, `format`, `itemCount`, counts, `findings` |

Finding lists are capped at 200 entries, so a large file doesn't flood the assistant's context.
`findingsOmitted` says how many were left out, and the error and warning counts always cover
the whole file. `lint_sitemap` returns `locCount` instead of every URL, and `lint_llms_txt`
returns an outline instead of every link. The optional `url` arguments are only used to
resolve relative URLs; they are never fetched.

## Protocol

- Transport: stdio (newline-delimited JSON-RPC 2.0). Protocol messages go to stdout only.
- Protocol versions: `2025-11-25`, `2025-06-18`, `2025-03-26` and `2024-11-05`. The server
  echoes a supported version the client asks for, and otherwise offers the newest.
- Capabilities: `tools` only (no resources, prompts or sampling).
- The test suite drives the server with the official MCP TypeScript SDK client.

## Limitations

- What a pass means is set by each underlying package. See their READMEs. A valid identifier is
  well formed, not necessarily issued. A good header score isn't a security certification.
- Messages larger than 128 MB are refused.

## License

MIT © Rehan Idrisi, [WebSync](https://websync.in)
