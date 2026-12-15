import { useSyncExternalStore, type PropsWithChildren } from "react";
import { IntlProvider } from "react-intl";
import type { IntlStore } from "./store";
import type { IntlErrorHandler } from "./types";

/**
 * Bridge the instance snapshot into react-intl's `IntlProvider`. `getErrorHandler` is read
 * on every error so `intl.onError(handler)` swaps can take effect without recreating the
 * Provider tree.
 */
export function createProvider(
  store: IntlStore,
  getErrorHandler: () => IntlErrorHandler,
) {
  function Provider({ children }: PropsWithChildren) {
    const config = useSyncExternalStore(
      store.subscribe,
      store.getSnapshot,
      store.getSnapshot,
    );
    return (
      <IntlProvider
        {...config}
        onError={(error) =>
          getErrorHandler()({
            code: "FORMAT_ERROR",
            message: "Unable to format a message",
            originalError: error,
          })
        }
      >
        {children}
      </IntlProvider>
    );
  }
  return Provider;
}
