import { renderToString } from "react-dom/server";
import { hydrateRoot, type Root } from "react-dom/client";
import { act } from "@testing-library/react";
import { createIntl, useIntl, type IntlConfig } from "../src";
import { renderHook } from "@testing-library/react";

test("useIntl returns the instance with the same string and JSX APIs", () => {
  const intl = createIntl({ messages: { a: "{n, plural, one {one} other {# things}}" } });
  const { result } = renderHook(useIntl, {
    wrapper: intl.withProvider()(({ children }: React.PropsWithChildren) => <>{children}</>),
  });
  expect(result.current).toBe(intl);
  expect(result.current.formatMessage("a", { n: 2 })).toBe("2 things");
  expect(renderToString(result.current.number(1234))).toBe("1,234");
  act(() => intl.setLocale("de"));
  expect(renderToString(result.current.number(1234))).toBe("1.234");
});

test("explicit empty translations and invalid number formats", () => {
  const onError = jest.fn();
  const intl = createIntl({ messages: { blank: "" }, onError });
  expect(intl.formatMessage("blank")).toBe("");
  intl.set({ fallbackOnEmptyString: true });
  expect(renderToString(intl("blank"))).toBe("blank");
  intl.withProvider({ locale: "en", fallbackOnEmptyString: false });
  expect(renderToString(intl("blank"))).toBe("");
  expect(renderToString(intl.number(123, { style: "currency" }))).toBe("123");
  expect(onError).toHaveBeenCalledTimes(2);
});

test("missing messages and named formats display their keys", () => {
  const onError = jest.fn();
  const intl = createIntl({ onError });
  expect(intl.formatMessage("settings.title")).toBe("settings.title");
  expect(renderToString(intl.number(123, { format: "price" }))).toBe("price");
  expect(renderToString(intl.date(0, { format: "shortDate" }))).toBe("shortDate");
  expect(onError.mock.calls.map(([error]) => error.code)).toEqual([
    "MISSING_MESSAGE",
    "FORMAT_ERROR",
    "FORMAT_ERROR",
  ]);
});

test("custom text components and rich tags render safely", () => {
  const config: IntlConfig = { locale: "fr", textComponent: "div" };
  const c = createIntl(config);
  c.set({ defaultRichTextElements: { b: (chunks) => <i>{chunks}</i> } });
  c.withProvider({ messages: { tag: "<b>bold</b>" } });
  expect(c.getLocale()).toBe("fr");
  expect(renderToString(c("tag"))).toBe("<div><i>bold</i></div>");
  c.withProvider({ textComponent: "span" });
  expect(renderToString(c("tag"))).toBe("<span><i>bold</i></span>");
  expect(renderToString(c("tag", { b: (chunks) => <strong>{chunks}</strong> }))).toBe(
    "<span><strong>bold</strong></span>",
  );
});

test("hydrates a request-local provider and updates after hydration", async () => {
  const options = { messages: { a: "hello" } };
  const Label = () => <p>{useIntl().formatMessage("a")}</p>;
  const ServerApp = createIntl(options).withProvider()(Label);
  const c = createIntl(options);
  const App = c.withProvider()(Label);
  const container = document.createElement("div");
  container.innerHTML = renderToString(<ServerApp />);
  const errors = jest.fn();
  let root!: Root;
  await act(async () => {
    root = hydrateRoot(container, <App />, { onRecoverableError: errors });
  });
  expect(container.textContent).toBe("hello");
  act(() => c.setMessages({ a: "updated" }));

  expect(container.textContent).toBe("hello");
  act(() => root.render(<App />));
  expect(container.textContent).toBe("updated");
  expect(errors).not.toHaveBeenCalled();
  act(() => root.unmount());
});
