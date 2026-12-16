export type Locale = "en" | "zh-cn";

export const defaultLocale: Locale = "en";

export const locales: { code: Locale; label: string; htmlLang: string }[] = [
  { code: "en", label: "English", htmlLang: "en" },
  { code: "zh-cn", label: "简体中文", htmlLang: "zh-CN" },
];

export function resolveLocale(current: string | undefined): Locale {
  return current === "zh-cn" ? "zh-cn" : defaultLocale;
}

export function htmlLangFor(locale: Locale): string {
  return locales.find((entry) => entry.code === locale)?.htmlLang ?? locale;
}

export type NavigationItem = { title: string; slug: string };
export type NavigationGroup = { label: string; items: NavigationItem[] };

function apiNavigation(locale: Locale): NavigationItem[] {
  return [
    { title: "createIntl", slug: "api/create-intl" },
    { title: "intl", slug: "api/shared-intl" },
    { title: locale === "zh-cn" ? "格式化接口" : "Formatting API", slug: "api/formatting" },
    { title: "intl()", slug: "api/intl" },
    { title: "intl.date()", slug: "api/date" },
    { title: "intl.number()", slug: "api/number" },
    { title: "intl.formatMessage()", slug: "api/format-message" },
    { title: "intl.html()", slug: "api/html" },
    { title: "intl.setLocale()", slug: "api/set-locale" },
    { title: "intl.getLocale()", slug: "api/get-locale" },
    { title: "intl.setMessages()", slug: "api/set-messages" },
    { title: "intl.getMessage()", slug: "api/get-message" },
    { title: "intl.onError()", slug: "api/on-error" },
    { title: "intl.getErrorHandler()", slug: "api/get-error-handler" },
    { title: "intl.withProvider()", slug: "api/provider" },
    { title: "useIntl()", slug: "api/use-intl" },
    { title: locale === "zh-cn" ? "公开类型" : "Public types", slug: "api/types" },
  ];
}

const navigationByLocale: Record<Locale, NavigationGroup[]> = {
  en: [
    {
      label: "Get started",
      items: [{ title: "Quick start", slug: "getting-started" }],
    },
    {
      label: "Guides",
      items: [
        { title: "Messages in JSX", slug: "guides/messages" },
        { title: "Plain text & templates", slug: "guides/plain-text" },
        { title: "Message catalogs", slug: "guides/catalogs" },
        { title: "Plural counts", slug: "guides/plurals" },
        { title: "Conditional messages", slug: "guides/select" },
        { title: "Ordinal numbers", slug: "guides/ordinals" },
        { title: "Dates & time zones", slug: "guides/formatting" },
        { title: "Numbers & currency", slug: "guides/numbers" },
        { title: "Rich text & components", slug: "guides/rich-text" },
        { title: "Allowed HTML", slug: "guides/html-safety" },
        { title: "Switching languages", slug: "guides/locale-switching" },
        { title: "Loading catalogs", slug: "guides/async-messages" },
        { title: "Browser language", slug: "guides/locale-detection" },
        { title: "Server rendering", slug: "guides/ssr" },
        { title: "withProvider & useIntl", slug: "guides/react-context" },
        { title: "Wrapping components", slug: "guides/with-provider" },
        { title: "Error handling", slug: "guides/errors" },
      ],
    },
    {
      label: "API reference",
      items: apiNavigation("en"),
    },
    {
      label: "Try it",
      items: [{ title: "Playground", slug: "examples/playground" }],
    },
  ],
  "zh-cn": [
    {
      label: "开始使用",
      items: [{ title: "快速开始", slug: "getting-started" }],
    },
    {
      label: "使用指南",
      items: [
        { title: "在 JSX 中渲染消息", slug: "guides/messages" },
        { title: "纯文本与原始模板", slug: "guides/plain-text" },
        { title: "组织消息表", slug: "guides/catalogs" },
        { title: "数量与复数", slug: "guides/plurals" },
        { title: "条件选择", slug: "guides/select" },
        { title: "序数与排名", slug: "guides/ordinals" },
        { title: "日期与时区", slug: "guides/formatting" },
        { title: "数字与货币", slug: "guides/numbers" },
        { title: "富文本与组件", slug: "guides/rich-text" },
        { title: "HTML 标签与安全限制", slug: "guides/html-safety" },
        { title: "切换语言", slug: "guides/locale-switching" },
        { title: "异步加载语言包", slug: "guides/async-messages" },
        { title: "检测浏览器语言", slug: "guides/locale-detection" },
        { title: "服务端渲染", slug: "guides/ssr" },
        { title: "withProvider 与 useIntl", slug: "guides/react-context" },
        { title: "用 withProvider 包装组件", slug: "guides/with-provider" },
        { title: "错误处理与回退", slug: "guides/errors" },
      ],
    },
    {
      label: "API 参考",
      items: apiNavigation("zh-cn"),
    },
    {
      label: "动手试试",
      items: [{ title: "Playground", slug: "examples/playground" }],
    },
  ],
};

export function getNavigation(locale: Locale): NavigationGroup[] {
  return navigationByLocale[locale];
}

