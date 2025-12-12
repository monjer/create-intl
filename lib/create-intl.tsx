import type React from "react"
import type { NumberFormatOptions } from "@formatjs/ecma402-abstract"
import {
  IntlProvider,
  type IntlConfig,
  FormattedMessage,
  FormattedDate,
  FormattedNumber,
  type CustomFormatConfig,
} from "react-intl"
import IntlMessageFormat from "intl-messageformat"
import parse, { type DOMNode, Element, domToReact, type HTMLReactParserOptions } from "html-react-parser"
import { isValidElement, cloneElement, Fragment } from "react"

type NumberOptions = Omit<NumberFormatOptions, "localeMatcher"> &
  CustomFormatConfig<"number"> & {
    value: number
    children?(formattedNumber: string): React.ReactElement | null
  }

type InterpolationValue = string | number | Date | React.ReactElement

export type IntlErrorCode =
  | "MISSING_MESSAGE"
  | "INVALID_ICU_SYNTAX"
  | "HTML_PARSE_ERROR"
  | "FORMAT_ERROR"
  | "INVALID_VALUE_TYPE"

export interface IntlError {
  code: IntlErrorCode
  message: string
  key?: string
  originalError?: Error
}

export type IntlErrorHandler = (error: IntlError) => void

const defaultErrorHandler: IntlErrorHandler = (error) => {
  console.error(`[intl] ${error.code}: ${error.message}`, error.originalError || "")
}

function processICUMessage(
  message: string,
  values: Record<string, InterpolationValue>,
  locale: string,
  onError: IntlErrorHandler,
  key?: string,
): { processedMessage: string; reactComponents: Map<string, React.ReactElement> } {
  const reactComponents = new Map<string, React.ReactElement>()

  // 分离 React 组件和普通值
  const plainValues: Record<string, string | number | Date> = {}

  Object.entries(values).forEach(([varKey, value]) => {
    if (isValidElement(value)) {
      const marker = `__REACT_COMPONENT_${varKey}__`
      reactComponents.set(marker, value)
      plainValues[varKey] = marker
    } else if (value instanceof Date) {
      plainValues[varKey] = value
    } else if (typeof value === "string" || typeof value === "number") {
      plainValues[varKey] = value
    } else {
      onError({
        code: "INVALID_VALUE_TYPE",
        message: `Invalid value type for key "${varKey}": expected string, number, Date, or React element`,
        key,
      })
    }
  })

  try {
    // 使用 IntlMessageFormat 解析和格式化 ICU 消息
    const formatter = new IntlMessageFormat(message, locale)
    const result = formatter.format(plainValues)

    let processedMessage: string
    if (Array.isArray(result)) {
      // IntlMessageFormat may return array for rich text
      processedMessage = result
        .map((part) => {
          if (typeof part === "string") return part
          if (typeof part === "number") return String(part)
          if (part instanceof Date) return part.toISOString()
          if (isValidElement(part)) {
            const marker = `__REACT_COMPONENT_INLINE_${reactComponents.size}__`
            reactComponents.set(marker, part)
            return marker
          }
          return String(part)
        })
        .join("")
    } else {
      processedMessage = String(result)
    }

    return { processedMessage, reactComponents }
  } catch (error) {
    onError({
      code: "INVALID_ICU_SYNTAX",
      message: `Error parsing ICU message for key "${key}"`,
      key,
      originalError: error instanceof Error ? error : new Error(String(error)),
    })

    // 降级到简单字符串替换
    let processedMessage = message
    Object.entries(plainValues).forEach(([varKey, value]) => {
      if (typeof value === "string" || typeof value === "number") {
        processedMessage = processedMessage.replace(new RegExp(`\\{${varKey}\\}`, "g"), String(value))
      }
    })
    return { processedMessage, reactComponents }
  }
}

function replaceMarkersWithComponents(
  content: React.ReactNode,
  reactComponents: Map<string, React.ReactElement>,
): React.ReactNode {
  if (reactComponents.size === 0) return content

  if (typeof content === "string") {
    const markerPattern = /__REACT_COMPONENT_(\w+)__/g
    const matches = content.match(markerPattern)

    if (!matches) return content

    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    const regex = /__REACT_COMPONENT_(\w+)__/g
    while ((match = regex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(content.slice(lastIndex, match.index))
      }
      const marker = match[0]
      const component = reactComponents.get(marker)
      if (component) {
        parts.push(cloneElement(component, { key: `component-${match[1]}-${match.index}` }))
      }
      lastIndex = match.index + marker.length
    }
    if (lastIndex < content.length) {
      parts.push(content.slice(lastIndex))
    }

    return parts.length === 1 ? parts[0] : <Fragment>{parts}</Fragment>
  }

  if (Array.isArray(content)) {
    return content.map((child, index) => {
      const processed = replaceMarkersWithComponents(child, reactComponents)
      if (isValidElement(processed)) {
        return cloneElement(processed, { key: processed.key ?? `child-${index}` })
      }
      return processed
    })
  }

  if (isValidElement(content)) {
    const element = content as React.ReactElement<{ children?: React.ReactNode }>
    const children = element.props.children

    if (children) {
      const processedChildren = replaceMarkersWithComponents(children, reactComponents)
      if (processedChildren !== children) {
        return cloneElement(element, {}, processedChildren)
      }
    }
  }

  return content
}

