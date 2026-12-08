import axios, { isAxiosError } from 'axios';
import { z } from 'zod';
import type { Quote } from '@/api/public';
import { env } from '@/config';
import { type Language, LANGUAGE_CONFIG } from '@/i18n';

type AiErrorCode = 'missingKey' | 'invalidKey' | 'rateLimit' | 'network' | 'badResponse' | 'unknown';

/** An AI failure reduced to a code the UI can translate. */
export class AiError extends Error {
  readonly code: AiErrorCode;

  constructor(code: AiErrorCode, options?: ErrorOptions) {
    super(`AI request failed: ${code}`, options);
    this.name = 'AiError';
    this.code = code;
  }
}

function codeForStatus(status: number): AiErrorCode {
  if (status === 401 || status === 403) return 'invalidKey';
  if (status === 429) return 'rateLimit';
  return 'unknown';
}

/** Maps any thrown value from the AI call to a typed AiError. */
function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  if (!isAxiosError(error)) return new AiError('badResponse', { cause: error });
  const status = error.response?.status;
  return new AiError(status === undefined ? 'network' : codeForStatus(status), { cause: error });
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const completionSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1),
});

const aiHttp = axios.create({ baseURL: env.aiBaseUrl, timeout: 30_000 });

export function hasAiKey(): boolean {
  return env.aiApiKey.length > 0;
}

async function postCompletion(messages: ChatMessage[]): Promise<unknown> {
  const { data } = await aiHttp.post<unknown>(
    '/chat/completions',
    { model: env.aiModel, messages, temperature: 0.6, max_tokens: 600 },
    { headers: { Authorization: `Bearer ${env.aiApiKey}` } },
  );
  return data;
}

/** Sends a chat to any OpenAI-compatible endpoint (Groq, OpenRouter, Gemini). */
export async function sendChat(messages: ChatMessage[]): Promise<string> {
  if (!hasAiKey()) throw new AiError('missingKey');
  try {
    const parsed = completionSchema.parse(await postCompletion(messages));
    return parsed.choices[0]?.message.content.trim() ?? '';
  } catch (error) {
    throw toAiError(error);
  }
}

const translationSchema = z.object({ text: z.string().min(1), author: z.string().min(1) });

function buildPrompt(language: Language): string {
  const name = LANGUAGE_CONFIG[language].englishName;
  return [
    `Translate the quote you are given into natural, eloquent ${name}.`,
    `Keep its meaning and tone. Write the author's name in ${name} script.`,
    'Reply with JSON only, no code fences or extra text: {"text": "...", "author": "..."}',
  ].join('\n');
}

/** Pulls the first {...} object out of a reply, in case the model wraps it in prose or fences. */
function parseTranslation(reply: string): Quote {
  const json = reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1);
  try {
    return translationSchema.parse(JSON.parse(json));
  } catch (error) {
    throw new AiError('badResponse', { cause: error });
  }
}

/** Translates an English quote with the app's AI model. */
export async function translateQuote(quote: Quote, language: Language): Promise<Quote> {
  const reply = await sendChat([
    { role: 'system', content: buildPrompt(language) },
    { role: 'user', content: JSON.stringify({ text: quote.text, author: quote.author }) },
  ]);
  return parseTranslation(reply);
}
