import { render, screen } from "@testing-library/react";
import createIntl from "../src/create-intl";

test("removes unsafe tags, event attributes, styles and protocols", () => {
  const intl = createIntl({
    messages: {
      html: '<script>alert(1)</script><iframe src="https://example.com"></iframe><style>untrusted stylesheet</style><a href="javascript:alert(1)" onclick="alert(1)" style="color:red" class="link">Link</a>',
    },
    onError: () => {},
  });
  const { container } = render(intl.html("html"));
  expect(container.querySelector("script,iframe,style")).toBeNull();
  const link = screen.getByText("Link");
  expect(link).not.toHaveAttribute("href");
  expect(link).not.toHaveAttribute("onclick");
  expect(link).not.toHaveAttribute("style");
  expect(link).toHaveClass("link");
});

test.each([
  "javascript:alert(1)",
  "java\nscript:alert(1)",
  "data:text/html,hello",
  "vbscript:msgbox(1)",
])("blocks URL %s", (href) => {
  const intl = createIntl({ messages: { link: '<a href="{href}">Link</a>' } });
  render(intl.html("link", { href }));
  expect(screen.getByText("Link")).not.toHaveAttribute("href");
});

test.each([
  "https://example.com",
  "/docs/start",
  "#intro",
  "mailto:hello@example.com",
  "tel:123",
])("allows URL %s", (href) => {
  const intl = createIntl({
    messages: { link: '<a href="{href}" title="Help" rel="author">Link</a>' },
  });
  render(intl.html("link", { href }));
  expect(screen.getByRole("link")).toHaveAttribute("href", href);
  expect(screen.getByRole("link")).toHaveAttribute("rel", "author");
});

test.each([
  "JAVASCRIPT:alert(1)",
  "JaVaScRiPt:alert(1)",
  "&#106;avascript:alert(1)",
  "&#x6a;avascript:alert(1)",
  "java\tscript:alert(1)",
  "java\rscript:alert(1)",
  "java\u2028script:alert(1)",
  "java\u00a0script:alert(1)",
  "java\u200bscript:alert(1)",
  "\u202ejavascript:alert(1)",
  "\ufeffjavascript:alert(1)",
])("blocks scheme bypass %s", (href) => {
  const intl = createIntl({ messages: { link: '<a href="{href}">Link</a>' } });
  render(intl.html("link", { href }));
  expect(screen.getByText("Link")).not.toHaveAttribute("href");
});

test.each(["HTTPS://example.com", "MailTo:hello@example.com"])(
  "allows uppercase scheme %s",
  (href) => {
    const intl = createIntl({
      messages: { link: '<a href="{href}">Link</a>' },
    });
    render(intl.html("link", { href }));
    expect(screen.getByRole("link")).toHaveAttribute("href", href);
  },
);

test("accepts a long https URL without hanging", () => {
  const href = `https://example.com/${"a".repeat(2048)}`;
  const intl = createIntl({ messages: { link: '<a href="{href}">Link</a>' } });
  render(intl.html("link", { href }));
  expect(screen.getByRole("link")).toHaveAttribute("href", href);
});

test("quotes in interpolated attributes cannot create attributes", () => {
  const intl = createIntl({
    messages: { link: '<a title="{title}">Link</a>' },
  });
  render(intl.html("link", { title: '" onclick="alert(1)' }));
  expect(screen.getByText("Link")).toHaveAttribute(
    "title",
    '" onclick="alert(1)',
  );
  expect(screen.getByText("Link")).not.toHaveAttribute("onclick");
});

test("malformed ICU is returned as text without parsing HTML", () => {
  const intl = createIntl({
    messages: { broken: '<img src="x">{name' },
    onError: () => {},
  });
  const { container } = render(intl.html("broken"));
  expect(container.querySelector("img")).toBeNull();
  expect(container.textContent).toBe('<img src="x">{name');
});
