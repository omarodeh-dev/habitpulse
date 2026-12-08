import { useQuery } from '@tanstack/react-query';
import { hasAiKey, translateQuote } from '@/api/ai';
import { fetchRandomQuote, type Quote } from '@/api/public';
import { QUOTE_SESSION_KEY } from '@/config';
import { type Language, useLanguage } from '@/i18n';
import { readJson, writeJson } from '@/lib/utils';

function readCachedQuote(): Quote | undefined {
  return readJson<Quote>(sessionStorage, QUOTE_SESSION_KEY) ?? undefined;
}

function writeCachedQuote(quote: Quote): void {
  writeJson(sessionStorage, QUOTE_SESSION_KEY, quote);
}

async function fetchAndCacheQuote({ signal }: { signal: AbortSignal }) {
  const quote = await fetchRandomQuote(signal);
  writeCachedQuote(quote);
  return quote;
}

/**
 * The quote is fetched once per browser tab session: the session-cached
 * value seeds the query and never goes stale, so only Refresh refetches.
 */
export function useQuote() {
  return useQuery({
    queryKey: ['quote'],
    queryFn: fetchAndCacheQuote,
    initialData: readCachedQuote,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

/** Quotes are fetched in English, the source API's only language. */
const SOURCE_LANGUAGE: Language = 'en';

export interface LocalizedQuote {
  quote: Quote | undefined;
  /** Language the shown quote is written in. Falls back to English if translation fails. */
  language: Language;
  isTranslating: boolean;
}

/** Shows the quote in the page language, translating it with the AI when needed. */
export function useLocalizedQuote(source: Quote | undefined): LocalizedQuote {
  const { language } = useLanguage();
  const needsTranslation = source !== undefined && language !== SOURCE_LANGUAGE && hasAiKey();
  const translation = useQuery({
    queryKey: ['quote', 'translation', language, source?.text, source?.author],
    queryFn: () => translateQuote(source as Quote, language),
    enabled: needsTranslation,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1,
  });
  if (!needsTranslation) return { quote: source, language: SOURCE_LANGUAGE, isTranslating: false };
  if (translation.data) return { quote: translation.data, language, isTranslating: false };
  return { quote: source, language: SOURCE_LANGUAGE, isTranslating: translation.isPending };
}
