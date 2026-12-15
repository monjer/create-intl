import type { IntlErrorHandler } from "./types";

// Do not log translated content or interpolation values by default.
export const defaultErrorHandler: IntlErrorHandler = ({ code }) => {
  console.error(`[create-intl] ${code}`);
};
// Wrap non-Error throws so `originalError` stays typed as Error.
export const asError = (error: unknown): Error =>
  error instanceof Error ? error : new Error(String(error));
