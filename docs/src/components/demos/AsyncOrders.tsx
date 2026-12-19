import { useEffect, useState } from "react";
import createIntl, { useIntl } from "create-intl";

const ordersIntl = createIntl();
type Locale = "en" | "zh-CN";
type Catalog = Record<string, string>;

function isCatalog(data: unknown): data is Catalog {
  return (
    typeof data === "object" &&
    data !== null &&
    !Array.isArray(data) &&
    Object.hasOwn(data, "title") &&
    Object.values(data).every((value) => typeof value === "string")
  );
}

function Orders() {
  const intl = useIntl();
  return <output>{intl("title")}</output>;
}

function CatalogLoader({ locale }: { locale: Locale }) {
  const [messages, setMessages] = useState<Catalog>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL.replace(/\/$/, "")}/locales/${locale}.json`,
          { signal },
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (!isCatalog(data)) throw new Error("Invalid catalog");
        if (!signal.aborted) setMessages(data);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [locale]);

  if (failed) return <p role="alert">Could not load translations.</p>;
  if (!messages) return <p role="status">…</p>;
  return (
    <ordersIntl.Provider locale={locale} messages={messages}>
      <Orders />
    </ordersIntl.Provider>
  );
}

export default function AsyncOrders() {
  const [locale, setLocale] = useState<Locale>("en");
  return (
    <div>
      <select
        aria-label="Language"
        value={locale}
        onChange={(event) => setLocale(event.target.value === "zh-CN" ? "zh-CN" : "en")}
      >
        <option value="en">English</option>
        <option value="zh-CN">中文</option>
      </select>
      <CatalogLoader key={locale} locale={locale} />
    </div>
  );
}
