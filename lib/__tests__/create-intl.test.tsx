/**
 * @jest-environment jsdom
 */
import type React from "react"
import { render, screen } from "@testing-library/react"
import createIntl, { type IntlError, type IntlErrorHandler } from "../create-intl"

// Mock Button Component for testing React component interpolation
const MockButton: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <button data-testid="mock-button">{children || "Click me"}</button>
)

describe("createIntl", () => {
  describe("basic functionality", () => {
    it("should create intl instance with default options", () => {
      const intl = createIntl()
      expect(intl.getLocale()).toBe("en")
    })

    it("should create intl instance with custom locale", () => {
      const intl = createIntl({ locale: "zh-CN" })
      expect(intl.getLocale()).toBe("zh-CN")
    })

    it("should create intl instance with initial messages", () => {
      const intl = createIntl({
        messages: { "hello.world": "Hello World" },
      })
      expect(intl.getMessage("hello.world")).toBe("Hello World")
    })

    it("should allow setting messages after creation", () => {
      const intl = createIntl()
      intl.setMessages({ "test.key": "Test Value" })
      expect(intl.getMessage("test.key")).toBe("Test Value")
    })

    it("should allow changing locale", () => {
      const intl = createIntl({ locale: "en" })
      intl.setLocale("zh-CN")
      expect(intl.getLocale()).toBe("zh-CN")
    })
  })

  describe("intl.html - basic interpolation", () => {
    it("should render simple message", () => {
      const intl = createIntl({
        messages: { "simple.message": "Hello World" },
      })
      render(intl.html("simple.message"))
      expect(screen.getByText("Hello World")).toBeInTheDocument()
    })

    it("should interpolate string values", () => {
      const intl = createIntl({
        messages: { greeting: "Hello, {name}!" },
      })
      render(intl.html("greeting", { name: "John" }))
      expect(screen.getByText("Hello, John!")).toBeInTheDocument()
    })

    it("should interpolate number values", () => {
      const intl = createIntl({
        messages: { "count.message": "You have {count} items" },
      })
      render(intl.html("count.message", { count: 42 }))
      expect(screen.getByText("You have 42 items")).toBeInTheDocument()
    })

    it("should interpolate multiple values", () => {
      const intl = createIntl({
        messages: { "multi.values": "{name} has {count} {item}" },
      })
      render(intl.html("multi.values", { name: "Alice", count: 5, item: "apples" }))
      expect(screen.getByText("Alice has 5 apples")).toBeInTheDocument()
    })
  })

  describe("intl.html - HTML rendering", () => {
    it("should render HTML tags", () => {
      const intl = createIntl({
        messages: { "html.bold": "This is <strong>bold</strong> text" },
      })
      const { container } = render(intl.html("html.bold"))
      expect(container.querySelector("strong")).toBeInTheDocument()
      expect(container.querySelector("strong")?.textContent).toBe("bold")
    })

    it("should render nested HTML", () => {
      const intl = createIntl({
        messages: { "html.nested": "<div><p>Nested <em>content</em></p></div>" },
      })
      const { container } = render(intl.html("html.nested"))
      expect(container.querySelector("div > p > em")).toBeInTheDocument()
    })

    it("should add rel attribute to target=_blank links", () => {
      const intl = createIntl({
        messages: { "html.link": '<a href="https://example.com" target="_blank">Link</a>' },
      })
      const { container } = render(intl.html("html.link"))
      const link = container.querySelector("a")
      expect(link).toHaveAttribute("rel", "noopener noreferrer")
    })

    it("should preserve existing rel attribute", () => {
      const intl = createIntl({
        messages: { "html.link.rel": '<a href="https://example.com" target="_blank" rel="author">Link</a>' },
      })
      const { container } = render(intl.html("html.link.rel"))
      const link = container.querySelector("a")
      expect(link).toHaveAttribute("rel", "author")
    })

    it("should render HTML with interpolated values", () => {
      const intl = createIntl({
        messages: { "html.interpolate": "<p>Hello, <strong>{name}</strong>!</p>" },
      })
      const { container } = render(intl.html("html.interpolate", { name: "World" }))
      expect(container.querySelector("strong")?.textContent).toBe("World")
    })
  })

  describe("intl.html - React component interpolation", () => {
    it("should render React component as value", () => {
      const intl = createIntl({
        messages: { "react.component": "Click here: {button}" },
      })
      render(intl.html("react.component", { button: <MockButton /> }))
      expect(screen.getByTestId("mock-button")).toBeInTheDocument()
    })

    it("should render multiple React components", () => {
      const intl = createIntl({
        messages: { "react.multiple": "{btn1} and {btn2}" },
      })
      render(
        intl.html("react.multiple", {
          btn1: <MockButton>First</MockButton>,
          btn2: <MockButton>Second</MockButton>,
        }),
      )
      const buttons = screen.getAllByTestId("mock-button")
      expect(buttons).toHaveLength(2)
    })

    it("should render React component with HTML", () => {
      const intl = createIntl({
        messages: { "react.html": "<div>Wrapper: {component}</div>" },
      })
      const { container } = render(intl.html("react.html", { component: <MockButton /> }))
      expect(container.querySelector("div")).toBeInTheDocument()
      expect(screen.getByTestId("mock-button")).toBeInTheDocument()
    })

    it("should handle mixed string, number, and React component values", () => {
      const intl = createIntl({
        messages: { "mixed.values": "{name} clicked {button} {count} times" },
      })
      render(
        intl.html("mixed.values", {
          name: "User",
          button: <MockButton />,
          count: 10,
        }),
      )
      expect(screen.getByText(/User clicked/)).toBeInTheDocument()
      expect(screen.getByTestId("mock-button")).toBeInTheDocument()
      expect(screen.getByText(/10 times/)).toBeInTheDocument()
    })
  })

  describe("intl.html - ICU plural format", () => {
    it("should handle plural =0", () => {
      const intl = createIntl({
        messages: {
          "plural.photos": "{count, plural, =0 {No photos} =1 {One photo} other {# photos}}",
        },
      })
      render(intl.html("plural.photos", { count: 0 }))
      expect(screen.getByText("No photos")).toBeInTheDocument()
    })

    it("should handle plural =1", () => {
      const intl = createIntl({
        messages: {
          "plural.photos": "{count, plural, =0 {No photos} =1 {One photo} other {# photos}}",
        },
      })
      render(intl.html("plural.photos", { count: 1 }))
      expect(screen.getByText("One photo")).toBeInTheDocument()
    })

    it("should handle plural other with # replacement", () => {
      const intl = createIntl({
        messages: {
          "plural.photos": "{count, plural, =0 {No photos} =1 {One photo} other {# photos}}",
        },
      })
      render(intl.html("plural.photos", { count: 5 }))
      expect(screen.getByText("5 photos")).toBeInTheDocument()
    })

    it("should handle plural with HTML", () => {
      const intl = createIntl({
        messages: {
          "plural.html": "{count, plural, =0 {<em>No</em> items} other {<strong>#</strong> items}}",
        },
      })
      const { container } = render(intl.html("plural.html", { count: 0 }))
      expect(container.querySelector("em")).toBeInTheDocument()
    })

    it("should handle plural with offset", () => {
      const intl = createIntl({
        messages: {
          "plural.offset":
            "{count, plural, offset:1 =0 {Nobody} =1 {Just {name}} one {# other and {name}} other {# others and {name}}}",
        },
      })
      render(intl.html("plural.offset", { count: 3, name: "Alice" }))
      expect(screen.getByText(/2 others and Alice/)).toBeInTheDocument()
    })
  })

  describe("intl.html - ICU select format", () => {
    it("should handle select male", () => {
      const intl = createIntl({
        messages: {
          "select.gender": "{gender, select, male {He} female {She} other {They}} liked this",
        },
      })
      render(intl.html("select.gender", { gender: "male" }))
      expect(screen.getByText("He liked this")).toBeInTheDocument()
    })

    it("should handle select female", () => {
      const intl = createIntl({
        messages: {
          "select.gender": "{gender, select, male {He} female {She} other {They}} liked this",
        },
      })
      render(intl.html("select.gender", { gender: "female" }))
      expect(screen.getByText("She liked this")).toBeInTheDocument()
    })

    it("should handle select other (fallback)", () => {
      const intl = createIntl({
        messages: {
          "select.gender": "{gender, select, male {He} female {She} other {They}} liked this",
        },
      })
      render(intl.html("select.gender", { gender: "unknown" }))
      expect(screen.getByText("They liked this")).toBeInTheDocument()
    })

    it("should handle select with HTML", () => {
      const intl = createIntl({
        messages: {
          "select.html":
            '{type, select, success {<span class="text-green-500">Success</span>} error {<span class="text-red-500">Error</span>} other {<span>Unknown</span>}}',
        },
      })
      const { container } = render(intl.html("select.html", { type: "success" }))
      expect(container.querySelector(".text-green-500")).toBeInTheDocument()
    })
  })

  describe("intl.html - ICU selectordinal format", () => {
    it("should handle selectordinal 1st", () => {
      const intl = createIntl({
        locale: "en",
        messages: {
          "ordinal.place": "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",
        },
      })
      render(intl.html("ordinal.place", { place: 1 }))
      expect(screen.getByText("1st place")).toBeInTheDocument()
    })

    it("should handle selectordinal 2nd", () => {
      const intl = createIntl({
        locale: "en",
        messages: {
          "ordinal.place": "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",
        },
      })
      render(intl.html("ordinal.place", { place: 2 }))
      expect(screen.getByText("2nd place")).toBeInTheDocument()
    })

    it("should handle selectordinal 3rd", () => {
      const intl = createIntl({
        locale: "en",
        messages: {
          "ordinal.place": "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",
        },
      })
      render(intl.html("ordinal.place", { place: 3 }))
      expect(screen.getByText("3rd place")).toBeInTheDocument()
    })

    it("should handle selectordinal 4th and above", () => {
      const intl = createIntl({
        locale: "en",
        messages: {
          "ordinal.place": "{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} place",
        },
      })
      render(intl.html("ordinal.place", { place: 4 }))
      expect(screen.getByText("4th place")).toBeInTheDocument()
    })
  })

  describe("intl.html - ICU number format", () => {
    it("should format number with default locale formatting", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "number.basic": "Total: {amount, number}",
        },
      })
      render(intl.html("number.basic", { amount: 1234567.89 }))
      expect(screen.getByText(/1,234,567.89/)).toBeInTheDocument()
    })

    it("should format number as currency", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "number.currency": "Price: {price, number, ::currency/USD}",
        },
      })
      render(intl.html("number.currency", { price: 42.5 }))
      expect(screen.getByText(/\$42\.50/)).toBeInTheDocument()
    })

    it("should format number as percent", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "number.percent": "Progress: {progress, number, ::percent}",
        },
      })
      render(intl.html("number.percent", { progress: 0.75 }))
      expect(screen.getByText(/75%/)).toBeInTheDocument()
    })
  })

  describe("intl.html - ICU date format", () => {
    it("should format date with short style", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "date.short": "Date: {d, date, short}",
        },
      })
      render(intl.html("date.short", { d: new Date("2024-01-15") }))
      expect(screen.getByText(/1\/15\/24/)).toBeInTheDocument()
    })

    it("should format date with long style", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "date.long": "Date: {d, date, long}",
        },
      })
      render(intl.html("date.long", { d: new Date("2024-01-15") }))
      expect(screen.getByText(/January 15, 2024/)).toBeInTheDocument()
    })
  })

  describe("intl.html - ICU time format", () => {
    it("should format time with short style", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: {
          "time.short": "Time: {t, time, short}",
        },
      })
      render(intl.html("time.short", { t: new Date("2024-01-15T14:30:00") }))
      expect(screen.getByText(/2:30 PM/)).toBeInTheDocument()
    })
  })

  describe("intl.html - nested ICU formats", () => {
    it("should handle nested plural inside select", () => {
      const intl = createIntl({
        messages: {
          "nested.select.plural":
            "{gender, select, male {{count, plural, =0 {He has no photos} =1 {He has one photo} other {He has # photos}}} female {{count, plural, =0 {She has no photos} =1 {She has one photo} other {She has # photos}}} other {{count, plural, =0 {They have no photos} =1 {They have one photo} other {They have # photos}}}}",
        },
      })
      render(intl.html("nested.select.plural", { gender: "female", count: 5 }))
      expect(screen.getByText("She has 5 photos")).toBeInTheDocument()
    })
  })

  describe("intl.formatMessage - string output", () => {
    it("should return formatted string", () => {
      const intl = createIntl({
        messages: { greeting: "Hello, {name}!" },
      })
      expect(intl.formatMessage("greeting", { name: "World" })).toBe("Hello, World!")
    })

    it("should handle plural format", () => {
      const intl = createIntl({
        messages: {
          items: "{count, plural, =0 {No items} =1 {One item} other {# items}}",
        },
      })
      expect(intl.formatMessage("items", { count: 3 })).toBe("3 items")
    })

    it("should return key for missing message", () => {
      const intl = createIntl()
      expect(intl.formatMessage("missing.key")).toBe("missing.key")
    })
  })

  describe("error handling", () => {
    it("should call onError for missing message", () => {
      const errors: IntlError[] = []
      const onError: IntlErrorHandler = (error) => errors.push(error)

      const intl = createIntl({ onError })
      render(intl.html("nonexistent.key"))

      expect(errors).toHaveLength(1)
      expect(errors[0].code).toBe("MISSING_MESSAGE")
      expect(errors[0].key).toBe("nonexistent.key")
    })

    it("should call onError for invalid ICU syntax", () => {
      const errors: IntlError[] = []
      const onError: IntlErrorHandler = (error) => errors.push(error)

      const intl = createIntl({
        onError,
        messages: { "invalid.icu": "{count, plural, invalid syntax}" },
      })
      render(intl.html("invalid.icu", { count: 1 }))

      expect(errors.length).toBeGreaterThan(0)
      expect(errors[0].code).toBe("INVALID_ICU_SYNTAX")
    })

    it("should display key when message is missing", () => {
      const intl = createIntl({ onError: () => {} })
      render(intl.html("missing.message.key"))
      expect(screen.getByText("missing.message.key")).toBeInTheDocument()
    })

    it("should allow changing error handler after creation", () => {
      const errors: IntlError[] = []
      const intl = createIntl()

      intl.onError((error) => errors.push(error))
      render(intl.html("another.missing.key"))

      expect(errors).toHaveLength(1)
      expect(errors[0].code).toBe("MISSING_MESSAGE")
    })

    it("should gracefully degrade on ICU parse error", () => {
      const intl = createIntl({
        onError: () => {},
        messages: { "broken.icu": "Hello {name" }, // Missing closing brace
      })
      render(intl.html("broken.icu", { name: "World" }))
      // Should still render something without crashing
      expect(document.body).toBeInTheDocument()
    })
  })

  describe("locale-specific formatting", () => {
    it("should format numbers according to locale (en-US)", () => {
      const intl = createIntl({
        locale: "en-US",
        messages: { num: "{n, number}" },
      })
      render(intl.html("num", { n: 1234.56 }))
      expect(screen.getByText("1,234.56")).toBeInTheDocument()
    })

    it("should format numbers according to locale (de-DE)", () => {
      const intl = createIntl({
        locale: "de-DE",
        messages: { num: "{n, number}" },
      })
      render(intl.html("num", { n: 1234.56 }))
      expect(screen.getByText("1.234,56")).toBeInTheDocument()
    })

    it("should use correct plural rules for locale (zh-CN)", () => {
      const intl = createIntl({
        locale: "zh-CN",
        messages: {
          "items.zh": "{count, plural, other {# 个项目}}",
        },
      })
      render(intl.html("items.zh", { count: 5 }))
      expect(screen.getByText("5 个项目")).toBeInTheDocument()
    })
  })

  describe("intl.date - date formatting", () => {
    it("should format date with default options", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15T10:30:00Z")
      render(intl.date(date))
      expect(screen.getByText(/6\/15\/2024/)).toBeInTheDocument()
    })

    it("should format date with dateStyle short", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { dateStyle: "short" }))
      expect(screen.getByText(/6\/15\/24/)).toBeInTheDocument()
    })

    it("should format date with dateStyle medium", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { dateStyle: "medium" }))
      expect(screen.getByText(/Jun 15, 2024/)).toBeInTheDocument()
    })

    it("should format date with dateStyle long", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { dateStyle: "long" }))
      expect(screen.getByText(/June 15, 2024/)).toBeInTheDocument()
    })

    it("should format date with dateStyle full", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { dateStyle: "full" }))
      expect(screen.getByText(/Saturday, June 15, 2024/)).toBeInTheDocument()
    })

    it("should format date with custom options (year, month, day)", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { year: "numeric", month: "long", day: "numeric" }))
      expect(screen.getByText(/June 15, 2024/)).toBeInTheDocument()
    })

    it("should format date with weekday option", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { weekday: "long", month: "long", day: "numeric" }))
      expect(screen.getByText(/Saturday/)).toBeInTheDocument()
    })

    it("should format date in different locale (zh-CN)", () => {
      const intl = createIntl({ locale: "zh-CN" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { dateStyle: "long" }))
      expect(screen.getByText(/2024年6月15日/)).toBeInTheDocument()
    })

    it("should format date in different locale (de-DE)", () => {
      const intl = createIntl({ locale: "de-DE" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { dateStyle: "long" }))
      expect(screen.getByText(/15\. Juni 2024/)).toBeInTheDocument()
    })

    it("should format date in different locale (ja-JP)", () => {
      const intl = createIntl({ locale: "ja-JP" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { dateStyle: "long" }))
      expect(screen.getByText(/2024年6月15日/)).toBeInTheDocument()
    })

    it("should format date with era option", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { era: "long", year: "numeric" }))
      expect(screen.getByText(/Anno Domini/)).toBeInTheDocument()
    })

    it("should format date with timeZone option", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15T12:00:00Z")
      render(intl.date(date, { timeZone: "America/New_York", dateStyle: "short", timeStyle: "short" }))
      // Should show Eastern time (UTC-4 in June)
      expect(screen.getByText(/6\/15\/24/)).toBeInTheDocument()
    })

    it("should format date with only month and year", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { month: "long", year: "numeric" }))
      expect(screen.getByText(/June 2024/)).toBeInTheDocument()
    })

    it("should format date with only month", () => {
      const intl = createIntl({ locale: "en-US" })
      const date = new Date("2024-06-15")
      render(intl.date(date, { month: "short" }))
      expect(screen.getByText(/Jun/)).toBeInTheDocument()
    })

    it("should handle timestamp number input", () => {
      const intl = createIntl({ locale: "en-US" })
      const timestamp = new Date("2024-06-15").getTime()
      render(intl.date(new Date(timestamp), { dateStyle: "short" }))
      expect(screen.getByText(/6\/15\/24/)).toBeInTheDocument()
    })
  })

  describe("intl.number - number formatting", () => {
    it("should format number with default options", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1234567.89))
      expect(screen.getByText("1,234,567.89")).toBeInTheDocument()
    })

    it("should format number with minimumFractionDigits", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(42, { minimumFractionDigits: 2 }))
      expect(screen.getByText("42.00")).toBeInTheDocument()
    })

    it("should format number with maximumFractionDigits", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(3.14159265, { maximumFractionDigits: 2 }))
      expect(screen.getByText("3.14")).toBeInTheDocument()
    })

    it("should format number as currency (USD)", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1234.5, { style: "currency", currency: "USD" }))
      expect(screen.getByText("$1,234.50")).toBeInTheDocument()
    })

    it("should format number as currency (EUR)", () => {
      const intl = createIntl({ locale: "de-DE" })
      render(intl.number(1234.5, { style: "currency", currency: "EUR" }))
      expect(screen.getByText(/1\.234,50\s*€/)).toBeInTheDocument()
    })

    it("should format number as currency (JPY)", () => {
      const intl = createIntl({ locale: "ja-JP" })
      render(intl.number(1234, { style: "currency", currency: "JPY" }))
      expect(screen.getByText(/￥1,234/)).toBeInTheDocument()
    })

    it("should format number as currency (GBP)", () => {
      const intl = createIntl({ locale: "en-GB" })
      render(intl.number(1234.5, { style: "currency", currency: "GBP" }))
      expect(screen.getByText("£1,234.50")).toBeInTheDocument()
    })

    it("should format number as currency (CNY)", () => {
      const intl = createIntl({ locale: "zh-CN" })
      render(intl.number(1234.5, { style: "currency", currency: "CNY" }))
      expect(screen.getByText(/¥1,234\.50/)).toBeInTheDocument()
    })

    it("should format number as percent", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(0.1234, { style: "percent" }))
      expect(screen.getByText("12%")).toBeInTheDocument()
    })

    it("should format number as percent with fraction digits", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(0.1234, { style: "percent", minimumFractionDigits: 2 }))
      expect(screen.getByText("12.34%")).toBeInTheDocument()
    })

    it("should format number in different locale (de-DE)", () => {
      const intl = createIntl({ locale: "de-DE" })
      render(intl.number(1234567.89))
      expect(screen.getByText("1.234.567,89")).toBeInTheDocument()
    })

    it("should format number in different locale (fr-FR)", () => {
      const intl = createIntl({ locale: "fr-FR" })
      render(intl.number(1234567.89))
      // French uses narrow no-break space as thousands separator
      expect(screen.getByText(/1\s*234\s*567,89/)).toBeInTheDocument()
    })

    it("should format number in different locale (zh-CN)", () => {
      const intl = createIntl({ locale: "zh-CN" })
      render(intl.number(1234567.89))
      expect(screen.getByText("1,234,567.89")).toBeInTheDocument()
    })

    it("should format negative number", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(-1234.56))
      expect(screen.getByText("-1,234.56")).toBeInTheDocument()
    })

    it("should format negative currency", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(-1234.5, { style: "currency", currency: "USD" }))
      expect(screen.getByText("-$1,234.50")).toBeInTheDocument()
    })

    it("should format zero", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(0))
      expect(screen.getByText("0")).toBeInTheDocument()
    })

    it("should format very large numbers", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1234567890123))
      expect(screen.getByText("1,234,567,890,123")).toBeInTheDocument()
    })

    it("should format very small decimals", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(0.000123, { maximumFractionDigits: 6 }))
      expect(screen.getByText("0.000123")).toBeInTheDocument()
    })

    it("should format number with useGrouping false", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1234567, { useGrouping: false }))
      expect(screen.getByText("1234567")).toBeInTheDocument()
    })

    it("should format number with signDisplay always", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(42, { signDisplay: "always" }))
      expect(screen.getByText("+42")).toBeInTheDocument()
    })

    it("should format number as unit (kilometer)", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(100, { style: "unit", unit: "kilometer" }))
      expect(screen.getByText("100 km")).toBeInTheDocument()
    })

    it("should format number as unit (kilogram)", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(75.5, { style: "unit", unit: "kilogram" }))
      expect(screen.getByText("75.5 kg")).toBeInTheDocument()
    })

    it("should format number as unit with long display", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(5, { style: "unit", unit: "hour", unitDisplay: "long" }))
      expect(screen.getByText("5 hours")).toBeInTheDocument()
    })

    it("should format number as unit (celsius)", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(25, { style: "unit", unit: "celsius" }))
      expect(screen.getByText("25°C")).toBeInTheDocument()
    })

    it("should format number as unit (liter per 100 kilometer)", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(7.5, { style: "unit", unit: "liter-per-100-kilometer" }))
      expect(screen.getByText(/7\.5 L\/100 km/)).toBeInTheDocument()
    })

    it("should format number with compact notation (short)", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1500000, { notation: "compact", compactDisplay: "short" }))
      expect(screen.getByText(/1\.5M/)).toBeInTheDocument()
    })

    it("should format number with compact notation (long)", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1500000, { notation: "compact", compactDisplay: "long" }))
      expect(screen.getByText(/1\.5 million/)).toBeInTheDocument()
    })

    it("should format number with scientific notation", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1234567, { notation: "scientific" }))
      expect(screen.getByText(/1\.235E6/)).toBeInTheDocument()
    })

    it("should format number with engineering notation", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1234567, { notation: "engineering" }))
      expect(screen.getByText(/1\.235E6/)).toBeInTheDocument()
    })

    it("should format currency with currencyDisplay code", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1234.5, { style: "currency", currency: "USD", currencyDisplay: "code" }))
      expect(screen.getByText(/USD\s*1,234\.50/)).toBeInTheDocument()
    })

    it("should format currency with currencyDisplay name", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1234.5, { style: "currency", currency: "USD", currencyDisplay: "name" }))
      expect(screen.getByText(/1,234\.50 US dollars/)).toBeInTheDocument()
    })

    it("should format number with roundingMode ceil", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1.234, { maximumFractionDigits: 2, roundingMode: "ceil" }))
      expect(screen.getByText("1.24")).toBeInTheDocument()
    })

    it("should format number with roundingMode floor", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(1.239, { maximumFractionDigits: 2, roundingMode: "floor" }))
      expect(screen.getByText("1.23")).toBeInTheDocument()
    })
  })

  describe("intl.date and intl.number - edge cases", () => {
    it("should handle date at epoch", () => {
      const intl = createIntl({ locale: "en-US" })
      const epochDate = new Date(0)
      render(intl.date(epochDate, { dateStyle: "short", timeZone: "UTC" }))
      expect(screen.getByText(/1\/1\/70/)).toBeInTheDocument()
    })

    it("should handle date far in the future", () => {
      const intl = createIntl({ locale: "en-US" })
      const futureDate = new Date("2099-12-31")
      render(intl.date(futureDate, { dateStyle: "short" }))
      expect(screen.getByText(/12\/31\/99/)).toBeInTheDocument()
    })

    it("should handle number Infinity", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(Number.POSITIVE_INFINITY))
      expect(screen.getByText("∞")).toBeInTheDocument()
    })

    it("should handle number negative Infinity", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(Number.NEGATIVE_INFINITY))
      expect(screen.getByText("-∞")).toBeInTheDocument()
    })

    it("should handle number NaN", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(Number.NaN))
      expect(screen.getByText("NaN")).toBeInTheDocument()
    })

    it("should format number 0 as currency", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(0, { style: "currency", currency: "USD" }))
      expect(screen.getByText("$0.00")).toBeInTheDocument()
    })

    it("should format negative zero", () => {
      const intl = createIntl({ locale: "en-US" })
      render(intl.number(-0))
      expect(screen.getByText("0")).toBeInTheDocument()
    })
  })
})
