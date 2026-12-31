
export interface AIProvider {
  generateResponse(
    message: string,
    history: ChatHistoryItem[]
  ): Promise<string>;
}

export interface ChatHistoryItem {
  role: "user" | "model";
  content: string;
}
