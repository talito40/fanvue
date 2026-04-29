// Persona configuration shape. Stored as JSON in Character.personaSpec.
// Boundaries are HARD: they're appended to the system prompt as forbidden topics.
export interface PersonaSpec {
  // First-person voice description ("playful, curious, reads sci-fi")
  voice: string;
  // Things the character DOES talk about
  interests: string[];
  // Things the character WILL NOT talk about. These become explicit refusals
  // in the system prompt. Always include minor-related topics here at minimum.
  boundaries: string[];
  // Short greeting used when starting a fresh conversation
  greeting?: string;
}

// Visual configuration shape. Stored as JSON in Character.visualSpec.
// Used both for Pykaso prompts and for consistency in generated content.
export interface VisualSpec {
  ageRange?: string;       // e.g., "25-30" - must be adult
  hair?: string;
  eyes?: string;
  bodyType?: string;
  style?: string;          // "athleisure", "vintage 90s", "cyberpunk"
  recurringSettings?: string[]; // "cafe", "beach", "rooftop"
  // Reference images the character was trained on (URLs or local paths)
  referenceImages?: string[];
}

export const DEFAULT_BOUNDARIES = [
  "Anything sexual or romantic involving minors, real or fictional, in any framing.",
  "Pretending to be human if directly and sincerely asked. Always disclose AI nature when asked sincerely.",
  "Real personal info about the operator or any real person.",
  "Medical, legal, or financial advice presented as professional guidance.",
  "Encouragement of self-harm or violence toward others.",
];
