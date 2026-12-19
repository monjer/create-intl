import type { ReactNode, ReactElement, ElementType } from "react";
import type { PrimitiveType, FormatXMLElementFn } from "intl-messageformat";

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

export interface IntlConfig {
  onError?: IntlErrorHandler;
  locale?: string;
  messages?: Record<string, string>;
  defaultLocale?: string;
  fallbackOnEmptyString?: boolean;
  formats?: {
    number?: Record<string, Intl.NumberFormatOptions>;
    date?: Record<string, Intl.DateTimeFormatOptions>;
    time?: Record<string, Intl.DateTimeFormatOptions>;
  };
  timeZone?: string;
  textComponent?: ElementType;
  defaultRichTextElements?: Record<string, FormatXMLElementFn<ReactNode>>;
}

export type InterpolationValue = string | number | Date | ReactElement;

export type MessageValues =
  Record<string, PrimitiveType | ReactNode | FormatXMLElementFn<ReactNode>> | undefined;

type RenderOptions = { format?: string; children?: (value: string) => ReactElement | null };

export type NumberOptions = Intl.NumberFormatOptions & RenderOptions;

export type DateOptions = Intl.DateTimeFormatOptions & RenderOptions;
