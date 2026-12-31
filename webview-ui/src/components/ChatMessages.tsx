
import React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "./CodeBlock";
import type { Message } from "../types/message";

interface Props {
  messages: Message[];
}

function normalizeMarkdown(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, num: string) =>
      String.fromCodePoint(Number(num))
    )
    .replace(/\\\\([#*_\`>|-])/g, "$1")
    .replace(/\\\\\r?\n/g, "\n")
    .trim();
}

function extractText(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";

  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }

  return "";
}

const markdownComponents: Components = {
  code({ className, children, ...props }) {
    return (
      <code className={`inline-code ${className || ""}`} {...props}>
        {children}
      </code>
    );
  },

  pre({ children }) {
    const child = React.Children.toArray(children)[0];

    if (
      React.isValidElement<{
        className?: string;
        children?: React.ReactNode;
      }>(child)
    ) {
      const className = child.props.className || "";
      const language =
        className.match(/language-([\w-]+)/)?.[1] || "text";

      return (
        <CodeBlock
          code={extractText(child.props.children).replace(/\n$/, "")}
          language={language}
        />
      );
    }

    return <pre>{children}</pre>;
  },

  a({ href, children }) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
};

export default function ChatMessages({ messages }: Props) {
  return (
    <div className="messages">
      {messages.map((message) => {
        const isUser = message.role === "user";

        return (
          <div
            key={message.id}
            className={`message-row ${
              isUser ? "user-row" : "assistant-row"
            }`}
          >
            <div
              className={`message-bubble ${
                isUser ? "user-bubble" : "assistant-bubble"
              }`}
            >
              {isUser ? (
                <p className="user-message-text">
                  {message.content}
                </p>
              ) : (
                <div className="markdown-content">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                  >
                    {normalizeMarkdown(message.content)}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
