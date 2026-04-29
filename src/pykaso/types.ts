// Pykaso operates async: submit job -> poll -> result. We mirror that.

export type PykasoJobKind =
  | "train"
  | "generate_image"
  | "generate_video"
  | "upscale"
  | "face_swap";

export type PykasoJobStatus = "queued" | "running" | "succeeded" | "failed";

export interface PykasoJobRef {
  jobId: string;
  status: PykasoJobStatus;
}

export interface PykasoJobResult<T = unknown> {
  jobId: string;
  status: PykasoJobStatus;
  data?: T;
  error?: string;
}

export interface TrainCharacterInput {
  name: string;
  // URLs or local paths to reference images (10-50 per Pykaso UI guidance)
  images: string[];
  targetFace?: string;
}

export interface TrainCharacterResult {
  pykasoCharId: string;
}

export interface GenerateImageInput {
  pykasoCharId: string;
  prompt: string;
  negativePrompt?: string;
  // "flux" or other model id from Pykaso
  model?: string;
  preset?: "ultra_realistic" | "stylized" | "anime";
  promptAdherence?: number; // 0..1
  aspectRatio?: "1:1" | "9:16" | "16:9" | "4:5";
  count?: number; // 1..4
  seed?: number;
}

export interface GenerateImageResult {
  images: { url: string; seed?: number }[];
}

export interface UpscaleInput {
  imageUrl: string;
  strength?: "low" | "medium" | "high";
  megapixels?: 2 | 4;
}

export interface UpscaleResult {
  url: string;
}

export interface FaceSwapInput {
  pykasoCharId: string;
  targetImageUrl: string;
}

export interface FaceSwapResult {
  url: string;
}

export interface GenerateVideoInput {
  imageUrl: string;
  prompt: string;
  negativePrompt?: string;
  durationSec?: 3 | 5 | 8;
  aspectRatio?: "1:1" | "9:16" | "16:9";
  freedomLevel?: "none" | "medium" | "lots";
  quality?: "hd" | "fullhd";
}

export interface GenerateVideoResult {
  url: string;
}

export interface PykasoClient {
  trainCharacter(input: TrainCharacterInput): Promise<PykasoJobRef>;
  generateImage(input: GenerateImageInput): Promise<PykasoJobRef>;
  generateVideo(input: GenerateVideoInput): Promise<PykasoJobRef>;
  upscale(input: UpscaleInput): Promise<PykasoJobRef>;
  faceSwap(input: FaceSwapInput): Promise<PykasoJobRef>;

  getJob(jobId: string): Promise<PykasoJobResult>;
}
