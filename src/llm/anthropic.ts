import type { ChatMessage, CompleteInput, CompleteOutput, LLMClient } from "./types.js";

// Minimal Anthropic Messages API client. No SDK dependency.
// Anthropic separates the system prompt from messages, so we collapse here.
export class AnthropicLLMClient implements LLMClient {
  constructor(
    private opts: {
      apiKey: string;
      model: string;
      baseUrl?: string;
      fetchFn?: typeof fetch;
    },
  ) {}

  async complete(input: CompleteInput): Promise<CompleteOutput> {
    const f = this.opts.fetchFn ?? fetch;
    const system = input.messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
    const messages: ChatMessage[] = input.messages.filter((m) => m.role !== "system");

    const res = await f(`${this.opts.baseUrl ?? "https://api.anthropic.com"}/v1/messages`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": this.opts.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: input.model ?? this.opts.model,
        system: system || undefined,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        max_tokens: input.maxTokens ?? 1024,
        temperature: input.temperature,
      }),
    });
    if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as {
      content: { type: string; text: string }[];
      usage?: { input_tokens?: number; output_tokens?: number };
      model?: string;
    };
    const text = json.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    return {
      content: text,
      inputTokens: json.usage?.input_tokens,
      outputTokens: json.usage?.output_tokens,
      model: json.model,
    };
  }
}
