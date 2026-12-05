# Switching the site from vendored tarballs to npm

The site installs twelve packages as `file:vendor/websync-packages/<name>-<version>.tgz`
dependencies. This page is the procedure for replacing them with the registry versions, and
for taking package updates afterwards. Commands run in the site repository unless they say
otherwise.

## 1. Confirm every package is on the registry

Switch all twelve together, and only when all twelve are published. The packages depend on
each other with ordinary semver ranges (`schemaview` needs `metacheck ^1.0.0`, and so on).
While any of them is missing from the registry, npm can only resolve those ranges through the
top-level `file:` entries, so a partial switch tends to fail at `npm install`.

```sh
for n in websync-validators security-header-audit sitemap-lint product-csv-lint metacheck \
  schemaview @rehani10/llms-txt-kit redirect-inspector robots-txt-lint product-feed-lint \
  product-feed-build ai-crawler-log; do
  printf '%s ' "$n"; npm view "$n" version --prefer-online 2>/dev/null || echo MISSING
done
```

Expected: `1.1.0` for `websync-validators` and `1.0.0` for the other eleven. Any `MISSING`, or
`1.0.0` for `websync-validators`, means stop here: publication is not finished (see the
owner section of `docs/ecosystem/NEXT-ACTIONS.md` in websync-plugins).

## 2. Confirm the published code is the code the site already runs

npm records the SHA-1 of each published tarball as `dist.shasum`. These are the SHA-1s of the
site's vendored tarballs, which are byte-identical to `npm pack` of websync-plugins at commit
`cd00c32`:

| Tarball | SHA-1 |
|---|---|
| `ai-crawler-log-1.0.0.tgz` | `b669c3cfe5f6d0647d0eca29a0eada36f6355a3c` |
| `llms-txt-kit-1.0.0.tgz` | `7448c516e8234582e79bc027aa840c45d28c95da` |
| `metacheck-1.0.0.tgz` | `a2724eee0482504233962145b73d8f23f8b35ec7` |
| `product-csv-lint-1.0.0.tgz` | `a25b1d0fa62a68e67b40e07a7f8b35d00c096708` |
| `product-feed-build-1.0.0.tgz` | `c4d0ed4372c92f3e52ea27e2baf5ba37f18d70ac` |
| `product-feed-lint-1.0.0.tgz` | `097fe35d7f41d7d440cc84557f05f1cd3e14999f` |
| `redirect-inspector-1.0.0.tgz` | `8c6f51456bda2fb31cd0e391726962e9540cd3d3` |
| `robots-txt-lint-1.0.0.tgz` | `9edd6205f2a86337b8ea44b25e6c54ca4fd443a4` |
| `schemaview-1.0.0.tgz` | `d4f9a59958dc1c12354fe512098d1cd17047909c` |
| `security-header-audit-1.0.0.tgz` | `c3a887ef227d440b1dab50294dccfa4fb01d14a2` |
| `sitemap-lint-1.0.0.tgz` | `e37fb147c98bbbec77340a7877df608179751a1a` |
| `websync-validators-1.1.0.tgz` | `9072a01c7a10fd27bc1b8b8bd471f0457344ec0f` |

```sh
npm view schemaview@1.0.0 dist.shasum
```

- **Same SHA-1:** identical files. Nothing on the site can change behaviour.
- **Different SHA-1:** not necessarily different code. A different npm version on the
  publishing machine can compress the same files differently. Compare the contents:

  ```sh
  mkdir -p /tmp/cmp/a /tmp/cmp/b
  tar -xzf vendor/websync-packages/schemaview-1.0.0.tgz -C /tmp/cmp/a
  (cd /tmp/cmp/b && npm pack schemaview@1.0.0 >/dev/null && tar -xzf schemaview-1.0.0.tgz)
  diff -r /tmp/cmp/a/package /tmp/cmp/b/package && echo same files
  ```

  If the files differ, the published version is not the one the site was tested with. Read
  that package's CHANGELOG, then run the full verification in step 4 before committing.

## 3. Replace the entries

The site imports ten of the twelve directly. `metacheck` and `redirect-inspector` are listed
only because npm needed a local copy to satisfy other packages' ranges; from the registry they
arrive as ordinary transitive dependencies, so remove them from `package.json`.

```sh
npm install websync-validators@^1.1.0 security-header-audit@^1.0.0 sitemap-lint@^1.0.0 \
  product-csv-lint@^1.0.0 schemaview@^1.0.0 @rehani10/llms-txt-kit@^1.0.0 robots-txt-lint@^1.0.0 \
  product-feed-lint@^1.0.0 product-feed-build@^1.0.0 ai-crawler-log@^1.0.0
npm uninstall metacheck redirect-inspector llms-txt-kit
git rm -r vendor/websync-packages
```

llms-txt-kit is published as `@rehani10/llms-txt-kit` (npm refused the plain name on
2026-12-05 as too close to `llmstxt-kit`), so the site's `from "llms-txt-kit"` imports change to
`from "@rehani10/llms-txt-kit"` in the same commit.

Caret ranges are enough: `package-lock.json` pins the exact version and integrity hash, and
upgrades happen only when someone runs `npm install <name>@<version>` on purpose.

Then update the site's own docs that describe the vendored setup: the
`vendor/websync-packages/` entry in AGENTS.md and the "Packages" section of
`docs/CURRENT-STATE.md`.

## 4. Verify

```sh
grep -c "vendor/websync-packages" package.json package-lock.json   # both 0
npm ls websync-validators metacheck redirect-inspector schemaview  # versions, no "file:"
npm test
npm run build
node scripts/check-browsers.mjs                                     # see the site's AGENTS.md
```

`npm ls` should list `metacheck` under `schemaview` and `product-feed-build`, and
`redirect-inspector` under `ai-crawler-log`. The site does not use the packages' source
condition (`websync-source`); it bundles each package's compiled `dist/`, the same files the
tarballs held, so no bundler setting changes.

## 5. Roll back

The switch is one commit touching `package.json`, `package-lock.json`, the `vendor/` folder
and two docs. `git revert <commit>` followed by `npm install` restores the tarballs.

## Taking a package update later

1. Read the newest entry in [CHANGES.md](CHANGES.md). It names the version and anything the
   site must change (renamed exports, new findings that the site's own copy describes, sample
   numbers on a tool page that will move).
2. `npm install <name>@<version>`.
3. Read `node_modules/<name>/CHANGELOG.md` for the full list.
4. Run the step 4 checks. Tool pages that quote numbers from a sample (finding counts, rule
   counts, crawler counts, check dates) must be re-read against the tool's output: those
   numbers come from the package.

## Before publication (the current path)

Until step 1 passes, a package change reaches the site as a new tarball:

1. In websync-plugins: `npm run check`, then
   `npm pack --workspace packages/<dir> --pack-destination <site>/vendor/websync-packages`.
2. In the site: `npm install`, so the lockfile records the new integrity hash.
3. Commit the tarball and the lockfile together.

The site's `vendor/websync-packages/README.md` says the same.
