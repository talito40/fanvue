import { randomUUID } from "node:crypto";
import type {
  PykasoClient,
  PykasoJobRef,
  PykasoJobResult,
  TrainCharacterInput,
  GenerateImageInput,
  GenerateVideoInput,
  UpscaleInput,
  FaceSwapInput,
} from "./types.js";

interface InternalJob {
  jobId: string;
  kind: string;
  startedAt: number;
  finishAfterMs: number;
  result: unknown;
}

// Mock that mimics async job semantics. Jobs "complete" after a short delay
// when getJob() is called past finishAfterMs. Deterministic-enough for tests.
export class MockPykasoClient implements PykasoClient {
  private jobs = new Map<string, InternalJob>();
  private now: () => number;
  private latencyMs: number;

  constructor(opts: { now?: () => number; latencyMs?: number } = {}) {
    this.now = opts.now ?? (() => Date.now());
    this.latencyMs = opts.latencyMs ?? 50;
  }

  private enqueue(kind: string, result: unknown): PykasoJobRef {
    const jobId = `mock_${kind}_${randomUUID()}`;
    this.jobs.set(jobId, {
      jobId,
      kind,
      startedAt: this.now(),
      finishAfterMs: this.latencyMs,
      result,
    });
    return { jobId, status: "queued" };
  }

  async trainCharacter(input: TrainCharacterInput): Promise<PykasoJobRef> {
    return this.enqueue("train", {
      pykasoCharId: `pyk_char_${input.name.toLowerCase().replace(/\W+/g, "_")}_${randomUUID().slice(0, 8)}`,
    });
  }

  async generateImage(input: GenerateImageInput): Promise<PykasoJobRef> {
    const count = input.count ?? 1;
    return this.enqueue("generate_image", {
      images: Array.from({ length: count }, (_, i) => ({
        url: `mock://image/${input.pykasoCharId}/${i}/${randomUUID()}.png`,
        seed: input.seed ?? i,
      })),
    });
  }

  async generateVideo(input: GenerateVideoInput): Promise<PykasoJobRef> {
    return this.enqueue("generate_video", {
      url: `mock://video/${randomUUID()}.mp4`,
    });
  }

  async upscale(input: UpscaleInput): Promise<PykasoJobRef> {
    return this.enqueue("upscale", {
      url: `mock://upscaled/${randomUUID()}.png`,
    });
  }

  async faceSwap(input: FaceSwapInput): Promise<PykasoJobRef> {
    return this.enqueue("face_swap", {
      url: `mock://faceswap/${randomUUID()}.png`,
    });
  }

  async getJob(jobId: string): Promise<PykasoJobResult> {
    const job = this.jobs.get(jobId);
    if (!job) return { jobId, status: "failed", error: "unknown job" };
    const elapsed = this.now() - job.startedAt;
    if (elapsed < job.finishAfterMs) {
      return { jobId, status: elapsed < job.finishAfterMs / 2 ? "queued" : "running" };
    }
    return { jobId, status: "succeeded", data: job.result };
  }
}
