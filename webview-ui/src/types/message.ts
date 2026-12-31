export interface Message {    // represents the messages in our chat.
  id: string;
  role: "user" | "assistant";
  content: string;
}
/*
{
  id: "1",
  role: "user",
  content: "Explain my React project"
}
  */