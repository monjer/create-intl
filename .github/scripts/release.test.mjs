import test from "node:test";
import assert from "node:assert/strict";
import { releaseTag, checkRegistry, checkTools } from "./release.mjs";

test("require matching SemVer, tag and GitHub release type", () => {
  assert.equal(releaseTag("0.1.0", "v0.1.0", false), "latest");
  for (const version of ["1.0.0-beta.0", "1.2.3-rc.1", "2.0.0-0", "1.0.0-alpha-1"]) {
    assert.equal(releaseTag(version, "v" + version, true), "next");
    assert.throws(() => releaseTag(version, "v" + version, false));
  }
  for (const version of ["01.0.0", "1.0", "1.0.0-01", "1.0.0-a..b", "1.0.0+meta", "1.0.0-"]) {
    assert.throws(() => releaseTag(version, "v" + version, version.includes("-")));
  }
  assert.throws(() => releaseTag("1.0.0", "v1.0.0", true));
  assert.throws(() => releaseTag("1.0.0", "v1.0.1", false));
});

test("reject old toolchains", () => {
  checkTools("24.0.0", "11.5.1");
  checkTools("24.14.0", "11.10.0");
  assert.throws(() => checkTools("22.0.0", "11.9.0"));
  assert.throws(() => checkTools("24.0.0", "11.5.0"));
});

test("fail closed on duplicate, missing package, older stable or registry errors", async () => {
  const lookup = (status, version) =>
    checkRegistry(version, async () =>
      Response.json(
        {
          name: "create-intl",
          versions: { "0.1.0": {} },
          "dist-tags": { latest: "0.1.0" },
        },
        { status },
      ),
    );
  await lookup(200, "0.10.0");
  await lookup(200, "0.2.0-beta.1");
  for (const status of [403, 404, 500]) await assert.rejects(lookup(status, "0.2.0"));
  await assert.rejects(lookup(200, "0.1.0"));
  await assert.rejects(lookup(200, "0.0.9"));
});
