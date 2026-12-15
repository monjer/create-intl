import type { IntlConfig } from "react-intl";
import type { IntlOptions } from "./types";

/** Copy and freeze the message table; every value must be a string. */
function messagesCopy(messages: Record<string, string>) {
  if (
    !messages ||
    typeof messages !== "object" ||
    Array.isArray(messages) ||
    Object.values(messages).some((value) => typeof value !== "string")
  ) {
    throw new TypeError("messages must be an object containing string values");
  }
  return Object.freeze({ ...messages });
}
/** BCP 47 validation; invalid tags throw RangeError at the config boundary. */
function validateLocale(locale: string) {
  if (
    typeof locale !== "string" ||
    !locale ||
    !Intl.getCanonicalLocales(locale).length
  ) {
    throw new RangeError("locale must be a valid BCP 47 language tag");
  }
  return locale;
}
/**
 * Immutable snapshot + Set-based subscribers, shaped for `useSyncExternalStore`.
 * Every `update` produces a new frozen snapshot and notifies listeners synchronously.
 */
export function createStore(options: IntlOptions) {
  let snapshot = Object.freeze({
    locale: validateLocale(options.locale ?? "en"),
    defaultLocale: validateLocale(options.defaultLocale ?? "en"),
    messages: messagesCopy(options.messages ?? {}),
    formats: options.formats,
    timeZone: options.timeZone,
  });
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update: (config: Partial<IntlConfig>) => {
      // locale/defaultLocale/messages go through validation; the rest pass through untouched.
      snapshot = Object.freeze({
        ...snapshot,
        ...config,
        locale:
          config.locale === undefined
            ? snapshot.locale
            : validateLocale(config.locale),
        defaultLocale:
          config.defaultLocale === undefined
            ? snapshot.defaultLocale
            : validateLocale(config.defaultLocale),
        messages:
          config.messages === undefined
            ? snapshot.messages
            : messagesCopy(config.messages as Record<string, string>),
      });
      listeners.forEach((listener) => listener());
    },
  };
}
export type IntlStore = ReturnType<typeof createStore>;
