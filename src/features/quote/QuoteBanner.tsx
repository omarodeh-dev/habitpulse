import { Quote as QuoteIcon, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { InlineError, Skeleton } from '@/components/ui/Feedback';
import { type LocalizedQuote, useLocalizedQuote, useQuote } from '@/features/quote/quote';
import { LANGUAGE_CONFIG } from '@/i18n';

interface QuoteBodyProps {
  localized: LocalizedQuote;
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
}

function QuoteBody({ localized, isFetching, isError, onRetry }: QuoteBodyProps) {
  const { t } = useTranslation();
  const { quote, language, isTranslating } = localized;
  if (isFetching || isTranslating) return <QuoteSkeleton />;
  if (isError) {
    const retry = (
      <Button size="sm" variant="secondary" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    );
    return <InlineError message={t('quote.error')} action={retry} />;
  }
  if (!quote) return null;
  return (
    <blockquote lang={language} dir={LANGUAGE_CONFIG[language].direction} className="text-start">
      <p className="text-base leading-relaxed font-medium">“{quote.text}”</p>
      <footer className="mt-1 text-sm opacity-80">— {quote.author}</footer>
    </blockquote>
  );
}

function QuoteSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-hidden="true">
      <Skeleton className="h-4 w-full bg-white/25" />
      <Skeleton className="h-4 w-2/3 bg-white/25" />
      <Skeleton className="mt-1 h-3 w-24 bg-white/25" />
    </div>
  );
}

export function QuoteBanner() {
  const { t } = useTranslation();
  const query = useQuote();
  const localized = useLocalizedQuote(query.data);
  const refresh = () => void query.refetch();
  return (
    <section
      aria-label={t('quote.title')}
      aria-busy={query.isFetching || localized.isTranslating}
      className="from-brand-600 flex items-start gap-4 rounded-2xl bg-gradient-to-br to-violet-600 p-5 text-white shadow-sm"
    >
      <QuoteIcon className="mt-1 size-6 shrink-0 opacity-70 rtl:-scale-x-100" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <QuoteBody localized={localized} isFetching={query.isFetching} isError={query.isError} onRetry={refresh} />
      </div>
      <RefreshButton loading={query.isFetching || localized.isTranslating} onClick={refresh} />
    </section>
  );
}

function RefreshButton({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  const { t } = useTranslation();
  return (
    <Button
      size="sm"
      variant="ghost"
      className="text-white hover:bg-white/15"
      onClick={onClick}
      disabled={loading}
      aria-label={t('quote.refresh')}
      title={t('quote.refresh')}
    >
      <RefreshCw className={loading ? 'size-4 animate-spin' : 'size-4'} aria-hidden="true" />
    </Button>
  );
}
