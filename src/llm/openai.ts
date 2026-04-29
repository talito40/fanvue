import type { CompleteInput, CompleteOutput, LLMClient } from "./types.js";

// Minimal OpenAI Chat Completions client. No SDK dependency.
export class OpenAILLMClient implements LLMClient {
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
    const res = await f(`${this.opts.baseUrl ?? "https://api.openai.com"}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.opts.apiKey}`,
      },
      body: JSON.stringify({
        model: input.model ?? this.opts.model,
        messages: input.messages,
        max_tokens: input.maxTokens,
        temperature: input.temperature,
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as {
      choices: { message: { content: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
      model?: string;
    };
    return {
      content: json.choices[0]?.message?.content ?? "",
      inputTokens: json.usage?.prompt_tokens,
      outputTokens: json.usage?.completion_tokens,
      model: json.model,
    };
  }
}