const uiByLocale = {
  en: {
    "nav.docs": "Docs",
    "nav.home": "create-intl home",
    "nav.language": "Language",
    "home.description":
      "A concise React internationalization API built on FormatJS. Say more with less code.",
    skipLink: "Skip to content",
    "theme.toDark": "Switch to dark mode",
    "theme.toLight": "Switch to light mode",
    "footer.tagline": "Fewer interfaces, more natural expression.",
    "copy.button": "Copy",
    "copy.copied": "Copied",
    "copy.failed": "Copy manually",
    "copy.ariaLabel": "Copy code",
    "docs.mobileNav": "Documentation navigation",
    "docs.sidebarLabel": "Documentation navigation",
    "docs.toc": "On this page",
    "docs.paginationLabel": "Documentation pagination",
    "docs.prev": "Previous",
    "docs.next": "Next",
    "notFound.title": "Page not found",
    "notFound.description": "This page does not exist. Head back to the docs.",
    "notFound.heading": "This sentence has no translation yet.",
    "notFound.body": "The page you requested does not exist or has moved.",
    "notFound.back": "Back to docs",
  },
  "zh-cn": {
    "nav.docs": "文档",
    "nav.home": "create-intl 首页",
    "nav.language": "语言",
    "home.description":
      "基于 FormatJS 的简洁国际化接口。用更少的代码，让你的 React 应用自然地表达每一种语言。",
    skipLink: "跳到正文",
    "theme.toDark": "切换深色模式",
    "theme.toLight": "切换浅色模式",
    "footer.tagline": "更少的接口，更自然的表达。",
    "copy.button": "复制",
    "copy.copied": "已复制",
    "copy.failed": "请手动复制",
    "copy.ariaLabel": "复制代码",
    "docs.mobileNav": "文档导航",
    "docs.sidebarLabel": "文档导航",
    "docs.toc": "本页内容",
    "docs.paginationLabel": "文档翻页",
    "docs.prev": "上一篇",
    "docs.next": "下一篇",
    "notFound.title": "页面未找到",
    "notFound.description": "这个页面不存在，请返回文档。",
    "notFound.heading": "这句话，还没有译文。",
    "notFound.body": "你访问的页面不存在或已移动。",
    "notFound.back": "返回文档",
  },
} as const;

export type UiKey = keyof (typeof uiByLocale)["en"];

export function t(locale: Locale, key: UiKey): string {
  return uiByLocale[locale][key];
}

export type HomeCopy = {
  heroTitle: [string, string];
  heroDescription: string;
  ctaStart: string;
  ctaBrowse: string;
  comparisonTitle: string;
  comparisonDescription: string;
  setupLabel: string;
  guidesTitle: string;
  capabilities: { title: string; body: string; link: string; slug: string }[];
  closingCta: string;
};

const homeByLocale: Record<Locale, HomeCopy> = {
  en: {
    heroTitle: ["React i18n in", "one call."],
    heroDescription:
      "Call intl() with a message ID and values to render translations in JSX. Keep your ICU messages and FormatJS formatting.",
    ctaStart: "Get started",
    ctaBrowse: "Browse the API",
    comparisonTitle: "Two ways to say hello",
    comparisonDescription:
      "Both examples render “Hello, Alex!” from the same message. Set up createIntl once and reuse the function across components.",
    setupLabel: "createIntl setup",
    guidesTitle: "Working with translations",
    capabilities: [
      {
        title: "Handle plurals",
        body: "Interpolation, plurals and conditionals use ICU syntax so every language finds its own form.",
        link: "Message format →",
        slug: "guides/plurals/",
      },
      {
        title: "Format dates and prices",
        body: "Dates, numbers and currency share one instance config. Switch the locale and rendered content updates.",
        link: "Formatting guide →",
        slug: "guides/formatting/",
      },
      {
        title: "Embed links in messages",
        body: "Keep emphasis, links and React components inside translations so interaction becomes part of the sentence.",
        link: "Rich text guide →",
        slug: "guides/rich-text/",
      },
    ],
    closingCta: "Read the quick start",
  },
  "zh-cn": {
    heroTitle: ["用 create-intl", "一行代码译出消息"],
    heroDescription:
      "把消息 ID 和变量传给 intl()，在 JSX 中直接渲染译文。沿用已有的 ICU 消息和 FormatJS 格式化能力。",
    ctaStart: "开始使用",
    ctaBrowse: "浏览 API",
    comparisonTitle: "同一句问候，两种写法",
    comparisonDescription:
      "两段代码用同一条消息渲染出「Hello, Alex!」。用 createIntl 创建一次实例，就能在多个组件中复用。",
    setupLabel: "查看 createIntl 初始化代码",
    guidesTitle: "翻译常见任务",
    capabilities: [
      {
        title: "处理变量和复数",
        body: "变量插值、复数与条件选择，沿用 ICU 语法，让不同语言各得其所。",
        link: "消息格式 →",
        slug: "guides/plurals/",
      },
      {
        title: "格式化日期和金额",
        body: "日期、数字和货币共享实例配置。切换语言，已渲染的内容同步更新。",
        link: "格式化指南 →",
        slug: "guides/formatting/",
      },
      {
        title: "在译文中嵌入链接",
        body: "在翻译中保留强调、链接与 React 组件，让交互成为句子的一部分。",
        link: "富文本指南 →",
        slug: "guides/rich-text/",
      },
    ],
    closingCta: "阅读快速开始",
  },
};

export function homeCopy(locale: Locale): HomeCopy {
  return homeByLocale[locale];
}

export function href(locale: Locale, path = ""): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const localePrefix = locale === defaultLocale ? "" : `/${locale}`;
  return `${base}${localePrefix}/${path}`;
}

export function localeFromEntryId(id: string): Locale {
  return id.startsWith("zh-cn/") ? "zh-cn" : "en";
}

export function slugFromEntryId(id: string): string {
  return id.replace(/^(en|zh-cn)\//, "");
}

export function contentPathname(url: URL, locale: Locale): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  let pathname = url.pathname;
  if (base) {
    if (pathname === base) pathname = "/";
    else if (pathname.startsWith(`${base}/`)) pathname = pathname.slice(base.length);
  }
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  if (prefix) {
    if (pathname === prefix) pathname = "/";
    else if (pathname.startsWith(`${prefix}/`)) pathname = pathname.slice(prefix.length);
  }
  return pathname.replace(/^\/+/, "");
}
