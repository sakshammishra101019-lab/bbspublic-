export interface Attachment {
  name: string;
  type: string;
  size: number;
  content: string; // Base64 or plain text representation
}

export interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  attachment?: Attachment;
  isThinking?: boolean;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  systemInstruction?: string;
  model: string;
}

export interface QuotaStatus {
  count: number;
  limit: number;
  remaining: number;
  resetSeconds: number;
}
