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

// Skeleton for the real Pykaso REST client.
// Endpoint paths below are placeholders matching docs.pykaso.ai's documented
// async pattern (POST creates a job, GET /jobs/:id returns status/result).
// Confirm exact paths in https://docs.pykaso.ai/ and adjust before flipping
// PYKASO_MODE=real.
export class RealPykasoClient implements PykasoClient {
  constructor(
    private opts: {
      apiKey: string;
      baseUrl: string;
      fetchFn?: typeof fetch;
    },
  ) {}

  private get fetchFn() {
    return this.opts.fetchFn ?? fetch;
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    const res = await this.fetchFn(`${this.opts.baseUrl}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.opts.apiKey}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`Pykaso ${path} failed: ${res.status} ${await res.text()}`);
    }
    return (await res.json()) as T;
  }

  private async get<T>(path: string): Promise<T> {
    const res = await this.fetchFn(`${this.opts.baseUrl}${path}`, {
      headers: { authorization: `Bearer ${this.opts.apiKey}` },
    });
    if (!res.ok) {
      throw new Error(`Pykaso ${path} failed: ${res.status} ${await res.text()}`);
    }
    return (await res.json()) as T;
  }

  trainCharacter(input: TrainCharacterInput): Promise<PykasoJobRef> {
    return this.post<PykasoJobRef>("/v1/characters/train", input);
  }

  generateImage(input: GenerateImageInput): Promise<PykasoJobRef> {
    return this.post<PykasoJobRef>("/v1/images/generate", input);
  }

  generateVideo(input: GenerateVideoInput): Promise<PykasoJobRef> {
    return this.post<PykasoJobRef>("/v1/videos/generate", input);
  }

  upscale(input: UpscaleInput): Promise<PykasoJobRef> {
    return this.post<PykasoJobRef>("/v1/images/upscale", input);
  }

  faceSwap(input: FaceSwapInput): Promise<PykasoJobRef> {
    return this.post<PykasoJobRef>("/v1/images/face-swap", input);
  }

  getJob(jobId: string): Promise<PykasoJobResult> {
    return this.get<PykasoJobResult>(`/v1/jobs/${encodeURIComponent(jobId)}`);
  }
}
