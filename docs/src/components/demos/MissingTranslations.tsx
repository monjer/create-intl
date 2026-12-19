import createIntl, { type IntlErrorHandler } from "create-intl";
import { useState } from "react";

function findMissingKeys(keys: string[]) {
  const report: IntlErrorHandler = (error) => console.warn(error.code);
  const intl = createIntl({ locale: "en", messages: { "order.title": "Orders" }, onError: report });
  const missing = new Set<string>();
  intl.onError((error) => {
    if (error.code === "MISSING_MESSAGE" && error.key) missing.add(error.key);
    else report(error);
  });
  try {
    for (const key of keys) intl.formatMessage(key);
  } finally {
    intl.onError(report);
  }
  return [...missing];
}

export default function MissingTranslations() {
  const [result, setResult] = useState<string[]>([]);
  return (
    <div>
      <button onClick={() => setResult(findMissingKeys(["order.title", "order.cancel"]))}>
        Check translations
      </button>
      <output>{result.join(", ")}</output>
    </div>
  );
}
