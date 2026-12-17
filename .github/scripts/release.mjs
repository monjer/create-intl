import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import manifest from "../../packages/create-intl/package.json" with { type: "json" };

const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function releaseTag(version, tag, prerelease) {
  assert.equal(tag, "v" + version, "Tag must match package version");
  const [base, ...suffix] = version.split("-");
  assert(stable.test(base), "Expected major.minor.patch");
  assert.equal(prerelease, suffix.length > 0, "GitHub prerelease flag mismatch");
  if (!prerelease) return "latest";
  for (const part of suffix.join("-").split(".")) {
    assert(/^[a-zA-Z0-9-]+$/.test(part) && !/^0\d+$/.test(part), "Invalid prerelease identifier");
  }
  return "next";
}

function compare(a, b) {
  assert(stable.test(a) && stable.test(b), "Expected stable versions");
  const parts = b.split(".");
  for (const [i, value] of a.split(".").entries()) {
    const diff = BigInt(value) - BigInt(parts[i]);
    if (diff) return diff;
  }
  return 0n;
}

export function checkTools(node, npm) {
  assert(compare(node, "24.0.0") >= 0, "Node >=24 required");
  assert(compare(npm, "11.5.1") >= 0, "npm >=11.5.1 required");
}

export async function checkRegistry(version, lookup = fetch) {
  const response = await lookup("https://registry.npmjs.org/create-intl", {
    signal: AbortSignal.timeout(15000),
  });
  assert(
    response.ok,
    "Registry HTTP " + response.status + ". For the first publish see docs/release.html",
  );
  const pkg = await response.json();
  assert.equal(pkg.name, "create-intl");
  assert(!Object.hasOwn(pkg.versions, version), "Version already published");
  if (stable.test(version))
    assert(compare(version, pkg["dist-tags"].latest) > 0, "Refusing to roll back latest");
}

if (import.meta.main) {
  const { release } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  const { name, version } = manifest;
  assert.equal(name, "create-intl");
  const tag = releaseTag(version, release.tag_name, release.prerelease);
  const npm = execFileSync("npm", ["--version"], { encoding: "utf8" }).trim();
  console.log("Node", process.versions.node, "npm", npm, name, version, tag);
  checkTools(process.versions.node, npm);
  await checkRegistry(version);
  appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\nversion=${version}\n`);
}
