import { useEffect } from 'react';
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
    <section className="ds-card flex h-full min-h-[280px] flex-col p-4 sm:p-5">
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
    </section>
  );
}