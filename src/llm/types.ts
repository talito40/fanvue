export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface CompleteInput {
  messages: ChatMessage[];
  // Soft cap; provider may exceed slightly
  maxTokens?: number;
  temperature?: number;
  // Provider-specific overrides (model name, etc.)
  model?: string;
}

export interface CompleteOutput {
  content: string;
  // Optional usage info (provider-dependent)
  inputTokens?: number;
  outputTokens?: number;
  model?: string;
}

export interface LLMClient {
  complete(input: CompleteInput): Promise<CompleteOutput>;
}
