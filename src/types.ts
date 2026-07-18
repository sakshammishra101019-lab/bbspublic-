export interface Source {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "model";
  content: string;
  timestamp: string;
  sources?: Source[];
  isReal?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  timestamp: string;
  useSearchGrounding: boolean;
  systemInstruction?: string;
}

export interface LimitState {
  limit: number;
  remaining: number;
  resetAt: number;
  resetInMs: number;
  count: number;
}
