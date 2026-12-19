import { useEffect, useState } from "react";

const supported = ["en", "zh-CN", "ja-JP"];

function matchLocale(preferences: readonly string[]) {
  for (const preference of preferences) {
    const tag = preference.toLowerCase().replaceAll("_", "-");
    const exact = supported.find((locale) => locale.toLowerCase() === tag);
    if (exact) return exact;
    const language = tag.split("-")[0];
    const related = supported.find((locale) => locale.split("-")[0] === language);
    if (related) return related;
  }
  return "en";
}

export default function BrowserLocale() {
  const [browserLanguages, setBrowserLanguages] = useState<readonly string[]>([]);
  const [preference, setPreference] = useState("");
  useEffect(() => {
    setBrowserLanguages(navigator.languages.length ? navigator.languages : [navigator.language]);
  }, []);
  const preferences = preference ? [preference] : browserLanguages;
  return (
    <div>
      <select
        aria-label="Preferred language"
        value={preference}
        onChange={(event) => setPreference(event.target.value)}
      >
        <option value="">Browser ({browserLanguages.join(", ")})</option>
        <option>zh-CN</option>
        <option>ja</option>
        <option>fr-FR</option>
      </select>
      <output>{matchLocale(preferences)}</output>
    </div>
  );
}
