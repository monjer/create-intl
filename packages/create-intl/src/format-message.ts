import { IntlMessageFormat } from "intl-messageformat";
import { asError } from "./errors";
import type { IntlErrorHandler, IntlOptions } from "./types";

// hasOwnProperty isolates the prototype chain so keys like `toString` never resolve.
export function getMessage(
  messages: Record<string, string>,
  key: string,
): string | undefined {
  return Object.prototype.hasOwnProperty.call(messages, key)
    ? messages[key]
    : undefined;
}
/**
 * Immediate string formatting. Missing keys return the key itself and raise MISSING_MESSAGE;
 * ICU failures return the raw template and raise FORMAT_ERROR.
 */
export function formatMessage(
  config: IntlOptions,
  key: string,
  values: Record<string, string | number | Date>,
  onError: IntlErrorHandler,
): string {
  const message = getMessage(config.messages ?? {}, key);
  if (message === undefined) {
    onError({ code: "MISSING_MESSAGE", message: "Message not found", key });
    return key;
  }
  try {
    const result = new IntlMessageFormat(
      message,
      config.locale,
      config.formats,
    ).format(values);
    return Array.isArray(result) ? result.join("") : String(result);
  } catch (error) {
    onError({
      code: "FORMAT_ERROR",
      message: "Unable to format a message",
      key,
      originalError: asError(error),
    });
    return message;
  }
}
