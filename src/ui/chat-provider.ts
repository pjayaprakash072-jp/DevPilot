
import * as vscode from "vscode";

import type { ChatHistoryItem } from "../ai/ai-provider";

import { handleWebviewMessage } from "./message-handler";


export class ChatProvider
  implements vscode.WebviewViewProvider {

  // 1. Store conversation history
  private history: ChatHistoryItem[] = [];

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly secrets: vscode.SecretStorage
  ) {}

  async resolveWebviewView(
    view: vscode.WebviewView
  ): Promise<void> {

    // 1. Configure Webview permissions
    view.webview.options = {
      enableScripts: true,

      localResourceRoots: [
        vscode.Uri.joinPath(
          this.extensionUri,
          "media",
          "ui"
        )
      ]
    };

    // 2. Locate React production build
    const uiPath = vscode.Uri.joinPath(
      this.extensionUri,
      "media",
      "ui"
    );

    const indexPath = vscode.Uri.joinPath(
      uiPath,
      "index.html"
    );

    // 3. Read React index.html
    const content =
      await vscode.workspace.fs.readFile(indexPath);

    let html = Buffer.from(content).toString("utf8");

    // 4. Convert local asset paths into Webview URLs
    html = html.replace(
      /(src|href)="([^"]+)"/g,
      (match, attribute, assetPath) => {

        const normalizedPath = assetPath.replace(
          /^\.?\//,
          ""
        );

        if (!normalizedPath.startsWith("assets/")) {
          return match;
        }

        const assetUri = vscode.Uri.joinPath(
          uiPath,
          ...normalizedPath.split("/")
        );

        const webviewUri =
          view.webview.asWebviewUri(assetUri);

        return `${attribute}="${webviewUri}"`;
      }
    );

    // 5. Add Content Security Policy
    const csp = `
      default-src 'none';
      script-src ${view.webview.cspSource};
      style-src ${view.webview.cspSource} 'unsafe-inline';
      img-src ${view.webview.cspSource} data: https:;
      font-src ${view.webview.cspSource} data:;
    `;

    html = html.replace(
      "<head>",
      `<head>
        <meta charset="UTF-8">
        <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

        <meta
          http-equiv="Content-Security-Policy"
          content="${csp.replace(/\s+/g, " ").trim()}"
        />
      `
    );

    // 6. Display React inside VS Code
    view.webview.html = html;

    // 7. Receive messages from React Webview
    //    and pass them to the message handler
    view.webview.onDidReceiveMessage(
      async (message) => {

        await handleWebviewMessage(
          view.webview,
          message,
          this.secrets,
          this.history
        );

      }
    );
  }
}
