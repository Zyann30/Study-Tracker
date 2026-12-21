import { useEffect } from 'react';
import { BookOpen, Bookmark, ChevronRight } from 'lucide-react';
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
    <section className="card flex h-full min-h-[320px] flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="icon-tile">
            <BookOpen className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Bible Verse</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              A word for your study
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span
            className="rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-semibold text-sage-700 dark:bg-sage-600/20 dark:text-sage-300"
            title="Verse changes automatically every 3 minutes"
          >
            Auto · 3m
          </span>
          <div
            className="h-0.5 w-28 overflow-hidden rounded-full bg-sage-100 sm:w-40 dark:bg-slate-700"
            aria-hidden="true"
          >
            <div key={quote.id} className="verse-progress h-full rounded-full bg-sage-500" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
        <blockquote
          key={quote.id}
          className="verse-enter max-w-md text-lg font-serif italic leading-relaxed text-slate-800 sm:text-xl dark:text-slate-100"
        >
          &ldquo;{quote.verse}&rdquo;
        </blockquote>
        <cite className="mt-4 text-sm font-semibold uppercase tracking-wide text-sage-700 not-italic dark:text-sage-300">
          {quote.reference}
        </cite>
        <span className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          {quote.translation}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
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
