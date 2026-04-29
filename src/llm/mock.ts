import type { CompleteInput, CompleteOutput, LLMClient } from "./types.js";

// Deterministic mock: echoes the last user message in a friendly canned tone,
// surfacing the persona name if the system prompt mentions one. Useful for
// wiring up the conversation pipeline end-to-end without paying for tokens.
export class MockLLMClient implements LLMClient {
  async complete(input: CompleteInput): Promise<CompleteOutput> {
    const sys = input.messages.find((m) => m.role === "system")?.content ?? "";
    const lastUser = [...input.messages].reverse().find((m) => m.role === "user");
    const nameMatch = sys.match(/You are ([A-Za-z][A-Za-z0-9_ -]{0,30})/);
    const name = nameMatch?.[1]?.trim() ?? "AI";
    const text = lastUser?.content?.trim() ?? "";

    const content = text
      ? `[mock:${name}] heard: "${text.slice(0, 120)}". (real LLM not configured)`
      : `[mock:${name}] hi! (real LLM not configured)`;

    return {
      content,
      inputTokens: input.messages.reduce((n, m) => n + m.content.length, 0),
      outputTokens: content.length,
      model: "mock-llm",
    };
  }
}
