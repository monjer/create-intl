import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const temp = mkdtempSync(join(tmpdir(), "create-intl-package-"));
try {
  const [pack] = JSON.parse(
    execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", temp], {
      encoding: "utf8",
    }),
  );
  const expected = [
    "package.json",
    "README.md",
    "CHANGELOG.md",
    "dist/index.js",
    "dist/index.cjs",
    "dist/index.d.ts",
    "dist/index.d.cts",
    "dist/index.js.map",
    "dist/index.cjs.map",
  ];
  assert.deepEqual(pack.files.map((file) => file.path).sort(), expected.sort());
  execFileSync("tar", ["-xzf", join(temp, pack.filename), "-C", temp]);
  const manifest = JSON.parse(readFileSync(join(temp, "package/package.json"), "utf8"));
  assert.equal(manifest.name, "create-intl");
  assert.equal(manifest.version, JSON.parse(readFileSync("package.json", "utf8")).version);
  assert.equal(manifest.repository.url, "git+https://github.com/monjer/create-intl.git");
  assert.equal(manifest.publishConfig.registry, "https://registry.npmjs.org/");
  assert.equal(manifest.publishConfig.access, "public");
  assert(!JSON.stringify(manifest).includes("workspace:"));
  mkdirSync(join(temp, "node_modules"));
  symlinkSync(join(temp, "package"), join(temp, "node_modules/create-intl"));
  symlinkSync(
    resolve("node_modules/intl-messageformat"),
    join(temp, "node_modules/intl-messageformat"),
  );
  for (const name of ["react", "react-dom", "html-react-parser", "@types"]) {
    symlinkSync(resolve("node_modules", name), join(temp, "node_modules", name));
  }
  const consumer = `import createIntl, { createIntl as named } from 'create-intl';
import { renderToString } from 'react-dom/server';
if (createIntl !== named) throw new Error('Named/default export mismatch');
const intl = createIntl({ locale: 'en', messages: { greeting: 'Hello {name}' } });
if (renderToString(intl.number(1234)) !== '1,234') throw new Error('Number output failed');
if (intl.formatMessage('greeting', { name: 'package' }) !== 'Hello package') throw new Error('String output failed');
if (renderToString(intl('greeting', { name: 'package' })) !== 'Hello package') throw new Error('SSR failed');
intl.setMessages({ rich: '<strong>Hello {name}</strong>' });
if (renderToString(intl.html('rich', { name: 'package' })) !== '<strong>Hello package</strong>') throw new Error('Rich text SSR failed');`;
  writeFileSync(join(temp, "consumer.mjs"), consumer);
  execFileSync(process.execPath, [join(temp, "consumer.mjs")], {
    stdio: "pipe",
  });
  writeFileSync(
    join(temp, "consumer.cjs"),
    `const { default: createIntl, createIntl: named } = require('create-intl'); if (createIntl !== named || named({ messages: { greeting: 'Hello {name}' } }).formatMessage('greeting', { name: 'CJS' }) !== 'Hello CJS') throw new Error('CJS failed');`,
  );
  execFileSync(process.execPath, [join(temp, "consumer.cjs")], {
    stdio: "pipe",
  });
  const typeConsumer = `import createIntl, { type IntlInstance } from 'create-intl';
const intl: IntlInstance = createIntl({ locale: 'en' });
intl.formatMessage("hello");
// @ts-expect-error formatNumber is not exposed
intl.formatNumber(12);
intl.number(12, { style: 'currency', currency: 'USD' });
intl.date(Date.now(), { dateStyle: 'long' });`;
  for (const ext of ["mts", "cts"]) {
    writeFileSync(join(temp, `types.${ext}`), typeConsumer);
    execFileSync(
      process.execPath,
      [
        resolve("node_modules/typescript/bin/tsc"),
        "--noEmit",
        "--strict",
        "--esModuleInterop",
        "--module",
        "NodeNext",
        "--moduleResolution",
        "NodeNext",
        "--target",
        "ES2022",
        join(temp, `types.${ext}`),
      ],
      { stdio: "pipe" },
    );
  }
  assert(readdirSync(join(temp, "package/dist")).includes("index.d.ts"));
  if (process.env.PACK_DESTINATION) {
    copyFileSync(join(temp, pack.filename), process.env.PACK_DESTINATION);
  }
  console.log(`Packed ${pack.files.length} files. ESM, CJS, SSR and consumer declarations passed.`);
} catch (error) {
  if (error.stdout) console.error(error.stdout.toString());
  if (error.stderr) console.error(error.stderr.toString());
  throw error;
} finally {
  rmSync(temp, { recursive: true, force: true });
}
