import {
  cloneElement,
  createElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { IntlMessageFormat } from "intl-messageformat";
import parse, {
  Element,
  type DOMNode,
  type HTMLReactParserOptions,
} from "html-react-parser";
import { asError } from "./errors";
import { getMessage } from "./format-message";
import type {
  InterpolationValue,
  IntlErrorHandler,
  IntlOptions,
} from "./types";

// Allowlist of rendered tags. Anything else becomes an empty Fragment.
const tags = new Set(
  "a abbr b blockquote br caption code dd del div dl dt em h1 h2 h3 h4 h5 h6 hr i kbd li mark ol p pre s small span strong sub sup table tbody td th thead tr u ul".split(
    " ",
  ),
);
/** Escape string interpolations; React writes them as text/attribute values, never innerHTML. */
const escapeHTML = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );

// Strip ASCII controls, Unicode whitespace and bidi controls so `java\u2028script:` style
// payloads cannot slip past the scheme allowlist below.
const urlNoise =
  /[\u0000-\u0020\u007f-\u00a0\u1680\u2000-\u200f\u2028-\u202f\u205f\u2066-\u2069\u3000\ufeff]/g;

/**
 * Attribute allowlist for translated HTML. Only `title/lang/dir/class/aria-label` survive on
 * any tag; anchors additionally get a scheme-checked `href` and auto-hardened `rel`.
 */
function safeAttributes(node: Element) {
  const attrs: Record<string, string> = {};
  for (const name of ["title", "lang", "dir", "class", "aria-label"]) {
    if (node.attribs[name])
      attrs[name === "class" ? "className" : name] = node.attribs[name];
  }
  if (node.name === "a") {
    const href = node.attribs.href ?? "";
    // Only relative URLs and explicit web/mail protocols are accepted.
    const normalized = href.replace(urlNoise, "");
    if (
      !normalized.includes(":") ||
      /^(https?:|mailto:|tel:)/i.test(normalized)
    )
      attrs.href = href;
    if (node.attribs.target === "_blank") {
      attrs.target = "_blank";
      attrs.rel = [
        ...new Set(
          `${node.attribs.rel ?? ""} noopener noreferrer`.trim().split(/\s+/),
        ),
      ].join(" ");
    } else if (node.attribs.rel) attrs.rel = node.attribs.rel;
  }
  return attrs;
}

/**
 * Split interpolation values: React elements become unique text markers restored after ICU
 * formatting; strings are HTML-escaped; anything else raises INVALID_VALUE_TYPE.
 */
function prepareValues(
  message: string,
  values: Record<string, InterpolationValue>,
  onError: IntlErrorHandler,
  key: string,
) {
  // Grow the prefix until it collides with neither the message nor any string value.
  let prefix = "__CREATE_INTL_";
  while (
    [
      message,
      ...Object.values(values).filter((v) => typeof v === "string"),
    ].some((v) => String(v).includes(prefix))
  )
    prefix += "_";
  const components = new Map<string, ReactElement>();
  const plain: Record<string, string | number | Date> = Object.create(null);
  Object.entries(values).forEach(([name, value]) => {
    if (isValidElement(value)) {
      const marker = `${prefix}${components.size}__`;
      components.set(marker, value);
      plain[name] = marker;
    } else if (typeof value === "string") plain[name] = escapeHTML(value);
    else if (typeof value === "number" || value instanceof Date)
      plain[name] = value;
    else
      onError({
        code: "INVALID_VALUE_TYPE",
        message: "Expected string, number, Date, or React element",
        key,
      });
  });
  return { plain, components };
}

// Recursively split text on component markers; cloneElement preserves the caller's props and handlers.
function textWithComponents(
  text: string,
  components: Map<string, ReactElement>,
): ReactNode {
  const marker = [...components.keys()].find((key) => text.includes(key));
  if (!marker) return text;
  const parts = text.split(marker);
  return parts.flatMap((part, index) => [
    ...(index
      ? [cloneElement(components.get(marker)!, { key: `${marker}-${index}` })]
      : []),
    <Fragment key={`text-${marker}-${index}`}>
      {textWithComponents(part, components)}
    </Fragment>,
  ]);
}

function parseHTML(message: string, components: Map<string, ReactElement>) {
  const options: HTMLReactParserOptions = {
    replace(node: DOMNode) {
      if (node.type === "text")
        return <>{textWithComponents(node.data, components)}</>;
      if (!(node instanceof Element)) return undefined;
      // Unknown tags collapse to an empty Fragment so React never creates them.
      if (!tags.has(node.name)) return <></>;
      const children = node.children.map((child, index) => {
        // Parse each subtree through the same allowlist; parser transform handles text nodes.
        return <Fragment key={index}>{renderNode(child as DOMNode)}</Fragment>;
      });
      return createElement(node.name, safeAttributes(node), ...children);
    },
  };
  function renderNode(node: DOMNode): ReactNode {
    if (node.type === "text") return textWithComponents(node.data, components);
    return options.replace!(node, 0) as ReactNode;
  }
  return parse(message, options);
}

/**
 * Format an ICU message that may contain HTML, then parse it through the tag/attribute
 * allowlist. ICU failures return the raw message as text; the malformed string is never
 * fed back into the HTML parser.
 */
export function renderRichText(
  config: IntlOptions,
  key: string,
  values: Record<string, InterpolationValue>,
  onError: IntlErrorHandler,
): ReactNode {
  const message = getMessage(config.messages ?? {}, key);
  if (message === undefined) {
    onError({ code: "MISSING_MESSAGE", message: "Message not found", key });
    return key;
  }
  const { plain, components } = prepareValues(message, values, onError, key);
  let formatted: string;
  try {
    formatted = String(
      new IntlMessageFormat(message, config.locale, config.formats, {
        ignoreTag: true,
      }).format(plain),
    );
  } catch (error) {
    onError({
      code: "INVALID_ICU_SYNTAX",
      message: "Unable to format rich text",
      key,
      originalError: asError(error),
    });
    // Return literal text on errors. Never parse the malformed fallback as HTML.
    return message;
  }
  try {
    return parseHTML(formatted, components);
  } catch (error) {
    onError({
      code: "HTML_PARSE_ERROR",
      message: "Unable to render rich text",
      key,
      originalError: asError(error),
    });
    return formatted;
  }
}
