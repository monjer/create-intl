import { createIntl, createIntlCache, type IntlShape } from "@formatjs/intl";
import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import { IntlProvider } from "react-intl";
import type { IntlStore } from "./store";
import type { IntlErrorHandler } from "./types";

const Context = createContext<(() => IntlShape<ReactNode>) | null>(null);

/** Read the nearest instance's formatter and subscribe to its configuration. */
export function useIntl() {
  const getFormatter = useContext(Context);
  if (!getFormatter)
    throw new Error("useIntl requires a component wrapped with intl.withProvider()(App)");
  return getFormatter();
}

export function createProvider(
  store: IntlStore,
  getErrorHandler: () => IntlErrorHandler,
) {
  const cache = createIntlCache();
  const onError = (error: Error) =>
    getErrorHandler()({
      code: "FORMAT_ERROR",
      message: "Unable to format a message",
      originalError: error,
    });

  return function Provider({ children }: PropsWithChildren) {
    const config = useSyncExternalStore(
      store.subscribe,
      store.getSnapshot,
      store.getSnapshot,
    );
    // Instance rendering methods also mount Provider. Only build a formatter
    // for trees that actually read the custom hook.
    const getFormatter = useMemo(() => {
      let formatter: IntlShape<ReactNode> | undefined;
      return () =>
        (formatter ??= createIntl<ReactNode>(
          { ...config, formats: config.formats ?? {}, onError },
          cache,
        ));
    }, [config]);

    return (
      <Context.Provider value={getFormatter}>
        <IntlProvider {...config} onError={onError}>
          {children}
        </IntlProvider>
      </Context.Provider>
    );
  };
}
