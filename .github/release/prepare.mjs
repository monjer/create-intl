import assert from "node:assert/strict";
import { appendFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { GitHub, Manifest, registerPlugin } from "release-please";
import { releasePolicy } from "./plugin.mjs";
import { validateRelease } from "./policy.mjs";
import versions from "../../.release-please-manifest.json" with { type: "json" };

const repo = "monjer/create-intl";
const branch = "release-please--branches--main--components--create-intl";
const { GITHUB_SHA: base, APP_TOKEN: token, GITHUB_TOKEN, GITHUB_STEP_SUMMARY } = process.env;
const summary = (line) => appendFileSync(GITHUB_STEP_SUMMARY, line + "\n\n");

async function api(path, body) {
  const auth = path.includes("/check-runs") ? GITHUB_TOKEN : token;
  const response = await fetch("https://api.github.com/repos/" + repo + "/" + path, {
    headers: { authorization: "Bearer " + auth, "content-type": "application/json" },
    method: body ? "PUT" : "GET",
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  assert(response.ok, "GitHub API " + path + " returned " + response.status);
  return response.json();
}

async function waitForCI(head, request) {
  for (let i = 0; i < 90; i++) {
    const { check_runs } = await request("commits/" + head + "/check-runs?check_name=verify");
    const check = check_runs.find((c) => c.app?.slug === "github-actions" && c.head_sha === head);
    if (check?.status === "completed") {
      assert.equal(check.conclusion, "success", "verify did not succeed");
      return;
    }
    await wait(20000);
  }
  throw new Error("Timed out waiting for verify. The release PR remains open.");
}

export async function merge(pr, base, request, report) {
  const path = "pulls/" + pr.number;
  const head = pr.head.sha;
  assert.equal(pr.head.ref, branch);
  assert.match(pr.title, /^chore\(release\): publish create-intl v\d+\.\d+\.\d+$/);
  report("候选版本 " + pr.title.split(" ").at(-1) + " · PR #" + pr.number + "，等待 verify。");
  const commit = await request("commits/" + head);
  assert.equal(commit.author?.login, "monjer-release-bot[bot]");
  assert(commit.commit.verification.verified);
  const files = (await request(path + "/files")).map((f) => f.filename);
  validateRelease(pr, files, base, head);
  await waitForCI(head, request);
  const current = await request(path);
  validateRelease(current, files, base, head);
  assert.equal(current.title, pr.title);
  assert(current.body === pr.body, "Release notes changed");
  assert(current.labels.some((l) => l.name === "autorelease: pending"));
  const result = await request(path + "/merge", {
    sha: head,
    merge_method: "squash",
    commit_title: pr.title,
  });
  assert(result.merged);
  report("已合并发布 PR，下次 main 推送将创建 GitHub Release。");
}

async function main() {
  assert.equal(process.env.GITHUB_REPOSITORY, repo);
  const github = await GitHub.create({
    owner: "monjer",
    repo: "create-intl",
    token,
    defaultBranch: "main",
  });
  await prepare(github, base, api, summary);
}

export async function prepare(github, base, api, summary) {
  assert.equal((await api("commits/main")).sha, base, "Superseded main revision");
  summary("## create-intl · 当前清单 v" + versions["packages/create-intl"]);
  let count = 0;
  let expected;
  registerPlugin("library-policy", () =>
    releasePolicy(
      (commits) => {
        count = commits.length;
        for (const c of commits)
          summary(
            "- " +
              c.sha.slice(0, 7) +
              " → " +
              ({ "feat!": "Major", feat: "Minor" }[c.message.split(":")[0]] ?? "Patch"),
          );
      },
      (candidate) => {
        expected = candidate;
      },
    ),
  );
  const manifest = await Manifest.fromManifest(github, "main");
  const releases = await manifest.createReleases();
  for (const release of releases)
    summary("已创建 GitHub Release " + release.tagName + "，后续发布见 Publish to npm。");
  await manifest.createPullRequests();
  if (!count) return summary("没有待发布的库源码、构建配置或包元数据变更。");
  const prs = await api("pulls?state=open&base=main&head=monjer:" + branch);
  const pr = prs.find((p) => p.labels.some((l) => l.name === "autorelease: pending"));
  if (!pr) return summary("没有待合并的发布 PR，请检查是否已暂停或仍有待打标签的版本。");
  assert(expected, "No matching release candidate");
  const detail = await api("pulls/" + pr.number);
  assert(
    detail.title === expected.title.toString() && detail.body === expected.body.toString(),
    "Release PR differs from generated candidate",
  );
  assert.equal(detail.commits, 1);
  await merge(detail, base, api, summary);
}

if (import.meta.main)
  main().catch((error) => {
    summary("自动发布未完成，请检查以上步骤和工作流日志。");
    console.error(
      error.name,
      error.status ?? "",
      error instanceof assert.AssertionError
        ? error.message.slice(0, 180)
        : "Release preparation failed",
    );
    process.exitCode = 1;
  });
