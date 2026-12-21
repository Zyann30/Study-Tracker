import type { BibleQuote } from '@/types';

export const BIBLE_QUOTES: BibleQuote[] = [
  {
    id: 'phil-4-13',
    verse: 'I can do all things through Christ who strengthens me.',
    reference: 'Philippians 4:13',
    translation: 'NIV',
    tags: ['strength', 'perseverance', 'confidence'],
  },
  {
    id: 'prov-16-3',
    verse: 'Commit to the Lord whatever you do, and he will establish your plans.',
    reference: 'Proverbs 16:3',
    translation: 'NIV',
    tags: ['planning', 'dedication', 'success'],
  },
  {
    id: 'col-3-23',
    verse: 'Whatever you do, work at it with all your heart, as working for the Lord.',
    reference: 'Colossians 3:23',
    translation: 'NIV',
    tags: ['diligence', 'excellence', 'purpose'],
  },
  {
    id: 'josh-1-9',
    verse: 'Have I not commanded you? Be strong and courageous. Do not be afraid.',
    reference: 'Joshua 1:9',
    translation: 'NIV',
    tags: ['courage', 'strength', 'faith'],
  },
  {
    id: 'jer-29-11',
    verse: 'For I know the plans I have for you, plans to prosper you and not to harm you.',
    reference: 'Jeremiah 29:11',
    translation: 'NIV',
    tags: ['hope', 'future', 'trust'],
  },
  {
    id: 'psalm-46-1',
    verse: 'God is our refuge and strength, an ever-present help in trouble.',
    reference: 'Psalm 46:1',
    translation: 'NIV',
    tags: ['comfort', 'strength', 'help'],
  },
  {
    id: 'matt-11-28',
    verse: 'Come to me, all you who are weary and burdened, and I will give you rest.',
    reference: 'Matthew 11:28',
    translation: 'NIV',
    tags: ['rest', 'peace', 'comfort'],
  },
  {
    id: 'isa-40-31',
    verse: 'But those who hope in the Lord will renew their strength.',
    reference: 'Isaiah 40:31',
    translation: 'NIV',
    tags: ['renewal', 'strength', 'hope'],
  },
  {
    id: 'phil-4-6',
    verse: 'Do not be anxious about anything, but in every situation, by prayer and petition, present your requests to God.',
    reference: 'Philippians 4:6-7',
    translation: 'NIV',
    tags: ['anxiety', 'prayer', 'peace'],
  },
  {
    id: 'psalm-119-105',
    verse: 'Your word is a lamp for my feet, a light on my path.',
    reference: 'Psalm 119:105',
    translation: 'NIV',
    tags: ['guidance', 'wisdom', 'direction'],
  },
];

export const TRANSLATIONS = ['NIV', 'ESV', 'Tagalog', 'Cebuano'] as const;

export type Translation = (typeof TRANSLATIONS)[number];
