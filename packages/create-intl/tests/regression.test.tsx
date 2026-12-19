import { renderToStaticMarkup } from "react-dom/server";
import { act, render, screen } from "@testing-library/react";
import createIntl from "../src/create-intl";

test("formats ICU branches containing HTML without falling back", () => {
  const onError = jest.fn();
  const intl = createIntl({
    onError,
    messages: {
      items: "{n, plural, one {<b># item</b>} other {<b># items</b>}}",
    },
  });
  render(intl.html("items", { n: 3 }));
  expect(screen.getByText("3 items").tagName).toBe("B");
  expect(onError).not.toHaveBeenCalled();
});

test("keeps interpolated markup as literal text", () => {
  const intl = createIntl({ messages: { hello: "<strong>{name}</strong>" } });
  const { container } = render(intl.html("hello", { name: "<img src=x onerror=alert(1)>" }));
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
});

test("retains empty messages", () => {
  const onError = jest.fn();
  const intl = createIntl({ onError, messages: { empty: "" } });
  expect(intl.formatMessage("empty")).toBe("");
  const { container } = render(intl.html("empty"));
  expect(container.textContent).toBe("");
  expect(onError).not.toHaveBeenCalled();
});

test("updates standalone elements on the next render", () => {
  const intl = createIntl({ locale: "en", messages: { hello: "Hello" } });
  const { rerender } = render(intl("hello"));
  act(() => {
    intl.setMessages({ hello: "你好" });
    intl.setLocale("zh");
  });
  expect(screen.getByText("Hello")).toBeInTheDocument();
  rerender(intl("hello"));
  expect(screen.getByText("你好")).toBeInTheDocument();
});

test("native, ICU, React and HTML use the same named formats and instance zone", () => {
  for (const timeZone of ["Pacific/Honolulu", "Asia/Tokyo"]) {
    const options = {
      locale: "en-US",
      timeZone,
      formats: {
        date: { day: { day: "numeric" } },
        time: { clock: { hour: "numeric" } },
        number: { rate: { style: "percent" } },
      },
      messages: { sample: "{d,date,day} / {d,time,clock} / {n,number,rate}" },
    } as const;
    const intl = createIntl(options);
    const values = { d: 0, n: 0.25 };
    const expected = [
      renderToStaticMarkup(intl.date(0, { format: "day" })),
      new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric" }).format(0),
      "25%",
    ].join(" / ");
    expect(intl.formatMessage("sample", values)).toBe(expected);
    expect(renderToStaticMarkup(intl("sample", values))).toBe(expected);
    expect(renderToStaticMarkup(intl.html("sample", values))).toBe(expected);
  }
});

test("ICU default dates, skeletons and explicit zones respect precedence", () => {
  const intl = createIntl({
    locale: "en-US",
    timeZone: "Pacific/Honolulu",
    messages: { day: "{d,date}", skeleton: "{d,date,::yyyyMMdd}", utc: "{d,date,utc}" },
    formats: { date: { utc: { timeZone: "UTC", year: "numeric" } } },
  });
  expect(intl.formatMessage("day", { d: 0 })).toBe(renderToStaticMarkup(intl.date(0)));
  expect(intl.formatMessage("skeleton", { d: 0 })).toBe("12/31/1969");
  expect(intl.formatMessage("utc", { d: 0 })).toBe("1970");
  expect(renderToStaticMarkup(intl.date(0, { format: "utc", timeZone: "Pacific/Honolulu" }))).toBe(
    "1969",
  );
});

test("a failed provider configuration leaves the prior language and catalog intact", () => {
  const intl = createIntl({ locale: "fr", messages: { hello: "Bonjour" } });
  expect(() =>
    intl.withProvider({ locale: "en", messages: { bad: 42 } as unknown as Record<string, string> }),
  ).toThrow(TypeError);
  expect(intl.getLocale()).toBe("fr");
  expect(intl.formatMessage("hello")).toBe("Bonjour");
});

test("set applies validated changes together and preserves omitted settings", () => {
  const onError = jest.fn();
  const intl = createIntl({ messages: { old: "Old" }, onError });
  expect(() => intl.set({ locale: "fr", messages: { bad: 42 } as never })).toThrow(TypeError);
  expect(intl.getLocale()).toBe("en");
  expect(intl.getMessages()).toEqual({ old: "Old" });
  intl.set({ locale: "fr", messages: { hello: "Bonjour" } });
  expect(intl.getLocale()).toBe("fr");
  intl.formatMessage("missing");
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: "MISSING_MESSAGE" }));
  expect(renderToStaticMarkup(intl("hello"))).toBe("Bonjour");
  expect(intl.getMessage("old")).toBe("old");
});

test("addMessages merges validated overrides and getMessages returns a frozen snapshot", () => {
  const intl = createIntl({ messages: { a: "A", b: "B" } });
  const before = intl.getMessages();
  expect(Object.isFrozen(before)).toBe(true);
  intl.addMessages({ b: "New", c: "C" });
  expect(() => intl.addMessages({ a: null } as never)).toThrow(TypeError);
  expect(before).toEqual({ a: "A", b: "B" });
  expect(intl.getMessages()).toEqual({ a: "A", b: "New", c: "C" });
});

test("all formatting paths share missing and empty message handling", () => {
  const onError = jest.fn();
  const intl = createIntl({ messages: { blank: "" }, onError });
  expect(renderToStaticMarkup(intl("blank"))).toBe("");
  expect(onError).not.toHaveBeenCalled();
  intl.set({ fallbackOnEmptyString: true });
  for (const key of ["blank", "missing"]) {
    expect(intl.formatMessage(key)).toBe(key);
    expect(renderToStaticMarkup(intl(key))).toBe(key);
    expect(renderToStaticMarkup(intl.html(key))).toBe(key);
  }
  expect(onError).toHaveBeenCalledTimes(6);
  for (const [error] of onError.mock.calls) expect(error.code).toBe("MISSING_MESSAGE");
  expect(intl.getMessage("blank")).toBe("");
});

test("instances expose only the setter for error handlers", () => {
  const intl = createIntl();
  expect(intl).not.toHaveProperty("getErrorHandler");
  const handler = jest.fn();
  intl.onError(handler);
  intl.formatMessage("missing");
  expect(handler).toHaveBeenCalledTimes(1);
});
