
import * as vscode from "vscode";

import { ChatProvider } from "./ui/chat-provider";

import {
  saveGeminiApiKey,
  deleteGeminiApiKey
} from "./security/secret-manager";


export function activate(context: vscode.ExtensionContext) {

  console.log("DevPilot extension is activating...");

  // 1. Register Chat Webview
  const chatProvider = new ChatProvider(
    context.extensionUri,
    context.secrets
  );

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      "devpilot.chatView",
      chatProvider,
      {
        webviewOptions: {
          retainContextWhenHidden: true
        }
      }
    )
  );

  // 2. Command: Set Gemini API Key
  const setApiKeyCommand = vscode.commands.registerCommand(
    "devpilot.setGeminiApiKey",
    async () => {

      const apiKey = await vscode.window.showInputBox({
        prompt: "Enter your Gemini API key",
        password: true,
        ignoreFocusOut: true,
        placeHolder: "Paste your Gemini API key"
      });

      if (!apiKey?.trim()) {
        return;
      }

      await saveGeminiApiKey(
        context.secrets,
        apiKey.trim()
      );

      vscode.window.showInformationMessage(
        "DevPilot: Gemini API key saved securely."
      );
    }
  );

  // 3. Command: Remove Gemini API Key
  const removeApiKeyCommand = vscode.commands.registerCommand(
    "devpilot.removeGeminiApiKey",
    async () => {

      await deleteGeminiApiKey(context.secrets);

      vscode.window.showInformationMessage(
        "DevPilot: Gemini API key removed."
      );
    }
  );

  // 4. Add commands to subscriptions
  context.subscriptions.push(
    setApiKeyCommand,
    removeApiKeyCommand
  );

  console.log("DevPilot Chat Provider registered successfully.");
}


// 5. Deactivate extension
export function deactivate() {
  console.log("DevPilot extension deactivated.");
}
