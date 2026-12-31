
import * as vscode from "vscode";

const GEMINI_API_KEY = "devpilot.geminiApiKey";

export async function saveGeminiApiKey(
  secrets: vscode.SecretStorage,
  apiKey: string
): Promise<void> {
  await secrets.store(GEMINI_API_KEY, apiKey);
}

export async function getGeminiApiKey(
  secrets: vscode.SecretStorage
): Promise<string | undefined> {
  return secrets.get(GEMINI_API_KEY);
}

export async function deleteGeminiApiKey(
  secrets: vscode.SecretStorage
): Promise<void> {
  await secrets.delete(GEMINI_API_KEY);
}
