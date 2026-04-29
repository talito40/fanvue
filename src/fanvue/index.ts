import type { Config } from "../config.js";
import { MockFanvueAdapter } from "./mock.js";
import { RealFanvueAdapter } from "./real.js";
import type { FanvueAdapter } from "./types.js";

export * from "./types.js";
export { MockFanvueAdapter } from "./mock.js";

export function makeFanvueAdapter(cfg: Config): FanvueAdapter {
  if (cfg.FANVUE_MODE === "mock") return new MockFanvueAdapter();
  if (!cfg.FANVUE_API_KEY) throw new Error("FANVUE_MODE=real requires FANVUE_API_KEY");
  return new RealFanvueAdapter({
    apiKey: cfg.FANVUE_API_KEY,
    baseUrl: cfg.FANVUE_BASE_URL,
  });
}
