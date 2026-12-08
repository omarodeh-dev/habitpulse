import { fromDateKey } from '@/lib/dates';
import type { DateKey } from '@/types';

export function formatWeekday(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date);
}

export function formatDayMonth(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(date);
}

export function formatLongDate(key: DateKey, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(fromDateKey(key));
}

/** Collision-resistant id for locally created records. */
export function createId(): string {
  return crypto.randomUUID();
}

/** Small deterministic PRNG (mulberry32) so demo data looks the same each load. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Small, typed wrappers around Web Storage that never throw (private mode,
 * quota errors and corrupt JSON all fall back gracefully).
 */
export function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  } catch {
    return null;
  }
}

export function writeJson(storage: Storage, key: string, value: unknown): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: the app keeps working in memory.
  }
}

const MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_SIZE = 256;

/** Returns a translation key describing why the file is rejected, or null. */
export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith('image/')) return 'validation.imageType';
  if (file.size > MAX_BYTES) return 'validation.imageSize';
  return null;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image could not be decoded'));
    image.src = url;
  });
}

/** Centre-crops to a square and scales to a small JPEG data URL. */
export async function resizeToAvatar(file: File): Promise<string> {
  const image = await loadImage(file);
  URL.revokeObjectURL(image.src);
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const sx = (image.naturalWidth - side) / 2;
  const sy = (image.naturalHeight - side) / 2;
  canvas.getContext('2d')?.drawImage(image, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
  return canvas.toDataURL('image/jpeg', 0.85);
}
