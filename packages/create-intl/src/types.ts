import type { ComponentProps, ReactElement } from "react";
import type {
  FormattedDate,
  FormattedMessage,
  FormattedNumber,
  IntlConfig,
} from "react-intl";

export type InterpolationValue = string | number | Date | ReactElement;
export type MessageValues = ComponentProps<typeof FormattedMessage>["values"];
export type NumberOptions = Omit<
  ComponentProps<typeof FormattedNumber>,
  "value"
>;
export type DateOptions = Omit<ComponentProps<typeof FormattedDate>, "value"> &
  Intl.DateTimeFormatOptions;
export type IntlErrorCode =
  | "MISSING_MESSAGE"
  | "INVALID_ICU_SYNTAX"
  | "HTML_PARSE_ERROR"
  | "FORMAT_ERROR"
  | "INVALID_VALUE_TYPE";
export interface IntlError {
  code: IntlErrorCode;
  message: string;
  key?: string;
  originalError?: Error;
}
export type IntlErrorHandler = (error: IntlError) => void;
export interface IntlOptions {
  onError?: IntlErrorHandler;
  locale?: string;
  messages?: Record<string, string>;
  defaultLocale?: string;
  formats?: IntlConfig["formats"];
  timeZone?: string;
}
