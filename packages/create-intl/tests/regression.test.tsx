import { act, render, screen } from "@testing-library/react";
import { IntlProvider } from "react-intl";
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
  const { container } = render(
    intl.html("hello", { name: "<img src=x onerror=alert(1)>" }),
  );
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

test("updates existing elements after changing the instance", () => {
  const intl = createIntl({ locale: "en", messages: { hello: "Hello" } });
  render(<IntlProvider locale="en">{intl("hello")}</IntlProvider>);
  act(() => {
    intl.setMessages({ hello: "你好" });
    intl.setLocale("zh");
  });
  expect(screen.getByText("你好")).toBeInTheDocument();
});
