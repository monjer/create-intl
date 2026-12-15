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

const navigationByLocale: Record<Locale, NavigationGroup[]> = {
  en: [
    {
      label: "Get started",
      items: [
        { title: "Quick start", slug: "getting-started" },
        { title: "Migrate from the legacy helper", slug: "guides/migration" },
      ],
    },
    {
      label: "Guides",
      items: [
        { title: "Messages & ICU syntax", slug: "guides/messages" },
        { title: "Switching languages", slug: "guides/locale-switching" },
        { title: "Rich text & components", slug: "guides/rich-text" },
      ],
    },
    {
      label: "API reference",
      items: [
        { title: "createIntl", slug: "api/create-intl" },
        { title: "Formatting API", slug: "api/formatting" },
        { title: "Provider", slug: "api/provider" },
      ],
    },
    {
      label: "Try it",
      items: [{ title: "Interactive examples", slug: "examples/playground" }],
    },
  ],
  "zh-cn": [
    {
      label: "开始使用",
      items: [
        { title: "快速开始", slug: "getting-started" },
        { title: "从旧版迁移", slug: "guides/migration" },
      ],
    },
    {
      label: "使用指南",
      items: [
        { title: "消息与 ICU 语法", slug: "guides/messages" },
        { title: "切换语言", slug: "guides/locale-switching" },
        { title: "富文本与组件", slug: "guides/rich-text" },
      ],
    },
    {
      label: "API 参考",
      items: [
        { title: "createIntl", slug: "api/create-intl" },
        { title: "格式化接口", slug: "api/formatting" },
        { title: "Provider", slug: "api/provider" },
      ],
    },
    {
      label: "动手试试",
      items: [{ title: "交互示例", slug: "examples/playground" }],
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
    "home.description": "A concise React internationalization API built on React Intl. Say more with less code.",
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
    "home.description": "基于 React Intl 的简洁国际化接口。用更少的代码，让你的 React 应用自然地表达每一种语言。",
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
  heroEyebrow: string;
  heroTitle: [string, string, string];
  heroDescription: [string, string, string];
  ctaStart: string;
  ctaBrowse: string;
  previewCaption: [string, string];
  previewNote: string;
  foundation: string;
  comparisonEyebrow: string;
  comparisonTitle: [string, string];
  comparisonDescription: [string, string];
  beforeHint: string;
  afterHint: string;
  capabilities: { title: string; body: string; link: string; slug: string }[];
  closingEyebrow: string;
  closingTitle: string;
  closingCta: string;
};

const homeByLocale: Record<Locale, HomeCopy> = {
  en: {
    heroEyebrow: "REACT INTERNATIONALIZATION, SIMPLIFIED",
    heroTitle: ["Every language,", "expressed ", "naturally."],
    heroDescription: [
      "Familiar React Intl, a simpler API.",
      "From one greeting to dates, numbers and rich text,",
      "internationalization gets back to expression.",
    ],
    ctaStart: "Get started",
    ctaBrowse: "Browse the API",
    previewCaption: [
      "01 / One codebase, many expressions",
      "Try switching languages ↘",
    ],
    previewNote: "A real React component, not just a snippet.",
    foundation: "A familiar foundation, a lighter wrapper.",
    comparisonEyebrow: "LESS CEREMONY. SAME EXPRESSION.",
    comparisonTitle: ["Write less,", "say more."],
    comparisonDescription: [
      "Keep FormatJS formatting power,",
      "fold repeated component boilerplate into one function.",
    ],
    beforeHint: "Component-style calls",
    afterHint: "Same intent, a more direct expression",
    capabilities: [
      {
        title: "Words with context.",
        body: "Interpolation, plurals and conditionals use ICU syntax so every language finds its own form.",
        link: "Message format →",
        slug: "guides/messages/",
      },
      {
        title: "Formats that follow the locale.",
        body: "Dates, numbers and currency share one instance config. Switch the locale and rendered content updates.",
        link: "Formatting API →",
        slug: "api/formatting/",
      },
      {
        title: "Expression beyond words.",
        body: "Keep emphasis, links and React components inside translations so interaction becomes part of the sentence.",
        link: "Rich text guide →",
        slug: "guides/rich-text/",
      },
    ],
    closingEyebrow: "START SMALL. SPEAK TO EVERYONE.",
    closingTitle: "Start with a single hello.",
    closingCta: "Read the quick start",
  },
  "zh-cn": {
    heroEyebrow: "REACT 国际化，化繁为简",
    heroTitle: ["让每种语言，", "都表达得", "自然。"],
    heroDescription: [
      "熟悉的 React Intl，更简洁的接口。",
      "从一句问候，到日期、数字与富文本，",
      "让国际化回归表达本身。",
    ],
    ctaStart: "开始使用",
    ctaBrowse: "浏览 API",
    previewCaption: ["01 / 一份代码，多种表达", "试着切换语言 ↘"],
    previewNote: "真实运行的 React 组件，不只是代码片段。",
    foundation: "熟悉的基础，轻巧的封装。",
    comparisonEyebrow: "LESS CEREMONY. SAME EXPRESSION.",
    comparisonTitle: ["少写一点，", "表达完整一点。"],
    comparisonDescription: [
      "保留 FormatJS 的格式化能力，",
      "把重复的组件声明收进一个函数。",
    ],
    beforeHint: "组件式调用",
    afterHint: "同样的意图，更直接的表达",
    capabilities: [
      {
        title: "文字，也有上下文。",
        body: "变量插值、复数与条件选择，沿用 ICU 语法，让不同语言各得其所。",
        link: "消息格式 →",
        slug: "guides/messages/",
      },
      {
        title: "格式，跟随语言。",
        body: "日期、数字和货币共享实例配置。切换语言，已渲染的内容同步更新。",
        link: "格式化接口 →",
        slug: "api/formatting/",
      },
      {
        title: "表达，不止于文字。",
        body: "在翻译中保留强调、链接与 React 组件，让交互成为句子的一部分。",
        link: "富文本指南 →",
        slug: "guides/rich-text/",
      },
    ],
    closingEyebrow: "START SMALL. SPEAK TO EVERYONE.",
    closingTitle: "从第一句 hello 开始。",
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
