import {
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from "react";
import {
  FormattedDate,
  FormattedMessage,
  FormattedNumber,
  type IntlConfig,
} from "react-intl";
import { defaultErrorHandler } from "./errors";
import { formatMessage, getMessage } from "./format-message";
import { createProvider } from "./provider";
import { renderRichText } from "./rich-text";
import { createStore } from "./store";
import type {
  DateOptions,
  InterpolationValue,
  IntlErrorHandler,
  IntlOptions,
  MessageValues,
  NumberOptions,
} from "./types";
export type { IntlError, IntlErrorHandler, IntlOptions } from "./types";

/**
 * Create a callable intl instance. Rendering methods carry their own Provider, so they
 * work without an outer `IntlProvider`. On the server create one instance per request
 * instead of reusing the module-level `intl` export.
 */
export default function createIntl(options: IntlOptions = {}) {
  const store = createStore(options);
  let errorHandler = options.onError ?? defaultErrorHandler;
  const Provider = createProvider(store, () => errorHandler);
  function Content({ render }: { render: () => ReactNode }) {
    // Subscribe so setLocale/setMessages rerender mounted callers; Provider bridges the
    // same snapshot into react-intl's context for native consumers.
    useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
    return <Provider>{render()}</Provider>;
  }
  /** Render an ICU message as a React element. Reactive to setLocale/setMessages. */
  const intl = (key: string, values?: MessageValues) => (
    <Content render={() => <FormattedMessage id={key} values={values} />} />
  );
  return Object.assign(intl, {
    /** Wrap native react-intl components/hooks so they read this instance's config. */
    Provider,
    /** Render a localized date. Accepts a `Date` or a millisecond timestamp. */
    date: (date: Date | number, settings?: DateOptions) => (
      <Content render={() => <FormattedDate value={date} {...settings} />} />
    ),
    /** Render a localized number, currency, percent or unit. */
    number: (number: number, settings?: NumberOptions) => (
      <Content
        render={() => <FormattedNumber value={number} {...settings} />}
      />
    ),
    /** Render an ICU message that may contain allowlisted HTML and React element slots. */
    html: (key: string, values: Record<string, InterpolationValue> = {}) => (
      <Content
        render={() =>
          renderRichText(store.getSnapshot(), key, values, errorHandler)
        }
      />
    ),
    /** Immediate string output. Not reactive; rerender the consumer after setLocale. */
    formatMessage: (
      key: string,
      values: Record<string, string | number | Date> = {},
    ) => formatMessage(store.getSnapshot(), key, values, errorHandler),
    /** Replace the whole message table and notify mounted components. */
    setMessages: (messages: Record<string, string>) =>
      store.update({ messages }),
    /** Read the raw template for `key`; empty string when missing. */
    getMessage: (key: string) =>
      getMessage(store.getSnapshot().messages, key) ?? "",
    /** Switch locale and notify mounted components. */
    setLocale: (locale: string) => store.update({ locale }),
    /** Read the current locale. */
    getLocale: () => store.getSnapshot().locale,
    /** Replace the error handler at runtime. */
    onError: (handler: IntlErrorHandler) => {
      errorHandler = handler;
    },
    /** Read the current error handler. */
    getErrorHandler: () => errorHandler,
    /** HOC form: apply config and wrap a component in Provider. Call at module scope. */
    withProvider: (config: IntlConfig) => {
      store.update(config);
      return <P extends object>(WrappedComponent: ComponentType<P>) => {
        const Wrapped = (props: P) => (
          <Provider>
            <WrappedComponent {...props} />
          </Provider>
        );
        Wrapped.displayName = `withIntlProvider(${WrappedComponent.displayName ?? WrappedComponent.name ?? "Component"})`;
        return Wrapped;
      };
    },
  });
}

/** Shared browser convenience instance. Create a separate instance per SSR request. */
export const intl = createIntl();
export type IntlInstance = ReturnType<typeof createIntl>;
