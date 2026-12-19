import assert from "node:assert/strict";
import test from "node:test";
import { classify, publicNames, validateRelease } from "./policy.mjs";
import { readFileSync } from "node:fs";
import { Manifest, registerPlugin } from "release-please";
import { merge, prepare } from "./prepare.mjs";
import { releasePolicy, normalize } from "./plugin.mjs";

const src = ["packages/create-intl/src/utils.ts"];
const old = publicNames(
  'export { default, foo as bar } from "./lib"; export type { T } from "./types";',
);

test("ordinary titles work without treating punctuation or quoted commits as breaking", () => {
  for (const title of [
    "修复格式！",
    "Fix/release validation",
    "hello!",
    "refactor: cleanup",
    "fix: x\n\n* feat!: old",
  ]) {
    assert.equal(classify(title, src, old, old), "patch");
  }
  assert.equal(classify("feat(core): new", src, old, old), "minor");
  assert.equal(classify("refactor!: change", src, old, old), "major");
  assert.equal(classify("修改\n\nBREAKING CHANGE: incompatible", src, old, old), "major");
  assert.equal(classify("feat: example", ["packages/create-intl/tests/a.ts"], old, old), null);
  assert.equal(classify("fix: example", ["packages/create-intl/README.md"], old, old), null);
});

test("removing an export outranks additions and explicit features", () => {
  assert.deepEqual([...old], ["default", "bar", "T"]);
  assert.equal(classify("feat: x", src, old, new Set(["default", "bar", "new"])), "major");
  assert.equal(classify("新增", src, old, new Set([...old, "new"])), "minor");
  assert.throws(() => publicNames('export * from "./lib";'));
});

test("never merge a substituted release head, author, base or file", () => {
  const pr = {
    user: { login: "monjer-release-bot[bot]" },
    base: { ref: "main", sha: "base" },
    head: { sha: "head", repo: { full_name: "monjer/create-intl" } },
    state: "open",
    draft: false,
    changed_files: 3,
  };
  const paths = [
    ".release-please-manifest.json",
    "packages/create-intl/package.json",
    "packages/create-intl/CHANGELOG.md",
  ];
  const check = (p, files = paths) => validateRelease(p, files, "base", "head");
  check(pr);
  for (const patch of [
    { head: { sha: "other" } },
    { user: { login: "other" } },
    { base: { ref: "other" } },
    { draft: true },
    { changed_files: 4 },
  ])
    assert.throws(() => check({ ...pr, ...patch }));
  assert.throws(() => check(pr, [...paths.slice(0, 2), ".github/workflows/ci.yml"]));
});

registerPlugin("library-policy", () => releasePolicy(() => {}));
function repository(message, files = src) {
  return {
    repository: { owner: "monjer", repo: "create-intl" },
    async getFileJson(path) {
      if (path === ".release-please-manifest.json") return { "packages/create-intl": "1.0.0" };
      return JSON.parse((await this.getFileContentsOnBranch(path)).parsedContent);
    },
    async getFileContentsOnBranch(path) {
      const data = readFileSync(new URL("../../" + path, import.meta.url));
      return { content: data.toString("base64"), parsedContent: data.toString(), sha: "abc" };
    },
    async *releaseIterator() {
      yield { tagName: "v1.0.0", sha: "base" };
    },
    async *mergeCommitIterator() {
      yield {
        sha: "a".repeat(40),
        message,
        files,
        pullRequest: { body: "BEGIN_COMMIT_OVERRIDE\nfeat!: unrelated\nEND_COMMIT_OVERRIDE" },
      };
      yield { sha: "base", message: "release", files: [] };
    },
  };
}

async function candidate(message, files = src) {
  const github = repository(message, files);
  const manifest = await Manifest.fromManifest(github, "main");
  const [result] = await manifest.buildPullRequests();
  if (!result) return;
  assert.equal(result.headRefName, "release-please--branches--main--components--create-intl");
  github.pullRequestIterator = async function* () {
    yield {
      sha: "b".repeat(40),
      number: 7,
      baseBranchName: "main",
      headBranchName: result.headRefName,
      title: result.title.toString(),
      body: result.body.toString(),
      labels: result.labels,
      files: [],
    };
  };
  const next = await Manifest.fromManifest(github, "main");
  const [release] = await next.buildReleases();
  assert.equal(release.tag.toString(), result.title.toString().split(" ").at(-1));
  return result.title.toString();
}

