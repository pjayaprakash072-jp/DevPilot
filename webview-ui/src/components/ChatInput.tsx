
import { useState } from "react";

interface Props {
  onSend: (message: string) => void;
  onClear?: () => void;
  disabled?: boolean;
}

export default function ChatInput({
  onSend,
  onClear,
  disabled
}: Props) {
  const [input, setInput] = useState("");

  function handleSend() {
    const message = input.trim();

    if (!message || disabled) return;

    onSend(message);
    setInput("");
  }

  return (
    <div className="chat-input-container">
      <div className="input-toolbar">
        <button
          className="clear-button"
          onClick={onClear}
          disabled={!onClear || disabled}
          title="Clear conversation"
          aria-label="Clear conversation"
          type="button"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="m19 6-1 14H6L5 6" />
            <path d="M10 11v5M14 11v5" />
          </svg>
        </button>
      </div>

      <div className="chat-input">
        <textarea
          value={input}
          placeholder="Message..."
          disabled={disabled}
          rows={1}
          onChange={(event) => {
            setInput(event.target.value);
          }}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              handleSend();
            }
          }}
        />

        <button
          className="send-button"
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          title="Send message"
          aria-label="Send message"
          type="button"
        >
          ↑
        </button>
      </div>

      <p className="input-hint">
        AI can make mistakes. Check important information.
      </p>
    </div>
  );
}
