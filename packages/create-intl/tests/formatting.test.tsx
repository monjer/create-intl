import { render, screen } from "@testing-library/react";
import createIntl from "../src/create-intl";

describe("date and number formatting", () => {
  describe("intl.date - date formatting", () => {
    it("should format date with default options", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15T10:30:00Z");
      render(intl.date(date));
      expect(screen.getByText(/6\/15\/2024/)).toBeInTheDocument();
    });

    it("should format date with dateStyle short", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { dateStyle: "short" }));
      expect(screen.getByText(/6\/15\/24/)).toBeInTheDocument();
    });

    it("should format date with dateStyle medium", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { dateStyle: "medium" }));
      expect(screen.getByText(/Jun 15, 2024/)).toBeInTheDocument();
    });

    it("should format date with dateStyle long", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { dateStyle: "long" }));
      expect(screen.getByText(/June 15, 2024/)).toBeInTheDocument();
    });

    it("should format date with dateStyle full", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { dateStyle: "full" }));
      expect(screen.getByText(/Saturday, June 15, 2024/)).toBeInTheDocument();
    });

    it("should format date with custom options (year, month, day)", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(
        intl.date(date, { year: "numeric", month: "long", day: "numeric" }),
      );
      expect(screen.getByText(/June 15, 2024/)).toBeInTheDocument();
    });

    it("should format date with weekday option", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(
        intl.date(date, { weekday: "long", month: "long", day: "numeric" }),
      );
      expect(screen.getByText(/Saturday/)).toBeInTheDocument();
    });

    it("should format date in different locale (zh-CN)", () => {
      const intl = createIntl({ locale: "zh-CN" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { dateStyle: "long" }));
      expect(screen.getByText(/2024年6月15日/)).toBeInTheDocument();
    });

    it("should format date in different locale (de-DE)", () => {
      const intl = createIntl({ locale: "de-DE" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { dateStyle: "long" }));
      expect(screen.getByText(/15\. Juni 2024/)).toBeInTheDocument();
    });

    it("should format date in different locale (ja-JP)", () => {
      const intl = createIntl({ locale: "ja-JP" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { dateStyle: "long" }));
      expect(screen.getByText(/2024年6月15日/)).toBeInTheDocument();
    });

    it("should format date with era option", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { era: "long", year: "numeric" }));
      expect(screen.getByText(/Anno Domini/)).toBeInTheDocument();
    });

    it("should format date with timeZone option", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15T12:00:00Z");
      render(
        intl.date(date, {
          timeZone: "America/New_York",
          dateStyle: "short",
          timeStyle: "short",
        }),
      );
      // Should show Eastern time (UTC-4 in June)
      expect(screen.getByText(/6\/15\/24/)).toBeInTheDocument();
    });

    it("should format date with only month and year", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { month: "long", year: "numeric" }));
      expect(screen.getByText(/June 2024/)).toBeInTheDocument();
    });

    it("should format date with only month", () => {
      const intl = createIntl({ locale: "en-US" });
      const date = new Date("2024-06-15");
      render(intl.date(date, { month: "short" }));
      expect(screen.getByText(/Jun/)).toBeInTheDocument();
    });

    it("should handle timestamp number input", () => {
      const intl = createIntl({ locale: "en-US" });
      const timestamp = new Date("2024-06-15").getTime();
      render(intl.date(new Date(timestamp), { dateStyle: "short" }));
      expect(screen.getByText(/6\/15\/24/)).toBeInTheDocument();
    });
  });

  describe("intl.number - number formatting", () => {
    it("should format number with default options", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(1234567.89));
      expect(screen.getByText("1,234,567.89")).toBeInTheDocument();
    });

    it("should format number with minimumFractionDigits", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(42, { minimumFractionDigits: 2 }));
      expect(screen.getByText("42.00")).toBeInTheDocument();
    });

    it("should format number with maximumFractionDigits", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(3.14159265, { maximumFractionDigits: 2 }));
      expect(screen.getByText("3.14")).toBeInTheDocument();
    });

    it("should format number as currency (USD)", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(1234.5, { style: "currency", currency: "USD" }));
      expect(screen.getByText("$1,234.50")).toBeInTheDocument();
    });

    it("should format number as currency (EUR)", () => {
      const intl = createIntl({ locale: "de-DE" });
      render(intl.number(1234.5, { style: "currency", currency: "EUR" }));
      expect(screen.getByText(/1\.234,50\s*€/)).toBeInTheDocument();
    });

    it("should format number as currency (JPY)", () => {
      const intl = createIntl({ locale: "ja-JP" });
      render(intl.number(1234, { style: "currency", currency: "JPY" }));
      expect(screen.getByText(/￥1,234/)).toBeInTheDocument();
    });

    it("should format number as currency (GBP)", () => {
      const intl = createIntl({ locale: "en-GB" });
      render(intl.number(1234.5, { style: "currency", currency: "GBP" }));
      expect(screen.getByText("£1,234.50")).toBeInTheDocument();
    });

    it("should format number as currency (CNY)", () => {
      const intl = createIntl({ locale: "zh-CN" });
      render(intl.number(1234.5, { style: "currency", currency: "CNY" }));
      expect(screen.getByText(/¥1,234\.50/)).toBeInTheDocument();
    });

    it("should format number as percent", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(0.1234, { style: "percent" }));
      expect(screen.getByText("12%")).toBeInTheDocument();
    });

    it("should format number as percent with fraction digits", () => {
      const intl = createIntl({ locale: "en-US" });
      render(
        intl.number(0.1234, { style: "percent", minimumFractionDigits: 2 }),
      );
      expect(screen.getByText("12.34%")).toBeInTheDocument();
    });

    it("should format number in different locale (de-DE)", () => {
      const intl = createIntl({ locale: "de-DE" });
      render(intl.number(1234567.89));
      expect(screen.getByText("1.234.567,89")).toBeInTheDocument();
    });

    it("should format number in different locale (fr-FR)", () => {
      const intl = createIntl({ locale: "fr-FR" });
      render(intl.number(1234567.89));
      // French uses narrow no-break space as thousands separator
      expect(screen.getByText(/1\s*234\s*567,89/)).toBeInTheDocument();
    });

    it("should format number in different locale (zh-CN)", () => {
      const intl = createIntl({ locale: "zh-CN" });
      render(intl.number(1234567.89));
      expect(screen.getByText("1,234,567.89")).toBeInTheDocument();
    });

    it("should format negative number", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(-1234.56));
      expect(screen.getByText("-1,234.56")).toBeInTheDocument();
    });

    it("should format negative currency", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(-1234.5, { style: "currency", currency: "USD" }));
      expect(screen.getByText("-$1,234.50")).toBeInTheDocument();
    });

    it("should format zero", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(0));
      expect(screen.getByText("0")).toBeInTheDocument();
    });

    it("should format very large numbers", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(1234567890123));
      expect(screen.getByText("1,234,567,890,123")).toBeInTheDocument();
    });

    it("should format very small decimals", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(0.000123, { maximumFractionDigits: 6 }));
      expect(screen.getByText("0.000123")).toBeInTheDocument();
    });

    it("should format number with useGrouping false", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(1234567, { useGrouping: false }));
      expect(screen.getByText("1234567")).toBeInTheDocument();
    });

    it("should format number with signDisplay always", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(42, { signDisplay: "always" }));
      expect(screen.getByText("+42")).toBeInTheDocument();
    });

    it("should format number as unit (kilometer)", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(100, { style: "unit", unit: "kilometer" }));
      expect(screen.getByText("100 km")).toBeInTheDocument();
    });

    it("should format number as unit (kilogram)", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(75.5, { style: "unit", unit: "kilogram" }));
      expect(screen.getByText("75.5 kg")).toBeInTheDocument();
    });

    it("should format number as unit with long display", () => {
      const intl = createIntl({ locale: "en-US" });
      render(
        intl.number(5, { style: "unit", unit: "hour", unitDisplay: "long" }),
      );
      expect(screen.getByText("5 hours")).toBeInTheDocument();
    });

    it("should format number as unit (celsius)", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(25, { style: "unit", unit: "celsius" }));
      expect(screen.getByText("25°C")).toBeInTheDocument();
    });

    it("should report unsupported units and fall back to the value", () => {
      const onError = jest.fn();
      const intl = createIntl({ locale: "en-US", onError });
      render(
        intl.number(7.5, { style: "unit", unit: "liter-per-100-kilometer" }),
      );
      expect(screen.getByText("7.5")).toBeInTheDocument();
      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({ code: "FORMAT_ERROR" }),
      );
    });

    it("should format number with compact notation (short)", () => {
      const intl = createIntl({ locale: "en-US" });
      render(
        intl.number(1500000, { notation: "compact", compactDisplay: "short" }),
      );
      expect(screen.getByText(/1\.5M/)).toBeInTheDocument();
    });

    it("should format number with compact notation (long)", () => {
      const intl = createIntl({ locale: "en-US" });
      render(
        intl.number(1500000, { notation: "compact", compactDisplay: "long" }),
      );
      expect(screen.getByText(/1\.5 million/)).toBeInTheDocument();
    });

    it("should format number with scientific notation", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(1234567, { notation: "scientific" }));
      expect(screen.getByText(/1\.235E6/)).toBeInTheDocument();
    });

    it("should format number with engineering notation", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(1234567, { notation: "engineering" }));
      expect(screen.getByText(/1\.235E6/)).toBeInTheDocument();
    });

    it("should format currency with currencyDisplay code", () => {
      const intl = createIntl({ locale: "en-US" });
      render(
        intl.number(1234.5, {
          style: "currency",
          currency: "USD",
          currencyDisplay: "code",
        }),
      );
      expect(screen.getByText(/USD\s*1,234\.50/)).toBeInTheDocument();
    });

    it("should format currency with currencyDisplay name", () => {
      const intl = createIntl({ locale: "en-US" });
      render(
        intl.number(1234.5, {
          style: "currency",
          currency: "USD",
          currencyDisplay: "name",
        }),
      );
      expect(screen.getByText(/1,234\.50 US dollars/)).toBeInTheDocument();
    });

    it("should format number with roundingMode ceil", () => {
      const intl = createIntl({ locale: "en-US" });
      render(
        intl.number(1.234, { maximumFractionDigits: 2, roundingMode: "ceil" }),
      );
      expect(screen.getByText("1.24")).toBeInTheDocument();
    });

    it("should format number with roundingMode floor", () => {
      const intl = createIntl({ locale: "en-US" });
      render(
        intl.number(1.239, { maximumFractionDigits: 2, roundingMode: "floor" }),
      );
      expect(screen.getByText("1.23")).toBeInTheDocument();
    });
  });

  describe("intl.date and intl.number - edge cases", () => {
    it("should handle date at epoch", () => {
      const intl = createIntl({ locale: "en-US" });
      const epochDate = new Date(0);
      render(intl.date(epochDate, { dateStyle: "short", timeZone: "UTC" }));
      expect(screen.getByText(/1\/1\/70/)).toBeInTheDocument();
    });

    it("should handle date far in the future", () => {
      const intl = createIntl({ locale: "en-US" });
      const futureDate = new Date("2099-12-31");
      render(intl.date(futureDate, { dateStyle: "short" }));
      expect(screen.getByText(/12\/31\/99/)).toBeInTheDocument();
    });

    it("should handle number Infinity", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(Number.POSITIVE_INFINITY));
      expect(screen.getByText("∞")).toBeInTheDocument();
    });

    it("should handle number negative Infinity", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(Number.NEGATIVE_INFINITY));
      expect(screen.getByText("-∞")).toBeInTheDocument();
    });

    it("should handle number NaN", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(Number.NaN));
      expect(screen.getByText("NaN")).toBeInTheDocument();
    });

    it("should format number 0 as currency", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(0, { style: "currency", currency: "USD" }));
      expect(screen.getByText("$0.00")).toBeInTheDocument();
    });

    it("should format negative zero", () => {
      const intl = createIntl({ locale: "en-US" });
      render(intl.number(-0));
      expect(screen.getByText("-0")).toBeInTheDocument();
    });
  });
});
