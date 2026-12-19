import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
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

test("npm publish uses an explicit local tarball path", () => {
  const workflow = readFileSync(new URL("../workflows/release.yml", import.meta.url), "utf8");
  assert.equal(workflow.match(/npm publish \S+/)?.[0], "npm publish ./artifact/package.tgz");
});

const readRepo = (path) => readFileSync(new URL("../../" + path, import.meta.url), "utf8");

test("Release Please tracks only the library and uses the npm guard's tag format", () => {
  const config = JSON.parse(readRepo("release-please-config.json"));
  const versions = JSON.parse(readRepo(".release-please-manifest.json"));
  const path = "packages/create-intl";
  assert.deepEqual(Object.keys(config.packages), [path]);
  assert.equal(config.packages[path]["release-type"], "node");
  assert.equal(config.packages[path]["include-component-in-tag"], false);
  const { version } = JSON.parse(readRepo(path + "/package.json"));
  if (!version.includes("-")) assert.deepEqual(versions, { [path]: version });
});

test("automatic releases use an app token and leave publishing to the release event", () => {
  const job = readRepo(".github/workflows/prepare-release.yml");
  assert.match(job, /branches: \[main\]/);
  assert.match(job, /actions\/create-github-app-token@[a-f0-9]{40}/);
  assert.match(job, /googleapis\/release-please-action@[a-f0-9]{40}/);
  assert.ok(job.includes("token: ${{ steps.app.outputs.token }}"));
  assert.doesNotMatch(job, /npm publish|id-token: write/);
  assert.match(readRepo(".github/workflows/release.yml"), /release:\s+types: \[published\]/);
});

test("release PRs have a recognizable title and stable publishing triggers Pages", () => {
  const config = JSON.parse(readRepo("release-please-config.json"));
  assert.equal(
    config["pull-request-title-pattern"],
    "chore(release): publish create-intl v${version}",
  );
  const publish = readRepo(".github/workflows/release.yml");
  assert.match(publish, /^name: Publish to npm$/m);
  const pages = readRepo(".github/workflows/deploy-docs.yml");
  assert.match(pages, /workflows: \[Publish to npm\]/);
  assert.match(pages, /workflow_run.event == 'release'/);
  assert.match(pages, /workflow_run.conclusion == 'success'/);
  assert.match(pages, /github.ref == 'refs\/heads\/main'/);
  assert.match(pages, /npm view create-intl dist-tags.latest/);
  assert.match(pages, /needs.build.outputs.ready == 'true'/);
  assert.match(readRepo(".github/workflows/ci.yml"), /name: docs-preview/);
});

test("docs deployment waits for npm latest and fails closed on missing tags or mismatched commits", () => {
  const script = readRepo(".github/workflows/deploy-docs.yml")
    .split("id: check")[1]
    .split("run: |")[1]
    .split("\n      - uses:")[0];
  function check(latest, commit = "head", event = "workflow_run") {
    return spawnSync(
      "bash",
      [
        "-e",
        "-c",
        `
      GITHUB_OUTPUT=$(mktemp)
      trap 'cat "$GITHUB_OUTPUT"; rm -f "$GITHUB_OUTPUT"' EXIT
      GITHUB_EVENT_NAME=${event}
      node() { echo 1.0.0; }
      values=(${latest})
      npm() { echo "\${values[0]}"; }
      sleep() { echo "wait $1"; if (( \${#values[@]} > 1 )); then values=("\${values[@]:1}"); fi; }
      git() {
        case "$*" in
          *refs/tags/v1.0.0*) echo ${commit} ;;
          "rev-parse HEAD") echo head ;;
          *) return 1 ;;
        esac
      }
      ${script}
    `,
      ],
      { encoding: "utf8" },
    );
  }
  const early = check("0.1.0 1.0.0");
  assert.match(early.stdout, /ready=true/);
  assert.equal(early.stdout.match(/wait 10/g)?.length, 1);
  const timeout = check("0.1.0");
  assert.equal(timeout.stdout.match(/wait 10/g)?.length, 30);
  for (const result of [
    timeout,
    check("1.0.0", "other"),
    check("0.1.0", "head", "workflow_dispatch"),
  ]) {
    assert.equal(result.status, 1);
    assert.match(result.stdout, /::error::/);
    assert.doesNotMatch(result.stdout, /ready=true/);
  }
});

test("library PRs require a conventional squash title", () => {
  const check = (title, path = "packages/create-intl/src/utils.ts") =>
    spawnSync(process.execPath, [".github/scripts/check-release-title.mjs"], {
      env: { ...process.env, PR_TITLE: title },
      input: path + "\0",
    }).status;
  assert.equal(check("Fix/release validation", "docs/index.md"), 0);
  assert.equal(check("Fix/release validation"), 1);
  assert.equal(check("fix: "), 1);
  for (const title of [
    "fix: handle unknown formats",
    "feat(core)!: change API",
    "test: cover errors",
  ]) {
    assert.equal(check(title), 0);
  }
});

test("Prepare Release rejects a malformed library commit even before a valid one", () => {
  const check = (input) =>
    spawnSync(process.execPath, [".github/scripts/check-release-title.mjs", "--commits"], {
      input,
      encoding: "utf8",
    });
  const result = check("abcdef0 fix: later change\n728d37a Fix/release validation (#5)\n");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /728d37a/);
  assert.equal(check("").status, 0);
  assert.equal(check("123abcd chore(release): publish create-intl v1.0.1 (#6)\n").status, 0);
  const job = readRepo(".github/workflows/prepare-release.yml");
  assert.match(job, /git log --first-parent .* -- packages\/create-intl\//);
  assert.match(job, /--commits[\s\S]+googleapis\/release-please-action/);
});
