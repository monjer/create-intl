import { expect, test } from "@playwright/test";

test("home defaults to English and the demo switches languages, plural counts and code", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: /React i18n in/i }),
  ).toBeVisible();
  await expect(page.getByText("Hello, Alex.")).toBeVisible();
  await page.getByLabel("Example language").selectOption("zh-CN");
  await expect(page.getByText("你好，Alex。")).toBeVisible();
  await page.getByLabel("Increase message count").click();
  await expect(page.getByText("4 条新消息")).toBeVisible();
  await page.getByRole("button", { name: "Code", exact: true }).click();
  await expect(page.locator(".demo-code")).toContainText("locale: 'zh-CN'");
  await expect(page.locator(".demo-code .tok-keyword").first()).toBeVisible();
  // Token types must be colored differently, not flattened to one grey.
  const tokenColors = await page
    .locator(".demo-code span[class^='tok-']")
    .evaluateAll((elements) => [
      ...new Set(elements.map((el) => getComputedStyle(el).color)),
    ]);
  expect(tokenColors.length).toBeGreaterThan(1);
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
    page.getByRole("heading", { name: /用 create-intl/ }),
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
  await expect(page).toHaveURL(
    /\/create-intl\/zh-cn\/docs\/getting-started\/$/,
  );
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
  await expect(
    page.getByRole("button", { name: "Clicked 1 time" }),
  ).toBeVisible();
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
  // A grayscale filter would keep the spans visible while removing highlighting.
  expect(await highlighted.evaluate((el) => getComputedStyle(el).filter)).toBe(
    "none",
  );
  await expect(highlighted).toContainText("npm install create-intl react-intl@^7.1.14");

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
    "npm install create-intl react-intl@^7.1.14",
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
    for (const url of links)
      expect((await request.get(url)).status()).toBe(200);
    const assets = await page
      .locator('script[src],link[rel="stylesheet"],link[rel="icon"]')
      .evaluateAll((elements) =>
        elements.map(
          (element) =>
            element.getAttribute("src") || element.getAttribute("href")!,
        ),
      );
    for (const url of assets)
      expect((await request.get(url)).status()).toBe(200);
  }
});

test("narrow home keeps controls and localized calls in view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const path of ["./", "./zh-cn/"]) {
    await page.goto(path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    await expect(page.locator(".language-switch")).toHaveText(
      path === "./" ? "简体中文" : "English",
    );
    await page.locator(".demo-count button").last().click();
    await expect(page.locator(".demo-result")).toContainText(
      "intl('items', { count: 4 })",
    );
    await page.locator(".demo-tabs button").last().click();
    await expect(page.locator(".demo-code")).toContainText("count: 4");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  }
});

test("compact document outline jumps to the selected section", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("./docs/api/create-intl/");
  await page.locator(".compact-toc summary").click({ timeout: 3000 });
  const link = page.locator(".compact-toc a").last();
  const hash = await link.getAttribute("href");
  await link.click();
  expect(new URL(page.url()).hash).toBe(hash);
});

test("keyboard and reduced motion work when clipboard access fails", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const copy = page.locator(".install button");
  await copy.focus();
  expect(await copy.evaluate((e) => getComputedStyle(e).outlineStyle)).not.toBe(
    "none",
  );
  expect(
    await copy.evaluate((e) => getComputedStyle(e).transitionDuration),
  ).toBe("0s");
  await page.keyboard.press("Enter");
  await expect(copy).toHaveText("Copy manually");
  await page.locator(".comparison summary").focus();
  await page.keyboard.press("Space");
  await expect(page.locator(".comparison details code")).toContainText(
    "createIntl",
  );
});

test("guide examples render and respond to input", async ({ page }) => {
  await page.goto("./docs/getting-started/");
  await expect(page.locator(".example")).toHaveText(/Hello, Alex!.*en/);
  await page.goto("./docs/guides/plurals/");
  await page.getByLabel("Photo count").selectOption("1");
  await expect(page.locator(".example output").first()).toHaveText("1 photo");
  await page.goto("./docs/guides/plain-text/");
  await page.getByLabel("Category").selectOption("movies");
  await expect(page.getByPlaceholder("Search movies")).toBeVisible();
  await page.goto("./zh-cn/docs/guides/formatting/");
  await page.getByLabel("Time zone").selectOption("Asia/Shanghai");
  await expect(page.locator(".example output").first()).toContainText("19日");
  await page.goto("./zh-cn/docs/guides/numbers/");
  await page.getByLabel("Locale", { exact: true }).selectOption("de-DE");
  await expect(page.locator(".example output").last()).toContainText("1.280,50");
  await page.goto("./docs/guides/locale-switching/");
  await page.locator(".example button").click();
  await expect(page.locator(".example")).toContainText("你好！");
  await expect(page.locator(".example small")).toHaveText("zh-CN");
});

