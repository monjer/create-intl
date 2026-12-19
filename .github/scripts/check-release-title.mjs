import { readFileSync } from "node:fs";

const conventional =
  /^(fix|feat|perf|refactor|docs|test|build|ci|chore|style|revert)(\([^)]+\))?!?: \S/;

function checkTitle(source, title) {
  if (conventional.test(title)) return;
  console.error(
    `::error::${source} requires a Conventional Commit title. Use fix: for patches or feat: for features. Keep the prefix when squash merging.`,
  );
  process.exitCode = 1;
}

const input = readFileSync(0, "utf8");
if (process.argv[2] === "--commits") {
  for (const line of input.split("\n")) {
    if (!line) continue;
    const [sha, ...subject] = line.split(" ");
    checkTitle(`Commit ${sha}`, subject.join(" "));
  }
} else if (input.split("\0").some((path) => path.startsWith("packages/create-intl/"))) {
  checkTitle("Library PR", process.env.PR_TITLE ?? "");
}
