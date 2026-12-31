
import {
  useEffect,
  useRef,
  useState
} from "react";

import ChatMessages from "./components/ChatMessages";
import ChatInput from "./components/ChatInput";
import WelcomeScreen from "./components/WelcomeScreen";

import { useVSCode } from "./hooks/useVSCode";
import type { Message } from "./types/message";

function App() {
  const { postMessage } = useVSCode();

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;

      if (data.type === "assistantResponse") {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.text
          }
        ]);

        setLoading(false);
      }

      if (data.type === "assistantError") {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              data.text ||
              "Something went wrong. Please try again."
          }
        ]);

        setLoading(false);
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end"
    });
  }, [messages, loading]);

  function sendMessage(text: string) {
    const content = text.trim();

    if (!content || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "user",
        content
      }
    ]);

    setLoading(true);

    postMessage({
      type: "sendMessage",
      text: content
    });
  }

  function clearConversation() {
    if (loading) return;

    setMessages([]);

    postMessage({
      type: "clearConversation"
    });
  }

  return (
    <div className="app">
      <main className="chat-main">
        {messages.length === 0 ? (
          <WelcomeScreen />
        ) : (
          <ChatMessages messages={messages} />
        )}

        {loading && (
          <div className="thinking-indicator">
            <div className="thinking-dots">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      <ChatInput
        onSend={sendMessage}
        onClear={clearConversation}
        disabled={loading}
      />
    </div>
  );
}

export default App;