test("docs reading layout tracks the active section and keeps copy visible", async ({ page, isMobile }) => {
  await page.goto("./docs/api/formatting/");
  const width = await page.locator("main").evaluate(el => el.clientWidth);
  const row = page.locator("table tr").first();
  expect(Math.abs((await row.boundingBox())!.width - width)).toBeLessThanOrEqual(1);

  await page.goto("./docs/guides/plurals/");
  const block = page.locator("pre").filter({ hasText: "offset:1" }).first();
  const button = block.locator("button");
  const left = () => button.evaluate(el => el.getBoundingClientRect().left);
  const before = await left();
  const distance = await block.locator("code").evaluate(code => {
    code.scrollLeft = 180;
    return code.scrollLeft;
  });
  expect(distance).toBeGreaterThan(0);
  await expect(block).toHaveCSS("padding", "0px");
  expect(await left()).toBe(before);

  if (!isMobile) {
    const current = page.locator(".toc [aria-current=location]");
    const headings = page.locator("main h2");
    await expect(current).toHaveText(await headings.first().innerText());
    await headings.nth(1).evaluate(el => el.scrollIntoView());
    await expect(current).toHaveText(await headings.nth(1).innerText());
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(current).toHaveText(await headings.last().innerText());
  }
});

test.describe("Playground", () => {
  // Chromium divides sandboxed frame dimensions by the emulated pixel ratio.
  test.use({ deviceScaleFactor: 1 });

  test("editable playground previews TSX, recovers and resets", async ({ page, isMobile }) => {
    await page.goto("./zh-cn/docs/examples/playground/");
    const editor = page.getByLabel("编辑代码");
    const preview = page.frameLocator("iframe[title='实时预览']");
    await expect(editor).toBeVisible({ timeout: 2000 });
    await expect(preview.locator("body")).toContainText("你好，Alex");
    const source = await editor.inputValue();
    await editor.fill(source.replace("Alex", "Ada"));
    await expect(preview.locator("body")).toContainText("你好，Ada");
    await editor.fill("const =");
    await expect(preview.getByRole("alert")).toBeVisible();
    await page.getByRole("button", { name: "重置代码" }).click();
    await expect(preview.locator("body")).toContainText("你好，Alex");
    await page.getByLabel("选择示例").selectOption("rich");
    await page.locator("iframe").scrollIntoViewIfNeeded();
    const counter = preview.getByRole("button", { name: "点击了 0 次" });
    if (isMobile) await counter.tap();
    else await counter.click();
    await expect(preview.getByText("点击了 1 次")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  });

  test("editable playground preserves drafts across all examples", async ({ page }) => {
    await page.goto("./docs/examples/playground/");
    const editor = page.getByLabel("Edit code");
    const preview = page.frameLocator("iframe");
    await expect(preview.locator("body")).toContainText("Hello, Alex");
    await editor.fill('export default () => <b>{window.origin}</b>');
    await expect(preview.locator("b")).toHaveText("null");
    const picker = page.getByLabel("Choose example");
    for (const [id, value] of Object.entries({
      rich: "Clicked 0 times", toggle: "Hello!", photos: "3 photos",
      order: "2026", price: "1,280", search: "books", greeting: "Hello, Alex!",
      overview: "null",
    })) {
      await picker.selectOption(id);
      await expect(preview.locator("#root")).toContainText(value);
    }
  });
});

test("Playground highlights edited TSX in both themes", async ({ page }) => {
  await page.goto("./docs/examples/playground/");
  const editor = page.getByLabel("Edit code");
  const layer = page.locator(".playground-highlight");
  await expect(layer).toBeVisible({ timeout: 3000 });
  await editor.fill('const title: string = "Ada";\nexport default () => <b>{title}</b>');
  const keyword = layer.getByText("const", { exact: true });
  const literal = layer.locator("span").filter({ hasText: "Ada" }).first();
  const color = (element: typeof keyword) => element.evaluate(el => getComputedStyle(el).color);
  await expect(keyword).toBeVisible();
  const initial = await color(keyword);
  expect(await color(literal)).not.toBe(initial);
  await page.locator(".theme-toggle").click();
  await expect.poll(() => color(keyword)).not.toBe(initial);
  await expect(page.frameLocator("iframe").locator("b")).toHaveText("Ada");
});
