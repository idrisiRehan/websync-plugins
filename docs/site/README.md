# Site handoff: the packages, for the websync.in agent

This folder is written for the agent that works on the WebSync website
(`C:\Wamp\www\websync`). It is everything that agent needs to know about the packages in this
repository, so the site can use them without reading this repository's code.

**Who owns what (owner decision, 2026-11-25):**

- This repository (`websync-plugins`) and its agent own the packages: code, tests, releases,
  rule tables, package READMEs and CHANGELOGs.
- The site repository and its own agent own the site: tools, content, `vendor/`,
  `package.json`, deploys. The packages agent does not edit the site repository. It reports
  here, and the site agent reads this folder and decides what to do.
- A rule found wrong on the site is fixed in the package, never patched on the site (the
  site's AGENTS.md already says this). Raise it with the packages agent or the owner, or as an
  issue on `idrisiRehan/websync-plugins`.

## Read in this order

| File | What it gives the site agent |
|---|---|
| [CHANGES.md](CHANGES.md) | Dated feed of package changes that matter to the site. Check it first every session; the newest entry says what, if anything, the site has to do. |
| [SWITCH-TO-NPM.md](SWITCH-TO-NPM.md) | Exact steps to replace `vendor/websync-packages/*.tgz` with registry versions, how to verify, and how to roll back. Also how to take later package updates. |
| [PACKAGES.md](PACKAGES.md) | One section per package: version, the site tools that use it, which exports the site uses and which it doesn't yet, whether it runs in the browser, its limits, and its sourced tables with their check dates. |
| [OPPORTUNITIES.md](OPPORTUNITIES.md) | Site work the packages make possible: tools not yet on the site, site code that duplicates a package, content tied to each package. Suggestions only; the site agent and the owner decide. |

## State on 2026-11-25

- **Fifteen packages are finished**: fourteen at 1.0.0 and `websync-validators` at 1.1.0. All
  1,970 tests pass (`npm run check`, 2026-11-25).
- **Publication:** the owner reported publishing on 2026-11-25. A registry check at
  2026-11-25 09:59 UTC still found only `websync-validators` 1.0.0; the fourteen new names
  returned 404 and `websync-validators` 1.1.0 was not listed. Run the check in
  [SWITCH-TO-NPM.md](SWITCH-TO-NPM.md) step 1 before switching anything; it is the source of
  truth, not this line.
- **The site's vendored tarballs match the release exactly.** Each of the twelve tarballs in
  the site's `vendor/websync-packages/` is byte-identical to `npm pack` of this repository at
  commit `cd00c32` (checked 2026-11-25 by SHA-1). So moving to the registry versions changes
  no behaviour, as long as the published tarballs come from that same commit.
- **Not vendored on the site:** `store-check`, `feed-page-check`, `websync-mcp`. The site does
  not use them yet (see OPPORTUNITIES.md).

## Where else to look

- Package README (API, CLI, rules, limitations, sources): `packages/<dir>/README.md`, also
  rendered on npmjs.com and GitHub. These docs link to them rather than repeat them.
- Package changes: `packages/<dir>/CHANGELOG.md`.
- Security model of the packages (which may touch the network, read caps):
  [../ecosystem/SECURITY-MODEL.md](../ecosystem/SECURITY-MODEL.md).
- What the packages agent will do next: [../ecosystem/NEXT-ACTIONS.md](../ecosystem/NEXT-ACTIONS.md).
