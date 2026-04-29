import type { Config } from "../config.js";
import { AnthropicLLMClient } from "./anthropic.js";
import { MockLLMClient } from "./mock.js";
import { OpenAILLMClient } from "./openai.js";
import type { LLMClient } from "./types.js";

export * from "./types.js";

export function makeLLMClient(cfg: Config): LLMClient {
  if (cfg.LLM_MODE === "mock") return new MockLLMClient();
  if (cfg.LLM_PROVIDER === "openai") {
    if (!cfg.OPENAI_API_KEY) throw new Error("LLM_MODE=real (openai) requires OPENAI_API_KEY");
    return new OpenAILLMClient({ apiKey: cfg.OPENAI_API_KEY, model: cfg.OPENAI_MODEL });
  }
  if (cfg.LLM_PROVIDER === "anthropic") {
    if (!cfg.ANTHROPIC_API_KEY) throw new Error("LLM_MODE=real (anthropic) requires ANTHROPIC_API_KEY");
    return new AnthropicLLMClient({ apiKey: cfg.ANTHROPIC_API_KEY, model: cfg.ANTHROPIC_MODEL });
  }
  throw new Error(`Unsupported LLM_PROVIDER: ${cfg.LLM_PROVIDER}`);
}