export interface IntlOptions {
  onError?: IntlErrorHandler
  locale?: string
  messages?: Record<string, string>
  defaultLocale?: string
  formats?: {
    number?: Record<string, Intl.NumberFormatOptions>
    date?: Record<string, Intl.DateTimeFormatOptions>
    time?: Record<string, Intl.DateTimeFormatOptions>
  }
}

function createIntl(options?: IntlOptions) {
  let errorHandler: IntlErrorHandler = options?.onError || defaultErrorHandler

  const intl = (key: string, values?: Record<string, any>) => <FormattedMessage id={key} values={values} />

  intl.__messages = (options?.messages || {}) as Record<string, string>

  intl.__intlConfig = {
    locale: options?.locale || "en",
    defaultLocale: options?.defaultLocale || "en",
    messages: options?.messages || {},
  } as IntlConfig

  intl.__formats = options?.formats || {}

  intl.onError = (handler: IntlErrorHandler) => {
    errorHandler = handler
  }

  intl.getErrorHandler = () => errorHandler

  intl.date = (date: Date, options?: Intl.DateTimeFormatOptions) => <FormattedDate value={date} {...options} />

  intl.number = (num: number, options?: NumberOptions) => <FormattedNumber value={num} {...options} />

  intl.html = (key: string, values?: Record<string, InterpolationValue>) => {
    const message = intl.__messages[key]

    if (!message) {
      errorHandler({
        code: "MISSING_MESSAGE",
        message: `Missing message for key "${key}"`,
        key,
      })
      return <span>{key}</span>
    }

    const locale = intl.getLocale()
    const { processedMessage, reactComponents } = processICUMessage(message, values || {}, locale, errorHandler, key)

    const htmlOptions: HTMLReactParserOptions = {
      replace: (domNode: DOMNode) => {
        if (domNode instanceof Element && domNode.name === "a") {
          const props = domNode.attribs
          if (props.target === "_blank" && !props.rel) {
            return (
              <a {...props} rel="noopener noreferrer">
                {domToReact(domNode.children as DOMNode[], htmlOptions)}
              </a>
            )
          }
        }
        return undefined
      },
    }

    try {
      const parsedContent = parse(processedMessage, htmlOptions)
      const finalContent = replaceMarkersWithComponents(parsedContent, reactComponents)
      return <>{finalContent}</>
    } catch (error) {
      errorHandler({
        code: "HTML_PARSE_ERROR",
        message: `Error parsing HTML for key "${key}"`,
        key,
        originalError: error instanceof Error ? error : new Error(String(error)),
      })
      return <span>{processedMessage}</span>
    }
  }

  intl.formatMessage = (key: string, values?: Record<string, string | number | Date>): string => {
    const message = intl.__messages[key]

    if (!message) {
      errorHandler({
        code: "MISSING_MESSAGE",
        message: `Missing message for key "${key}"`,
        key,
      })
      return key
    }

    try {
      const formatter = new IntlMessageFormat(message, intl.getLocale())
      const result = formatter.format(values || {})
      return Array.isArray(result) ? result.join("") : String(result)
    } catch (error) {
      errorHandler({
        code: "FORMAT_ERROR",
        message: `Error formatting message for key "${key}"`,
        key,
        originalError: error instanceof Error ? error : new Error(String(error)),
      })
      return message
    }
  }

  intl.setMessages = (messages: Record<string, string>) => {
    intl.__messages = messages
  }

  intl.getMessage = (key: string): string => {
    return intl.__messages[key] || ""
  }

  intl.getLocale = () => intl.__intlConfig.locale || "en"

  intl.setLocale = (locale: string) => {
    intl.__intlConfig.locale = locale
  }

  intl.withProvider = (intlConfig: IntlConfig) => (WrappedComponent: React.ComponentType) => {
    if (intlConfig.messages) {
      intl.setMessages(intlConfig.messages as Record<string, string>)
    }

    intl.__intlConfig = intlConfig

    const HOC: React.FC = (props) => {
      return (
        <IntlProvider
          {...intlConfig}
          onError={(err) => {
            errorHandler({
              code: "FORMAT_ERROR",
              message: err.message,
              originalError: err instanceof Error ? err : new Error(String(err)),
            })
          }}
        >
          <WrappedComponent {...props} />
        </IntlProvider>
      )
    }
    HOC.displayName = `withYDIntlProvider(${WrappedComponent.displayName || "UnknownComponent"})`
    return HOC
  }

  return intl
}

export default createIntl

export const intl = createIntl()
