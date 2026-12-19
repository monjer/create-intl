import type { ReactNode } from "react";
import {
  IntlMessageFormat,
  type Formats,
  type PrimitiveType,
  type FormatXMLElementFn,
} from "intl-messageformat";
import { asError, getMessage, type resolveConfig } from "./utils";
import type { MessageValues } from "./types";

export function lookup(config: ReturnType<typeof resolveConfig>, key: string) {
  const message = getMessage(config.messages, key);
  if (message === undefined || (message === "" && config.fallbackOnEmptyString)) {
    config.onError({ code: "MISSING_MESSAGE", message: "Message not found", key });
    return undefined;
  }
  return message;
}

// Inject the zone at construction so even ICU skeletons and unnamed dates use it.
export function formatICU<T = never>(
  config: ReturnType<typeof resolveConfig>,
  key: string,
  message: string,
  values?: Record<string, PrimitiveType | T | FormatXMLElementFn<T>>,
  ignoreTag = false,
) {
  if (!/[{}'<]/.test(message)) return message;
  try {
    const formatter = new IntlMessageFormat(
      message,
      config.locale,
      config.formats as Partial<Formats> | undefined,
      {
        ignoreTag,
        formatters: {
          getDateTimeFormat: (locale, options) =>
            new Intl.DateTimeFormat(locale, { timeZone: config.timeZone, ...options }),
          getNumberFormat: (locale, options) =>
            new Intl.NumberFormat(locale, options as Intl.NumberFormatOptions),
          getPluralRules: (locale, options) => new Intl.PluralRules(locale, options),
        },
      },
    );
    return formatter.format<T>(values);
  } catch (error) {
    config.onError({
      code: ignoreTag ? "INVALID_ICU_SYNTAX" : "FORMAT_ERROR",
      message: "Unable to format a message",
      key,
      originalError: asError(error),
    });
    return undefined;
  }
}

export function formatText(
  config: ReturnType<typeof resolveConfig>,
  key: string,
  values?: Record<string, string | number | Date>,
) {
  const message = lookup(config, key);
  if (message === undefined) return key;
  const result = formatICU<never>(config, key, message, values);
  return Array.isArray(result) ? result.join("") : (result ?? message);
}

export function renderMessage(
  config: ReturnType<typeof resolveConfig>,
  key: string,
  values?: MessageValues,
): ReactNode {
  const message = lookup(config, key);
  if (message === undefined) return key;
  const args = { ...config.defaultRichTextElements, ...values };
  return formatICU<ReactNode>(config, key, message, args) ?? message;
}
