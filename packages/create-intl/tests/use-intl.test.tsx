import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { IntlProvider } from "react-intl";
import { createIntl, useIntl } from "../src";

function Label() {
  const { locale, formatMessage } = useIntl();
  return (
    <p>
      {locale} {formatMessage({ id: "hello" })}
    </p>
  );
}

test("uses the closest instance and updates when its snapshot changes", () => {
  const outer = createIntl({ messages: { hello: "Hello" } });
  const inner = createIntl({ locale: "fr", messages: { hello: "Bonjour" } });
  const Inner = inner.withProvider()(Label);
  const App = outer.withProvider()(() => (
    <>
      <Label />
      <Inner />
    </>
  ));
  render(<App />);
  expect(screen.getByText("fr Bonjour")).toBeInTheDocument();
  act(() => {
    inner.setLocale("zh");
    inner.setMessages({ hello: "你好" });
  });
  expect(screen.getByText("zh 你好")).toBeInTheDocument();
  expect(screen.getByText("en Hello")).toBeInTheDocument();
});

test("requires a create-intl provider even inside a native provider", () => {
  expect(() =>
    renderToString(
      <IntlProvider locale="en">
        <Label />
      </IntlProvider>,
    ),
  ).toThrow("intl.withProvider");
});

test("withProvider supports server rendering and the latest error handler", () => {
  const intl = createIntl({ timeZone: "UTC" });
  const Wrapped = intl.withProvider({ locale: "en" })(Label);
  const onError = jest.fn();
  intl.onError(onError);
  expect(renderToString(<Wrapped />)).toContain("hello");
  expect(onError).toHaveBeenCalledWith(
    expect.objectContaining({ code: "FORMAT_ERROR" }),
  );
});
