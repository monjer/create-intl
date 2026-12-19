import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { classify, publicNames } from "./policy.mjs";

const pkg = "packages/create-intl";
const entry = pkg + "/src/index.ts";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trimEnd();

export function normalize(commit, read = (ref) => git("show", ref + ":" + entry)) {
  const { sha, message, files } = commit;
  assert.match(sha, /^[0-9a-f]{40}$/);
  const changed = files.includes(entry);
  const body = commit.pullRequest?.body ?? "";
  const level = classify(
    message,
    files,
    changed ? publicNames(read(sha + "^")) : [],
    changed ? publicNames(read(sha)) : new Set(),
    body,
  );
  if (!level) return null;
  const subject = message.split("\n")[0].trim();
  const kind = /^(fix|perf|refactor|revert)(?:\([^)]+\))?:\s/.exec(subject)?.[1];
  const prefix = { major: "feat!", minor: "feat", patch: kind ?? "change" }[level];
  const title = subject.replace(/^[\w-]+(?:\([^)]+\))?!?:\s+/, "") || sha.slice(0, 7);
  // Discard free-form PR overrides after reading the two template checkboxes.
  return { sha, files, message: prefix + ": " + title, author: commit.author };
}

export function releasePolicy(report, onCandidate = () => {}) {
  return {
    preconfigure(strategies, commits) {
      const relevant = (commits[pkg] ?? []).map((c) => normalize(c)).filter(Boolean);
      commits[pkg] = relevant;
      report(relevant);
      return strategies;
    },
    processCommits: (commits) => commits,
    run(candidates) {
      onCandidate(candidates[0]?.pullRequest);
      return candidates;
    },
  };
}
