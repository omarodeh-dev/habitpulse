function read(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

/** Typed, defaulted view of the Vite environment. */
export const env = {
  demoEmail: read(import.meta.env.VITE_DEMO_EMAIL, 'demo@habitpulse.app'),
  demoPassword: read(import.meta.env.VITE_DEMO_PASSWORD, 'Habit@2026'),
  aiBaseUrl: read(import.meta.env.VITE_AI_BASE_URL, 'https://openrouter.ai/api/v1'),
  aiModel: read(import.meta.env.VITE_AI_MODEL, 'meta-llama/llama-3.3-70b-instruct'),
  aiApiKey: read(import.meta.env.VITE_AI_API_KEY, ''),
} as const;

const PREFIX = 'habitpulse:v1';

/** localStorage keys, versioned so the shape can evolve safely. */
export const STORAGE_KEYS = {
  auth: `${PREFIX}:auth`,
  profile: `${PREFIX}:profile`,
  habits: `${PREFIX}:habits`,
  completions: `${PREFIX}:completions`,
  preferences: `${PREFIX}:preferences`,
} as const;

/** sessionStorage key for the cached motivational quote. */
export const QUOTE_SESSION_KEY = `${PREFIX}:quote`;
