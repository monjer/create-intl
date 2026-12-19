import assert from "node:assert/strict";
import ts from "typescript";

export function publicNames(source) {
  const file = ts.createSourceFile("index.ts", source, ts.ScriptTarget.Latest);
  const names = new Set();
  for (const node of file.statements) {
    if (ts.isExportDeclaration(node)) {
      assert(
        node.exportClause && ts.isNamedExports(node.exportClause),
        "Use explicit public exports",
      );
      for (const item of node.exportClause.elements) names.add(item.name.text);
    } else if (
      ts.isExportAssignment(node) ||
      node.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)
    ) {
      names.add("default");
    } else if (node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if (ts.isVariableStatement(node)) {
        for (const declaration of node.declarationList.declarations) {
          assert(ts.isIdentifier(declaration.name), "Use named exports");
          names.add(declaration.name.text);
        }
      } else {
        assert(node.name, "Unknown export declaration");
        names.add(node.name.text);
      }
    }
  }
  return names;
}

export function classify(message, files, before, after, body = "") {
  if (
    !files.some((f) =>
      /^packages\/create-intl\/(src\/|package\.json$|tsup\.config\.|tsconfig\.json$)/.test(f),
    )
  )
    return null;
  if (
    /^- \[x\] 破坏性变更（Major）[ \t]*$/im.test(body) ||
    /^[\w-]+(?:\([^)\n]+\))?!:\s/.test(message) ||
    /^BREAKING[ -]CHANGE:\s/m.test(message) ||
    [...before].some((name) => !after.has(name))
  )
    return "major";
  if (
    /^- \[x\] 新增兼容功能（Minor）[ \t]*$/im.test(body) ||
    /^feat(?:\([^)\n]+\))?:\s/.test(message) ||
    [...after].some((name) => !before.has(name))
  )
    return "minor";
  return "patch";
}

export function validateRelease(pr, files, base, head) {
  assert.equal(pr.user.login, "monjer-release-bot[bot]");
  assert.equal(pr.head.repo.full_name, "monjer/create-intl");
  assert.equal(pr.head.sha, head);
  assert.equal(pr.base.ref, "main");
  assert.equal(pr.base.sha, base);
  assert.equal(pr.state, "open");
  assert.equal(pr.draft, false);
  assert.equal(pr.changed_files, 3);
  assert.deepEqual([...files].sort(), [
    ".release-please-manifest.json",
    "packages/create-intl/CHANGELOG.md",
    "packages/create-intl/package.json",
  ]);
}
