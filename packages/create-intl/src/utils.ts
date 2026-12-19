import type { IntlErrorHandler, IntlConfig } from "./types";

// Do not log translated content or interpolation values by default.
const defaultErrorHandler: IntlErrorHandler = ({ code }) => {
  console.error(`[create-intl] ${code}`);
};

// Wrap non-Error throws so `originalError` stays typed as Error.
export const asError = (error: unknown): Error =>
  error instanceof Error ? error : new Error(String(error));

export function copyMessages(messages: Record<string, string>) {
  if (
    !messages ||
    typeof messages !== "object" ||
    Array.isArray(messages) ||
    Object.values(messages).some((value) => typeof value !== "string")
  ) {
    throw new TypeError("messages must be an object containing string values");
  }
  return { ...messages };
}

export function validateLocale(locale: string) {
  if (typeof locale !== "string" || !locale || !Intl.getCanonicalLocales(locale).length)
    throw new RangeError("locale must be a valid BCP 47 language tag");
  return locale;
}

export function resolveConfig(overrides: IntlConfig, baseConfig?: IntlConfig) {
  const { locale, defaultLocale, messages, onError } = overrides;
  return {
    ...baseConfig,
    ...overrides,
    locale: validateLocale(locale ?? baseConfig?.locale ?? "en"),
    defaultLocale: validateLocale(defaultLocale ?? baseConfig?.defaultLocale ?? "en"),
    messages: messages === undefined ? (baseConfig?.messages ?? {}) : copyMessages(messages),
    onError: onError ?? baseConfig?.onError ?? defaultErrorHandler,
  };
}

class UnknownFormatError extends RangeError {
  constructor(readonly key: string) {
    super("Unknown format");
  }
}

export function namedFormat<T>(styles: Record<string, T> | undefined, name?: string) {
  if (!name) return;
  if (!styles || !Object.hasOwn(styles, name)) throw new UnknownFormatError(name);
  return styles[name];
}

export function getMessage(messages: Record<string, string>, key: string) {
  return Object.hasOwn(messages, key) ? messages[key] : undefined;
}

export function formatValue(value: number | Date, format: () => string, onError: IntlErrorHandler) {
  try {
    return format();
  } catch (error) {
    onError({
      code: "FORMAT_ERROR",
      message: "Unable to format value",
      originalError: asError(error),
    });
    return error instanceof UnknownFormatError ? error.key : String(value);
  }
}
