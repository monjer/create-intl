import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createIntl, useIntl } from "../src";

function Label() {
  const intl = useIntl();
  return (
    <p>
      {intl.getLocale()} {intl("hello")}
    </p>
  );
}

test("uses the closest instance and updates on the next render", () => {
  const outer = createIntl({ messages: { hello: "Hello" } });
  const inner = createIntl({ locale: "fr", messages: { hello: "Bonjour" } });
  const Inner = inner.withProvider()(Label);
  const App = outer.withProvider()(() => (
    <>
      <Label />
      <Inner />
    </>
  ));
  const { rerender } = render(<App />);
  expect(screen.getByText("fr Bonjour")).toBeInTheDocument();
  act(() => {
    inner.setLocale("zh");
    inner.setMessages({ hello: "你好" });
  });
  expect(screen.getByText("fr Bonjour")).toBeInTheDocument();
  rerender(<App />);
  expect(screen.getByText("zh 你好")).toBeInTheDocument();
  expect(screen.getByText("en Hello")).toBeInTheDocument();
});

test("requires a create-intl provider", () => {
  expect(() => renderToString(<Label />)).toThrow("intl.withProvider");
});

test("withProvider supports server rendering and the latest error handler", () => {
  const intl = createIntl({ timeZone: "UTC" });
  const Wrapped = intl.withProvider({ locale: "en" })(Label);
  const onError = jest.fn();
  intl.onError(onError);
  expect(renderToString(<Wrapped />)).toContain("hello");
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: "MISSING_MESSAGE" }));
});

test("formatMessage is the only format-prefixed method", () => {
  expect(Object.keys(createIntl()).filter((key) => key.startsWith("format"))).toEqual([
    "formatMessage",
  ]);
});

test("nested provider overrides stay local and follow prop changes", () => {
  const intl = createIntl({ messages: { hello: "Hello" } });
  const view = (hello: string) => (
    <intl.Provider>
      <Label />
      <intl.Provider locale="fr" messages={{ hello }}>
        <Label />
        <intl.Provider locale="fr-CA">
          <Label />
        </intl.Provider>
      </intl.Provider>
    </intl.Provider>
  );
  const { rerender } = render(view("Bonjour"));
  expect(screen.getByText("fr Bonjour")).toBeInTheDocument();
  expect(screen.getByText("fr-CA Bonjour")).toBeInTheDocument();
  rerender(view("Salut"));
  expect(screen.getByText("fr Salut")).toBeInTheDocument();
  expect(screen.getByText("en Hello")).toBeInTheDocument();
  expect(intl.getLocale()).toBe("en");
  expect(intl.getMessage("hello")).toBe("Hello");
  act(() => intl.set({ locale: "de", messages: { hello: "Hallo" } }));
  expect(screen.getByText("en Hello")).toBeInTheDocument();
  rerender(view("Salut"));
  expect(screen.getByText("de Hallo")).toBeInTheDocument();
  expect(screen.getByText("fr-CA Salut")).toBeInTheDocument();
});

test("standalone HTML, numbers and dates wait for a render", () => {
  const intl = createIntl({ messages: { hello: "<b>Hello</b>" }, timeZone: "UTC" });
  const view = () => (
    <>
      {intl.html("hello")}|{intl.number(1234)}|{intl.date(0, { year: "numeric" })}
    </>
  );
  const { container, rerender } = render(view());
  expect(container.textContent).toBe("Hello|1,234|1970");
  act(() =>
    intl.set({ locale: "de", timeZone: "America/New_York", messages: { hello: "<b>Hallo</b>" } }),
  );
  expect(container.textContent).toBe("Hello|1,234|1970");
  rerender(view());
  expect(container.textContent).toBe("Hallo|1.234|1969");
  act(() => intl.addMessages({ hello: "Guten Tag" }));
  expect(container.textContent).toBe("Hallo|1.234|1969");
  rerender(view());
  expect(container.textContent).toBe("Guten Tag|1.234|1969");
});
