import { Children, Fragment, useContext, useMemo, type ReactElement, type ReactNode } from "react";
import { Content, IntlContext, withProvider, type Scope } from "./provider";
import {
  copyMessages,
  formatValue,
  getMessage,
  namedFormat,
  resolveConfig,
  validateLocale,
} from "./utils";
import { renderMessage, formatText } from "./format-message";
import { renderRichText } from "./rich-text";
import type {
  DateOptions,
  IntlErrorHandler,
  InterpolationValue,
  IntlConfig,
  MessageValues,
  NumberOptions,
} from "./types";

export type { IntlError, IntlErrorHandler, IntlConfig } from "./types";

export type IntlInstance = ReturnType<typeof createIntl>;

type ProviderProps = Pick<IntlConfig, "locale" | "messages"> & { children?: ReactNode };

/** Shared browser convenience instance. Create a separate instance per SSR request. */
export const intl = createIntl();

/**
 * Create a callable intl instance. Rendering methods carry their own Provider, so they
 * work without an outer provider. On the server create one instance per request
 * instead of reusing the module-level `intl` export.
 */
export default function createIntl(options: IntlConfig = {}) {
  return createScope(resolveConfig(options), Symbol()).instance;
}

function createScope(initialConfig: ReturnType<typeof resolveConfig>, family: symbol) {
  let config = initialConfig;

  const intl = (key: string, values?: MessageValues) => (
    <Content scope={scope} render={() => renderText(renderMessage(config, key, values))} />
  );

  const instance = Object.assign(intl, {
    Provider,
    /** Wrap once at the app entry point. Omit config to reuse the current settings. */
    withProvider: (next?: IntlConfig) => {
      if (next) set(next);
      return withProvider(scope);
    },

    set,
    getLocale: () => config.locale,
    setLocale: (locale: string) => {
      config = { ...config, locale: validateLocale(locale) };
    },

    getMessage: (key: string) => getMessage(config.messages, key) ?? key,
    getMessages: () => Object.freeze({ ...config.messages }),
    setMessages: (messages: Record<string, string>) => {
      config = { ...config, messages: copyMessages(messages) };
    },
    addMessages: (messages: Record<string, string>) => {
      config = { ...config, messages: { ...config.messages, ...copyMessages(messages) } };
    },

    onError: (handler: IntlErrorHandler) => {
      config = { ...config, onError: handler };
    },

    formatMessage: (key: string, values?: Record<string, string | number | Date>) =>
      formatText(config, key, values),
    html: (key: string, values: Record<string, InterpolationValue> = {}) => (
      <Content scope={scope} render={() => renderRichText(config, key, values)} />
    ),
    date: (value: Date | number, { children, format, ...options }: DateOptions = {}) =>
      renderValue(
        value,
        () =>
          new Intl.DateTimeFormat(config.locale, {
            timeZone: config.timeZone,
            ...namedFormat(config.formats?.date, format),
            ...options,
          }).format(value),
        children,
      ),
    number: (value: number, { children, format, ...options }: NumberOptions = {}) =>
      renderValue(
        value,
        () =>
          new Intl.NumberFormat(config.locale, {
            ...namedFormat(config.formats?.number, format),
            ...options,
          }).format(value),
        children,
      ),
  });

  const scope = {
    family,
    instance,
    get config() {
      return config;
    },
  };

  function set(overrides: IntlConfig) {
    config = resolveConfig(overrides, config);
  }

  function Provider({ locale, messages, children }: ProviderProps): ReactElement {
    const parent = useContext(IntlContext);
    const base: Scope = parent?.family === family ? parent : scope;
    const baseConfig = base.config;
    const value = useMemo(() => {
      if (locale === undefined && messages === undefined) return base;
      return createScope(resolveConfig({ locale, messages }, baseConfig), family);
    }, [base, baseConfig, locale, messages]);
    return <IntlContext.Provider value={value}>{children}</IntlContext.Provider>;
  }

  function renderText(value: ReactNode) {
    const Tag = config.textComponent ?? Fragment;
    return <Tag>{Array.isArray(value) ? Children.toArray(value) : value}</Tag>;
  }

  function renderValue(
    value: number | Date,
    format: () => string,
    children: (text: string) => ReactNode = renderText,
  ) {
    return (
      <Content scope={scope} render={() => children(formatValue(value, format, config.onError))} />
    );
  }

  return scope;
}