test("Release Please applies library policy before parsing and uses the existing PR format", async () => {
  for (const [message, version] of [
    ["Fix/release validation (#5)", "1.0.1"],
    ["修复未知格式的回退", "1.0.1"],
    ["refactor: cleanup", "1.0.1"],
    ["feat: add", "1.1.0"],
    ["feat!: remove", "2.0.0"],
  ]) {
    assert.equal(await candidate(message), "chore(release): publish create-intl v" + version);
  }
  assert.equal(await candidate("docs: example", ["packages/create-intl/README.md"]), undefined);
});

test("optional PR checkboxes raise the bump without requiring a formatted title", () => {
  const change = { sha: "a".repeat(40), message: "调整行为", files: src };
  const select = (body) => normalize({ ...change, pullRequest: { body } }).message;
  assert.equal(select("- [x] 新增兼容功能（Minor）"), "feat: 调整行为");
  assert.equal(select("- [X] 破坏性变更（Major）"), "feat!: 调整行为");
  assert.equal(select("- [ ] 破坏性变更（Major）"), "change: 调整行为");
  const entryChange = { ...change, files: ["packages/create-intl/src/index.ts"] };
  const read = (ref) => (ref.endsWith("^") ? "export const x = 1;" : "export const y = 2;");
  assert.equal(normalize(entryChange, read).message, "feat!: 调整行为");
});

test("merge pins the bot head and fails closed on failed CI or an intervening update", async () => {
  const pr = {
    commits: 1,
    number: 7,
    title: "chore(release): publish create-intl v1.0.1",
    labels: [{ name: "autorelease: pending" }],
    user: { login: "monjer-release-bot[bot]" },
    base: { ref: "main", sha: "base" },
    head: {
      ref: "release-please--branches--main--components--create-intl",
      sha: "head",
      repo: { full_name: "monjer/create-intl" },
    },
    state: "open",
    draft: false,
    changed_files: 3,
  };
  const writes = [];
  let conclusion = "failure";
  let current = pr;
  const request = async (path, data) => {
    if (data) {
      writes.push({ path, data });
      return { merged: true };
    }
    if (path === "commits/head")
      return { author: pr.user, commit: { verification: { verified: true } } };
    if (path === "pulls/7/files")
      return [
        ".release-please-manifest.json",
        "packages/create-intl/package.json",
        "packages/create-intl/CHANGELOG.md",
      ].map((filename) => ({ filename }));
    if (path === "commits/head/check-runs?check_name=verify")
      return {
        check_runs: [
          { app: { slug: "github-actions" }, head_sha: "head", status: "completed", conclusion },
        ],
      };
    assert.equal(path, "pulls/7");
    return current;
  };
  const run = () => merge(pr, "base", request, () => {});
  await assert.rejects(run, /verify/);
  conclusion = "success";
  current = { ...pr, base: { ref: "main", sha: "moved" } };
  await assert.rejects(run);
  assert.deepEqual(writes, []);
  current = pr;
  const github = repository("修复格式");
  github.pullRequestIterator = async function* () {};
  github.createPullRequest = async (candidate) => {
    assert.equal(candidate.title, pr.title);
    assert.equal(candidate.headBranchName, pr.head.ref);
    current = { ...pr, body: candidate.body };
    return { ...candidate, number: 7 };
  };
  const notes = [];
  await prepare(
    github,
    "base",
    async (path, data) => {
      if (path === "commits/main") return { sha: "base" };
      if (path.startsWith("pulls?")) return [current];
      return request(path, data);
    },
    (line) => notes.push(line),
  );
  assert.match(notes.join(" "), /Patch.*v1.0.1.*已合并/);
  assert.deepEqual(writes, [
    {
      path: "pulls/7/merge",
      data: { sha: "head", merge_method: "squash", commit_title: pr.title },
    },
  ]);
});
