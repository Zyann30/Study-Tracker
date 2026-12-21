import { useCallback } from 'react';
import { BookOpen, Shuffle, Bookmark, ChevronRight } from 'lucide-react';
import type { BibleQuote } from '@/types';
import { BIBLE_QUOTES } from '@/lib/quotes';

interface BibleQuoteProps {
  currentIndex: number;
  bookmarkedIds: string[];
  setCurrentIndex: (i: number) => void;
  toggleBookmark: (id: string) => void;
}

export function BibleQuote({
  currentIndex,
  bookmarkedIds,
  setCurrentIndex,
  toggleBookmark,
}: BibleQuoteProps) {
  const quote = BIBLE_QUOTES[currentIndex];
  const isBookmarked = bookmarkedIds.includes(quote.id);

  const next = useCallback(() => {
    setCurrentIndex((currentIndex + 1) % BIBLE_QUOTES.length);
  }, [setCurrentIndex, currentIndex]);

  return (
    <section className="card flex flex-col h-full bg-cream-50 dark:bg-slate-800/50 border-sage-200 dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-earth-600" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Bible Verse</h2>
        </div>
        <button
          onClick={next}
          className="p-2 rounded-md text-slate-500 hover:text-sage-600 hover:bg-sage-50 transition-colors dark:text-slate-400 dark:hover:text-sage-400 dark:hover:bg-slate-700"
          aria-label="Next verse"
        >
          <Shuffle className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <blockquote className="text-xl font-serif italic text-slate-800 dark:text-slate-200 leading-relaxed mb-4">
          "{quote.verse}"
        </blockquote>
        <cite className="text-sm font-semibold text-sage-700 dark:text-sage-400 tracking-wide uppercase">
          {quote.reference}
        </cite>
        <span className="text-xs text-slate-400 mt-1">{quote.translation}</span>
      </div>

      <div className="px-4 py-3 border-t border-sage-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/30 flex items-center justify-between">
        <button
          onClick={() => toggleBookmark(quote.id)}
          className={`p-1.5 rounded-md transition-colors ${
            isBookmarked
              ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20'
              : 'text-slate-400 hover:text-sage-600 hover:bg-sage-50 dark:text-slate-500 dark:hover:text-sage-400 dark:hover:bg-slate-700'
          }`}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark verse'}
          title={isBookmarked ? 'Bookmarked' : 'Bookmark'}
        >
          {isBookmarked ? <Bookmark className="w-4 h-4 fill-amber-500" /> : <Bookmark className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-1 text-xs text-slate-400">
          <span>Verse {currentIndex + 1}</span>
          <ChevronRight className="w-3 h-3" />
          <span>of {BIBLE_QUOTES.length}</span>
        </div>
      </div>
    </section>
  );
}
