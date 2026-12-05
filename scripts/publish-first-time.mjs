#!/usr/bin/env node
// First publication of every package, in dependency order (RELEASING.md step 5, the manual
// fallback). Run it yourself after `npm login`; npm asks for your one-time code or opens the
// browser when two-factor authentication is on, so it can't run unattended.
//
//   npm login
//   node scripts/publish-first-time.mjs            # publish every version not on npm yet
//   node scripts/publish-first-time.mjs --dry-run  # show what would be published
//
// A version already on the registry is skipped, so it is safe to run again after a failure.
// It stops at the first failed publish. `prepublishOnly` runs each package's tests and build.

import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dryRun = process.argv.includes("--dry-run");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const run = (args, cwd) => execFileSync(npm, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32" }).trim();

// Order matters: product-csv-lint needs websync-validators 1.1.0, schemaview needs metacheck,
// store-check and websync-mcp need several of the others. llms-txt-kit, store-check and
// websync-mcp go last: npm refused the unscoped llms-txt-kit and store-check names on
// 2026-12-05 (too close to llmstxt-kit and storecheck), so they publish as @rehani10/...
// and everything that does not depend on them goes out first.
const ORDER = [
  "security-header-audit", "sitemap-lint", "validators", "product-csv-lint", "metacheck",
  "schemaview", "redirect-inspector", "robots-txt-lint", "product-feed-lint", "product-feed-build",
  "feed-page-check", "ai-crawler-log", "llms-txt-kit", "store-check", "websync-mcp",
];

if (!dryRun) {
  try {
    console.log(`Logged in to npm as ${run(["whoami"], root)}.`);
  } catch {
    console.error("Not logged in to npm. Run `npm login` first.");
    process.exit(1);
  }
}

for (const dir of ORDER) {
  const cwd = path.join(root, "packages", dir);
  const { name, version } = JSON.parse(readFileSync(path.join(cwd, "package.json"), "utf8"));
  let published = false;
  try {
    published = run(["view", `${name}@${version}`, "version", "--prefer-online"], cwd) === version;
  } catch {
    published = false; // E404: name or version not on the registry yet
  }
  if (published) {
    console.log(`skip  ${name}@${version} (already on npm)`);
    continue;
  }
  if (dryRun) {
    console.log(`would publish  ${name}@${version}`);
    continue;
  }
  console.log(`\npublish  ${name}@${version}`);
  const r = spawnSync(npm, ["publish", "--access", "public"], { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) {
    console.error(`\nStopped: publishing ${name}@${version} failed. Fix it and run this again; published ones are skipped.`);
    process.exit(r.status ?? 1);
  }
}

console.log(dryRun ? "\nDry run only, nothing published." : "\nDone. Next: RELEASING.md \"After publishing\".");
