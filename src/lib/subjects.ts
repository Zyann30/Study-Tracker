import type { SubjectTag } from '@/types';

export const SUBJECT_TAGS: SubjectTag[] = ['accounting', 'history', 'reviewer', 'math', 'science', 'english', 'other'];

export const SUBJECT_LABELS: Record<SubjectTag, string> = {
  accounting: 'Accounting',
  history: 'History',
  reviewer: 'Reviewer',
  math: 'Math',
  science: 'Science',
  english: 'English',
  other: 'Other',
};

export const SUBJECT_COLORS: Record<SubjectTag, string> = {
  accounting: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  history: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  reviewer: 'bg-sage-100 text-sage-700 dark:bg-sage-600/20 dark:text-sage-300',
  math: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  science: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  english: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
  other: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};
