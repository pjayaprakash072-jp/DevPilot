
import * as vscode from "vscode";

import { GeminiProvider } from "../ai/gemini-provider";
import type { ChatHistoryItem } from "../ai/ai-provider";

import { getGeminiApiKey } from "../security/secret-manager";

interface WebviewMessage {
  type: string;
  text?: string;
}

export async function handleWebviewMessage(
  webview: vscode.Webview,
  message: WebviewMessage,
  secrets: vscode.SecretStorage,
  history: ChatHistoryItem[]
): Promise<void> {

  if (message.type === "clearConversation") {
    history.length = 0;
    return;
  }

  if (message.type !== "sendMessage") {
    return;
  }

  const userText = message.text?.trim();

  if (!userText) {
    return;
  }
  const start = Date.now();

  try {
    console.log("[DevPilot] Message received");

    const apiKey = await getGeminiApiKey(secrets);

    console.log(
      "[DevPilot] API key retrieved:",
      Date.now() - start,
      "ms"
    );

    if (!apiKey) {
      await webview.postMessage({
        type: "assistantError",
        text: "Gemini API key is missing. Run DevPilot: Set Gemini API Key from the Command Palette."
      });
      return;
    }
    console.log("[DevPilot] Calling Gemini...");

    const aiStart = Date.now();
 
    const provider = new GeminiProvider(apiKey);

    const response = await provider.generateResponse(
      userText,
      history
    );

    console.log(
      "[DevPilot] Gemini response received:",
      Date.now() - aiStart,
      "ms"
    );

    // Update conversation history only after successful response
    history.push({
      role: "user",
      content: userText
    });

    history.push({
      role: "model",
      content: response
    });

    await webview.postMessage({
      type: "assistantResponse",
      text: response
    });

    console.log(
      "[DevPilot] Total time:",
      Date.now() - start,
      "ms"
    );

  } catch (error) {
    console.error("DevPilot Gemini error:", error);

    await webview.postMessage({
      type: "assistantError",
      text: error instanceof Error
        ? `Gemini error: ${error.message}`
        : "An unexpected error occurred while contacting Gemini."
    });
  }
}
