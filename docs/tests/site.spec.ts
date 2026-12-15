import { expect, test } from "@playwright/test";

test("home defaults to English and the demo switches languages, plural counts and code", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: /Every language/i }),
  ).toBeVisible();
  await expect(page.getByText("Hello, Alex.")).toBeVisible();
  await page.getByLabel("Example language").selectOption("zh-CN");
  await expect(page.getByText("你好，Alex。")).toBeVisible();
  await page.getByLabel("Increase message count").click();
  await expect(page.getByText("4 条新消息")).toBeVisible();
  await page.getByRole("button", { name: "Code", exact: true }).click();
  await expect(page.locator(".demo-code")).toContainText("locale: 'zh-CN'");
  await expect(page.locator(".demo-code .tok-keyword").first()).toBeVisible();
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(page.getByText("4 条新消息")).toBeVisible();
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("Chinese home renders localized copy and a localized demo", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./zh-cn/");
  await expect(
    page.getByRole("heading", { name: /让每种语言/ }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(page.getByText("你好，Alex。")).toBeVisible();
  await page.getByRole("button", { name: "代码", exact: true }).click();
  await expect(page.locator(".demo-code")).toContainText("locale: 'zh-CN'");
  expect(errors).toEqual([]);
});

test("language switch preserves the current document in both directions", async ({
  page,
}) => {
  await page.goto("./docs/getting-started/");
  await expect(
    page.getByRole("heading", { name: "Quick start", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "简体中文" }).first().click();
  await expect(page).toHaveURL(/\/create-intl\/zh-cn\/docs\/getting-started\/$/);
  await expect(
    page.getByRole("heading", { name: "快速开始", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "English" }).first().click();
  await expect(page).toHaveURL(/\/create-intl\/docs\/getting-started\/$/);
  await expect(
    page.getByRole("heading", { name: "Quick start", exact: true }),
  ).toBeVisible();
});

test("docs navigate under the GitHub Pages base path in the default locale", async ({
  page,
  isMobile,
}) => {
  await page.goto("./docs/getting-started/");
  await expect(
    page.getByRole("heading", { name: "Quick start", exact: true }),
  ).toBeVisible();
  if (isMobile) await page.locator(".mobile-navigation summary").click();
  const sidebar = page.locator(
    isMobile ? ".mobile-navigation" : ".desktop-sidebar",
  );
  await sidebar.getByRole("link", { name: "Rich text & components" }).click();
  await expect(page).toHaveURL(/\/create-intl\/docs\/guides\/rich-text\/$/);
  await page.getByRole("button", { name: "Clicked 0 times" }).click();
  await expect(page.getByRole("button", { name: "Clicked 1 time" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("Chinese docs navigate with localized labels", async ({
  page,
  isMobile,
}) => {
  await page.goto("./zh-cn/docs/getting-started/");
  await expect(
    page.getByRole("heading", { name: "快速开始", exact: true }),
  ).toBeVisible();
  if (isMobile) await page.locator(".mobile-navigation summary").click();
  const sidebar = page.locator(
    isMobile ? ".mobile-navigation" : ".desktop-sidebar",
  );
  await sidebar.getByRole("link", { name: "富文本与组件" }).click();
  await expect(page).toHaveURL(
    /\/create-intl\/zh-cn\/docs\/guides\/rich-text\/$/,
  );
  await page.getByRole("button", { name: "点击了 0 次" }).click();
  await expect(page.getByRole("button", { name: "点击了 1 次" })).toBeVisible();
});

test("code is syntax highlighted and theme persists with copy in English", async ({
  page,
  context,
}) => {
  await page.goto("./docs/getting-started/");
  const highlighted = page.locator(".astro-code").first();
  await expect(highlighted).toBeVisible();
  const coloredToken = highlighted.locator('span[style*="color"]').first();
  await expect(coloredToken).toBeVisible();
  await expect(highlighted).toContainText("npm install create-intl react-intl");

  const initial = await page.locator("html").getAttribute("data-theme");
  await page.locator(".theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    initial === "dark" ? "light" : "dark",
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    initial === "dark" ? "light" : "dark",
  );

  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy code" }).first().click();
  await expect(
    page.getByRole("button", { name: "Copy code" }).first(),
  ).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "npm install create-intl react-intl",
  );
});

test("copy button is localized on Chinese docs", async ({ page, context }) => {
  await page.goto("./zh-cn/docs/getting-started/");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "复制代码" }).first().click();
  await expect(
    page.getByRole("button", { name: "复制代码" }).first(),
  ).toHaveText("已复制");
});

test("all static documentation pages and assets resolve in both locales", async ({
  page,
  request,
}) => {
  for (const prefix of ["docs", "zh-cn/docs"]) {
    await page.goto(`./${prefix}/getting-started/`);
    const links = await page
      .locator(".desktop-sidebar a")
      .evaluateAll((elements) =>
        elements.map((element) => (element as HTMLAnchorElement).href),
      );
    expect(links.length).toBeGreaterThan(0);
    for (const url of links) expect((await request.get(url)).status()).toBe(200);
    const assets = await page
      .locator('script[src],link[rel="stylesheet"],link[rel="icon"]')
      .evaluateAll((elements) =>
        elements.map(
          (element) =>
            element.getAttribute("src") || element.getAttribute("href")!,
        ),
      );
    for (const url of assets) expect((await request.get(url)).status()).toBe(200);
  }
});
