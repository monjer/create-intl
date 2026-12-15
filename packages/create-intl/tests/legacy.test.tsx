/**
 * @jest-environment jsdom
 */
import type React from "react";
import { render, screen } from "@testing-library/react";
import createIntl, {
  type IntlError,
  type IntlErrorHandler,
} from "../src/create-intl";

// Mock Button Component for testing React component interpolation
const MockButton: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <button data-testid="mock-button">{children || "Click me"}</button>
);

describe("createIntl", () => {
  describe("basic functionality", () => {
    it("should create intl instance with default options", () => {
      const intl = createIntl();
      expect(intl.getLocale()).toBe("en");
    });

    it("should create intl instance with custom locale", () => {
      const intl = createIntl({ locale: "zh-CN" });
      expect(intl.getLocale()).toBe("zh-CN");
    });

    it("should create intl instance with initial messages", () => {
      const intl = createIntl({
        messages: { "hello.world": "Hello World" },
      });
      expect(intl.getMessage("hello.world")).toBe("Hello World");
    });

    it("should allow setting messages after creation", () => {
      const intl = createIntl();
      intl.setMessages({ "test.key": "Test Value" });
      expect(intl.getMessage("test.key")).toBe("Test Value");
    });

    it("should allow changing locale", () => {
      const intl = createIntl({ locale: "en" });
      intl.setLocale("zh-CN");
      expect(intl.getLocale()).toBe("zh-CN");
    });
  });

  describe("intl.html - basic interpolation", () => {
    it("should render simple message", () => {
      const intl = createIntl({
        messages: { "simple.message": "Hello World" },
      });
      render(intl.html("simple.message"));
      expect(screen.getByText("Hello World")).toBeInTheDocument();
    });

    it("should interpolate string values", () => {
      const intl = createIntl({
        messages: { greeting: "Hello, {name}!" },
      });
      render(intl.html("greeting", { name: "John" }));
      expect(screen.getByText("Hello, John!")).toBeInTheDocument();
    });

    it("should interpolate number values", () => {
      const intl = createIntl({
        messages: { "count.message": "You have {count} items" },
      });
      render(intl.html("count.message", { count: 42 }));
      expect(screen.getByText("You have 42 items")).toBeInTheDocument();
    });

    it("should interpolate multiple values", () => {
      const intl = createIntl({
        messages: { "multi.values": "{name} has {count} {item}" },
      });
      render(
        intl.html("multi.values", { name: "Alice", count: 5, item: "apples" }),
      );
      expect(screen.getByText("Alice has 5 apples")).toBeInTheDocument();
    });
  });

  describe("intl.html - HTML rendering", () => {
    it("should render HTML tags", () => {
      const intl = createIntl({
        messages: { "html.bold": "This is <strong>bold</strong> text" },
      });
      const { container } = render(intl.html("html.bold"));
      expect(container.querySelector("strong")).toBeInTheDocument();
      expect(container.querySelector("strong")?.textContent).toBe("bold");
    });

    it("should render nested HTML", () => {
      const intl = createIntl({
        messages: {
          "html.nested": "<div><p>Nested <em>content</em></p></div>",
        },
      });
      const { container } = render(intl.html("html.nested"));
      expect(container.querySelector("div > p > em")).toBeInTheDocument();
    });

    it("should add rel attribute to target=_blank links", () => {
      const intl = createIntl({
        messages: {
          "html.link": '<a href="https://example.com" target="_blank">Link</a>',
        },
      });
      const { container } = render(intl.html("html.link"));
      const link = container.querySelector("a");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("should preserve existing rel attribute", () => {
      const intl = createIntl({
        messages: {
          "html.link.rel":
            '<a href="https://example.com" target="_blank" rel="author">Link</a>',
        },
      });
      const { container } = render(intl.html("html.link.rel"));
      const link = container.querySelector("a");
      expect(link).toHaveAttribute("rel", "author noopener noreferrer");
    });

    it("should render HTML with interpolated values", () => {
      const intl = createIntl({
        messages: {
          "html.interpolate": "<p>Hello, <strong>{name}</strong>!</p>",
        },
      });
      const { container } = render(
        intl.html("html.interpolate", { name: "World" }),
      );
      expect(container.querySelector("strong")?.textContent).toBe("World");
    });
  });

  describe("intl.html - React component interpolation", () => {
    it("should render React component as value", () => {
      const intl = createIntl({
        messages: { "react.component": "Click here: {button}" },
      });
      render(intl.html("react.component", { button: <MockButton /> }));
      expect(screen.getByTestId("mock-button")).toBeInTheDocument();
    });

    it("should render multiple React components", () => {
      const intl = createIntl({
        messages: { "react.multiple": "{btn1} and {btn2}" },
      });
      render(
        intl.html("react.multiple", {
          btn1: <MockButton>First</MockButton>,
          btn2: <MockButton>Second</MockButton>,
        }),
      );
      const buttons = screen.getAllByTestId("mock-button");
      expect(buttons).toHaveLength(2);
    });

    it("should render React component with HTML", () => {
      const intl = createIntl({
        messages: { "react.html": "<div>Wrapper: {component}</div>" },
      });
      const { container } = render(
        intl.html("react.html", { component: <MockButton /> }),
      );
      expect(container.querySelector("div")).toBeInTheDocument();
      expect(screen.getByTestId("mock-button")).toBeInTheDocument();
    });

    it("should handle mixed string, number, and React component values", () => {
      const intl = createIntl({
        messages: { "mixed.values": "{name} clicked {button} {count} times" },
      });
      render(
        intl.html("mixed.values", {
          name: "User",
          button: <MockButton />,
          count: 10,
        }),
      );
      expect(screen.getByText(/User clicked/)).toBeInTheDocument();
      expect(screen.getByTestId("mock-button")).toBeInTheDocument();
      expect(screen.getByText(/10 times/)).toBeInTheDocument();
    });
  });

  describe("intl.html - ICU plural format", () => {
    it("should handle plural =0", () => {
      const intl = createIntl({
        messages: {
          "plural.photos":
            "{count, plural, =0 {No photos} =1 {One photo} other {# photos}}",
        },
      });
      render(intl.html("plural.photos", { count: 0 }));
      expect(screen.getByText("No photos")).toBeInTheDocument();
    });

    it("should handle plural =1", () => {
      const intl = createIntl({
        messages: {
          "plural.photos":
            "{count, plural, =0 {No photos} =1 {One photo} other {# photos}}",
        },
      });
      render(intl.html("plural.photos", { count: 1 }));
      expect(screen.getByText("One photo")).toBeInTheDocument();
    });

    it("should handle plural other with # replacement", () => {
      const intl = createIntl({
        messages: {
          "plural.photos":
            "{count, plural, =0 {No photos} =1 {One photo} other {# photos}}",
        },
      });
      render(intl.html("plural.photos", { count: 5 }));
      expect(screen.getByText("5 photos")).toBeInTheDocument();
    });

    it("should handle plural with HTML", () => {
      const intl = createIntl({
        messages: {
          "plural.html":
            "{count, plural, =0 {<em>No</em> items} other {<strong>#</strong> items}}",
        },
      });
      const { container } = render(intl.html("plural.html", { count: 0 }));
      expect(container.querySelector("em")).toBeInTheDocument();
    });

    it("should handle plural with offset", () => {
      const intl = createIntl({
        messages: {
          "plural.offset":
            "{count, plural, offset:1 =0 {Nobody} =1 {Just {name}} one {# other and {name}} other {# others and {name}}}",
        },
      });
      render(intl.html("plural.offset", { count: 3, name: "Alice" }));
      expect(screen.getByText(/2 others and Alice/)).toBeInTheDocument();
    });
  });

  describe("intl.html - ICU select format", () => {
    it("should handle select male", () => {
      const intl = createIntl({
        messages: {
          "select.gender":
            "{gender, select, male {He} female {She} other {They}} liked this",
        },
      });
      render(intl.html("select.gender", { gender: "male" }));
      expect(screen.getByText("He liked this")).toBeInTheDocument();
    });

    it("should handle select female", () => {
      const intl = createIntl({
        messages: {
          "select.gender":
            "{gender, select, male {He} female {She} other {They}} liked this",
        },
      });
      render(intl.html("select.gender", { gender: "female" }));
      expect(screen.getByText("She liked this")).toBeInTheDocument();
    });

    it("should handle select other (fallback)", () => {
      const intl = createIntl({
        messages: {
          "select.gender":
            "{gender, select, male {He} female {She} other {They}} liked this",
        },
      });
      render(intl.html("select.gender", { gender: "unknown" }));
      expect(screen.getByText("They liked this")).toBeInTheDocument();
    });

    it("should handle select with HTML", () => {
      const intl = createIntl({
        messages: {
          "select.html":
            '{type, select, success {<span class="text-green-500">Success</span>} error {<span class="text-red-500">Error</span>} other {<span>Unknown</span>}}',
        },
      });
      const { container } = render(
        intl.html("select.html", { type: "success" }),
      );
      expect(container.querySelector(".text-green-500")).toBeInTheDocument();
    });
  });

  describe("intl.html - ICU selectordinal format", () => {
    it("should handle selectordinal 1st", () => {
      const intl = createIntl({
        locale: "en",
        messages: {
          "ordinal.place":
            "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",
        },
      });
      render(intl.html("ordinal.place", { place: 1 }));
      expect(screen.getByText("1st place")).toBeInTheDocument();
    });

    it("should handle selectordinal 2nd", () => {
      const intl = createIntl({
        locale: "en",
        messages: {
          "ordinal.place":
            "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",
        },
      });
      render(intl.html("ordinal.place", { place: 2 }));
      expect(screen.getByText("2nd place")).toBeInTheDocument();
    });

    it("should handle selectordinal 3rd", () => {
      const intl = createIntl({
        locale: "en",
        messages: {
          "ordinal.place":
            "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",
        },
      });
      render(intl.html("ordinal.place", { place: 3 }));
      expect(screen.getByText("3rd place")).toBeInTheDocument();
    });

    it("should handle selectordinal 4th and above", () => {
      const intl = createIntl({
        locale: "en",
        messages: {
          "ordinal.place":
            "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",
        },
      });
      render(intl.html("ordinal.place", { place: 4 }));
      expect(screen.getByText("4th place")).toBeInTheDocument();
    });
  });

  describe("intl.html - ICU number format", () => {
    it("should format number with default locale formatting", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "number.basic": "Total: {amount, number}",
        },
      });
      render(intl.html("number.basic", { amount: 1234567.89 }));
      expect(screen.getByText(/1,234,567.89/)).toBeInTheDocument();
    });

    it("should format number as currency", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "number.currency": "Price: {price, number, ::currency/USD}",
        },
      });
      render(intl.html("number.currency", { price: 42.5 }));
      expect(screen.getByText(/\$42\.50/)).toBeInTheDocument();
    });

    it("should format number as percent", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "number.percent": "Progress: {progress, number, ::percent}",
        },
      });
      render(intl.html("number.percent", { progress: 0.75 }));
      expect(screen.getByText(/75%/)).toBeInTheDocument();
    });
  });

  describe("intl.html - ICU date format", () => {
    it("should format date with short style", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "date.short": "Date: {d, date, short}",
        },
      });
      render(intl.html("date.short", { d: new Date("2024-01-15") }));
      expect(screen.getByText(/1\/15\/24/)).toBeInTheDocument();
    });

    it("should format date with long style", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "date.long": "Date: {d, date, long}",
        },
      });
      render(intl.html("date.long", { d: new Date("2024-01-15") }));
      expect(screen.getByText(/January 15, 2024/)).toBeInTheDocument();
    });
  });

  describe("intl.html - ICU time format", () => {
    it("should format time with short style", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "time.short": "Time: {t, time, short}",
        },
      });
      render(intl.html("time.short", { t: new Date("2024-01-15T14:30:00") }));
      expect(screen.getByText(/2:30 PM/)).toBeInTheDocument();
    });
  });

  describe("intl.html - nested ICU formats", () => {
    it("should handle nested plural inside select", () => {
      const intl = createIntl({
        messages: {
          "nested.select.plural":
            "{gender, select, male {{count, plural, =0 {He has no photos} =1 {He has one photo} other {He has # photos}}} female {{count, plural, =0 {She has no photos} =1 {She has one photo} other {She has # photos}}} other {{count, plural, =0 {They have no photos} =1 {They have one photo} other {They have # photos}}}}",
        },
      });
      render(intl.html("nested.select.plural", { gender: "female", count: 5 }));
      expect(screen.getByText("She has 5 photos")).toBeInTheDocument();
    });
  });

  describe("intl.formatMessage - string output", () => {
    it("should return formatted string", () => {
      const intl = createIntl({
        messages: { greeting: "Hello, {name}!" },
      });
      expect(intl.formatMessage("greeting", { name: "World" })).toBe(
        "Hello, World!",
      );
    });

    it("should handle plural format", () => {
      const intl = createIntl({
        messages: {
          items: "{count, plural, =0 {No items} =1 {One item} other {# items}}",
        },
      });
      expect(intl.formatMessage("items", { count: 3 })).toBe("3 items");
    });

    it("should return key for missing message", () => {
      const intl = createIntl();
      expect(intl.formatMessage("missing.key")).toBe("missing.key");
    });
  });

  describe("error handling", () => {
    it("should call onError for missing message", () => {
      const errors: IntlError[] = [];
      const onError: IntlErrorHandler = (error) => errors.push(error);

      const intl = createIntl({ onError });
      render(intl.html("nonexistent.key"));

      expect(errors).toHaveLength(1);
      expect(errors[0].code).toBe("MISSING_MESSAGE");
      expect(errors[0].key).toBe("nonexistent.key");
    });

    it("should call onError for invalid ICU syntax", () => {
      const errors: IntlError[] = [];
      const onError: IntlErrorHandler = (error) => errors.push(error);

      const intl = createIntl({
        onError,
        messages: { "invalid.icu": "{count, plural, invalid syntax}" },
      });
      render(intl.html("invalid.icu", { count: 1 }));

      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].code).toBe("INVALID_ICU_SYNTAX");
    });

    it("should display key when message is missing", () => {
      const intl = createIntl({ onError: () => {} });
      render(intl.html("missing.message.key"));
      expect(screen.getByText("missing.message.key")).toBeInTheDocument();
    });

    it("should allow changing error handler after creation", () => {
      const errors: IntlError[] = [];
      const intl = createIntl();

      intl.onError((error) => errors.push(error));
      render(intl.html("another.missing.key"));

      expect(errors).toHaveLength(1);
      expect(errors[0].code).toBe("MISSING_MESSAGE");
    });

    it("should gracefully degrade on ICU parse error", () => {
      const intl = createIntl({
        onError: () => {},
        messages: { "broken.icu": "Hello {name" }, // Missing closing brace
      });
      render(intl.html("broken.icu", { name: "World" }));
      // Should still render something without crashing
      expect(document.body).toBeInTheDocument();
    });
  });

  describe("locale-specific formatting", () => {
    it("should format numbers according to locale (en-US)", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: { num: "{n, number}" },
      });
      render(intl.html("num", { n: 1234.56 }));
      expect(screen.getByText("1,234.56")).toBeInTheDocument();
    });

    it("should format numbers according to locale (de-DE)", () => {
      const intl = createIntl({
        locale: "de-DE",
        messages: { num: "{n, number}" },
      });
      render(intl.html("num", { n: 1234.56 }));
      expect(screen.getByText("1.234,56")).toBeInTheDocument();
    });

    it("should use correct plural rules for locale (zh-CN)", () => {
      const intl = createIntl({
        locale: "zh-CN",
        messages: {
          "items.zh": "{count, plural, other {# 个项目}}",
        },
      });
      render(intl.html("items.zh", { count: 5 }));
      expect(screen.getByText("5 个项目")).toBeInTheDocument();
    });
  });
});
