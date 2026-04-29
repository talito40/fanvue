import { z } from "zod";

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  DATABASE_URL: z.string().min(1),

  PYKASO_MODE: z.enum(["mock", "real"]).default("mock"),
  PYKASO_API_KEY: z.string().optional(),
  PYKASO_BASE_URL: z.string().url().default("https://api.pykaso.ai"),

  LLM_MODE: z.enum(["mock", "real"]).default("mock"),
  LLM_PROVIDER: z.enum(["openai", "anthropic"]).default("openai"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default("claude-sonnet-4-6"),

  FANVUE_MODE: z.enum(["mock", "real"]).default("mock"),
  FANVUE_API_KEY: z.string().optional(),
  FANVUE_BASE_URL: z.string().url().default("https://api.fanvue.com"),
  FANVUE_WEBHOOK_SECRET: z.string().optional(),

  STORAGE_DIR: z.string().default("./storage"),
});

export type Config = z.infer<typeof schema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment config:\n${issues}`);
  }
  return parsed.data;
}
