import { useEffect, useMemo, useRef, useState } from "react";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

let shared: Promise<HighlighterCore> | undefined;

function loadHighlighter() {
  return (shared ??= createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    langs: [import("shiki/langs/tsx.mjs")],
    themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
  }));
}

function highlight(highlighter: HighlighterCore, value: string) {
  try {
    const { tokens } = highlighter.codeToTokens(value, {
      lang: "tsx",
      themes: { light: "github-light", dark: "github-dark" },
    });
    return tokens.map((line, index) => (
      <div key={index}>
        {line.length ? (
          line.map((token) => (
            <span key={token.offset} style={token.htmlStyle}>
              {token.content}
            </span>
          ))
        ) : (
          <br />
        )}
      </div>
    ));
  } catch {
    // Keep the native text visible if the grammar cannot process a draft.
    return null;
  }
}

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export default function CodeEditor({ label, value, onChange }: Props) {
  const [highlighter, setHighlighter] = useState<HighlighterCore>();
  const layer = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    loadHighlighter()
      .then(setHighlighter)
      .catch(() => setHighlighter(undefined));
  }, []);

  const lines = useMemo(() => highlighter && highlight(highlighter, value), [highlighter, value]);

  function syncScroll() {
    if (layer.current && input.current) {
      const { scrollLeft, scrollTop } = input.current;
      layer.current.style.transform = `translate(${-scrollLeft}px, ${-scrollTop}px)`;
    }
  }

  useEffect(syncScroll, [lines]);

  return (
    <div className="playground-editor">
      {lines && (
        <div className="playground-highlight" aria-hidden="true" ref={layer}>
          {lines}
        </div>
      )}
      <textarea
        ref={input}
        aria-label={label}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        value={value}
        onScroll={syncScroll}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
