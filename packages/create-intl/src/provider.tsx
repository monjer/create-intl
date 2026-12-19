import { createContext, useContext, type ReactNode, type ComponentType } from "react";
import type { IntlInstance } from "./create-intl";
import type { resolveConfig } from "./utils";

export interface Scope {
  family: symbol;
  instance: IntlInstance;
  readonly config: ReturnType<typeof resolveConfig>;
}

export const IntlContext = createContext<Scope | null>(null);

export function Content({ scope, render }: { scope: Scope; render: () => ReactNode }) {
  return <IntlContext.Provider value={scope}>{render()}</IntlContext.Provider>;
}

export function useIntl() {
  const intl = useContext(IntlContext);
  if (!intl) throw new Error("useIntl requires intl.Provider or intl.withProvider()(App)");
  return intl.instance;
}

export function withProvider(context: Scope) {
  return <P extends object>(WrappedComponent: ComponentType<P>) => {
    const Wrapped = (props: P) => (
      <IntlContext.Provider value={context}>
        <WrappedComponent {...props} />
      </IntlContext.Provider>
    );

    Wrapped.displayName = `withIntlProvider(${WrappedComponent.displayName ?? WrappedComponent.name ?? "Component"})`;
    return Wrapped;
  };
}
