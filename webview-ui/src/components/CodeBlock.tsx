import { useState } from "react";
import hljs from "highlight.js";

interface Props {
  code: string;
  language?: string;
}

export default function CodeBlock({
  code,
  language = "text"
}: Props) {
  const [copied, setCopied] = useState(false);

  let highlightedCode: string;

  try {
    if (language !== "text" && hljs.getLanguage(language)) {
      highlightedCode = hljs.highlight(code, {
        language,
        ignoreIllegals: true
      }).value;
    } else {
      highlightedCode = hljs.highlightAuto(code).value;
    }
  } catch {
    highlightedCode = hljs.highlightAuto(code).value;
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Unable to copy code:", error);
    }
  }

  return (
    <div className="code-block">
      <div className="code-header">
        <span className="code-language">
          {language}
        </span>

        <button
          className="copy-code-button"
          onClick={copyCode}
          title="Copy code"
          type="button"
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>

      <pre>
        <code
          className="hljs"
          dangerouslySetInnerHTML={{
            __html: highlightedCode
          }}
        />
      </pre>
    </div>
  );
}