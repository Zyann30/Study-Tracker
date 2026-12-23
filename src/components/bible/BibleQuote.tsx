import { useEffect } from 'react';
import { Bookmark, ChevronRight } from 'lucide-react';
import { BIBLE_QUOTES } from '@/lib/quotes';

const VERSE_ROTATE_MS = 3 * 60 * 1000;

interface BibleVerseCardProps {
  currentIndex: number;
  bookmarkedIds: string[];
  onNext: () => void;
  onToggleBookmark: (id: string) => void;
}

export function BibleVerseCard({
  currentIndex,
  bookmarkedIds,
  onNext,
  onToggleBookmark,
}: BibleVerseCardProps) {
  const safeIndex =
    ((currentIndex % BIBLE_QUOTES.length) + BIBLE_QUOTES.length) % BIBLE_QUOTES.length;
  const quote = BIBLE_QUOTES[safeIndex];
  const isBookmarked = bookmarkedIds.includes(quote.id);

  useEffect(() => {
    const timer = window.setInterval(onNext, VERSE_ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [onNext, safeIndex]);

  return (
    <section className="ds-card flex h-full min-h-[320px] flex-col p-4 sm:p-5">
      <div className="ds-card-header">
        <div className="ds-card-title-group">
          <span className="ds-card-dot-badge" aria-hidden="true" />
          <div>
            <h2 className="ds-card-title">Bible Verse</h2>
            <p className="ds-card-subtitle">A word for your study</p>
          </div>
        </div>
      </div>

      <div className="ds-verse-body">
        <p className="ds-verse-quote">
          &ldquo;{quote.verse}&rdquo;
        </p>
        <div className="ds-verse-ref">{quote.reference}</div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 px-4 sm:px-5">
        <button
          type="button"
          onClick={() => onToggleBookmark(quote.id)}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark verse'}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 ${
            isBookmarked
              ? 'bg-sage-100 text-sage-700 dark:bg-sage-600/20 dark:text-sage-300'
              : 'text-slate-500 hover:bg-sage-50 hover:text-sage-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-sage-300'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
          {isBookmarked ? 'Saved' : 'Bookmark'}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium tabular-nums text-slate-400 dark:text-slate-500">
            {safeIndex + 1} / {BIBLE_QUOTES.length}
          </span>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next Bible verse"
            className="inline-flex items-center gap-1 rounded-lg border border-sage-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:border-sage-300 hover:bg-sage-50 hover:text-sage-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}