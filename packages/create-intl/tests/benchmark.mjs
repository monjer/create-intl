import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { renderToStaticMarkup } from "react-dom/server";
import createIntl from "create-intl";

const options = {
  locale: "en-US",
  messages: {
    save: "Save",
    hello: "Hello, {name}!",
    items: "{count, plural, one {# item} other {# items}}",
  },
};
const intl = createIntl(options);
const greet = (instance) => instance.formatMessage("hello", { name: "Ada" });
const currency = { style: "currency", currency: "USD" };

function sample(run) {
  const start = performance.now();
  let iterations = 0;
  let elapsed;
  do {
    for (let i = 0; i < 100; i++) run();
    iterations += 100;
    elapsed = performance.now() - start;
  } while (elapsed < 100);
  return (iterations * 1000) / elapsed;
}

function benchmark(name, run, expected) {
  assert.equal(run(), expected, name);
  sample(run); // Warm up before collecting measurements.
  const rates = Array.from({ length: 7 }, () => sample(run)).sort((a, b) => a - b);
  const median = rates[3];
  return { name, "median ops/s": Math.round(median), "µs/op": (1e6 / median).toFixed(3) };
}

console.log(
  `Node ${process.version} / ${process.platform} ${process.arch} / ICU ${process.versions.icu}`,
);
console.table([
  benchmark("createIntl + interpolation", () => greet(createIntl(options)), "Hello, Ada!"),
  benchmark("plain text", () => intl.formatMessage("save"), "Save"),
  benchmark("interpolation", () => greet(intl), "Hello, Ada!"),
  benchmark("ICU plural", () => intl.formatMessage("items", { count: 3 }), "3 items"),
  benchmark(
    "React SSR currency",
    () => renderToStaticMarkup(intl.number(1234.5, currency)),
    "$1,234.50",
  ),
]);
