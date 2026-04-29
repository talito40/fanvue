import type { Config } from "../config.js";
import { MockPykasoClient } from "./mock.js";
import { RealPykasoClient } from "./real.js";
import type { PykasoClient } from "./types.js";

export * from "./types.js";

export function makePykasoClient(cfg: Config): PykasoClient {
  if (cfg.PYKASO_MODE === "mock") return new MockPykasoClient();
  if (!cfg.PYKASO_API_KEY) {
    throw new Error("PYKASO_MODE=real requires PYKASO_API_KEY");
  }
  return new RealPykasoClient({
    apiKey: cfg.PYKASO_API_KEY,
    baseUrl: cfg.PYKASO_BASE_URL,
  });
}
