import { useState, useCallback, useEffect, useRef } from 'react';
import { Plus, Download, Clock as ClockIcon, FileText } from 'lucide-react';
import type { Note, SubjectTag } from '@/types';
import { FormattingToolbar } from './NoteEditorParts';

const SUBJECT_TAGS: SubjectTag[] = ['accounting', 'history', 'reviewer', 'math', 'science', 'english', 'other'];
const SUBJECT_LABELS: Record<SubjectTag, string> = {
  accounting: 'Accounting',
  history: 'History',
  reviewer: 'Reviewer',
  math: 'Math',
  science: 'Science',
  english: 'English',
  other: 'Other',
};

const SUBJECT_COLORS: Record<SubjectTag, string> = {
  accounting: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  history: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  reviewer: 'bg-sage-100 text-sage-700 dark:bg-slate-700 dark:text-sage-300',
  math: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  science: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  english: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
  other: 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-gray-300',
};

function applyFormat(content: string, format: string): string {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return content;

  const text = content;
  const selected = selection.toString();
  if (!selected) return text;

  const start = text.lastIndexOf(selected, selection.anchorOffset);
  const end = start + selected.length;

  let replacement = selected;
  switch (format) {
    case 'bold':
      replacement = `**${selected}**`;
      break;
    case 'italic':
      replacement = `*${selected}*`;
      break;
    case 'underline':
      replacement = `<u>${selected}</u>`;
      break;
    case 'bullet':
      replacement = `• ${selected}`;
      break;
    case 'number':
      replacement = `1. ${selected}`;
      break;
    case 'code':
      replacement = `\`${selected}\``;
      break;
    case 'clear':
      replacement = selected.replace(/\*\*|\*|<u>|<\/u>|`/g, '');
      break;
  }

  return text.slice(0, start) + replacement + text.slice(end);
}

interface NotesEditorProps {
  notes: Note[];
  activeNoteId: string | null;
  onNoteChange: (id: string, updates: Partial<Note>) => void;
  onAddNote: (title?: string, tag?: SubjectTag) => void;
  onDeleteNote: (id: string) => void;
  saveStatus: 'idle' | 'saving' | 'saved';
}

export function NotesEditor({
  notes,
  activeNoteId,
  onNoteChange,
  onAddNote,
  saveStatus,
}: NotesEditorProps) {
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteTag, setNewNoteTag] = useState<SubjectTag>('reviewer');
  const [showNewNote, setShowNewNote] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const activeFormatsRef = useRef<Set<string>>(new Set());

  const activeNote = notes.find((n) => n.id === activeNoteId);

  const handleFormat = useCallback(
    (format: string) => {
      if (!activeNote) return;
      const newContent = applyFormat(activeNote.content, format);
      onNoteChange(activeNote.id, { content: newContent, updatedAt: new Date().toISOString() });
    },
    [activeNote, onNoteChange]
  );

  const handleInsertLine = useCallback(() => {
    if (!activeNote) return;
    onNoteChange(activeNote.id, { content: activeNote.content + '\n---\n', updatedAt: new Date().toISOString() });
  }, [activeNote, onNoteChange]);

  const handleCreateNote = useCallback(() => {
    const title = newNoteTitle.trim();
    if (!title) return;
    onAddNote(title, newNoteTag);
    setNewNoteTitle('');
    setShowNewNote(false);
  }, [newNoteTitle, newNoteTag, onAddNote]);

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!activeNote) return;
      onNoteChange(activeNote.id, { content: e.target.value, updatedAt: new Date().toISOString() });
    },
    [activeNote, onNoteChange]
  );

  useEffect(() => {
    if (activeNote && contentRef.current) {
      contentRef.current.value = activeNote.content;
    }
  }, [activeNote]);

  const exportNote = useCallback(() => {
    if (!activeNote) return;
    const blob = new Blob([activeNote.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNote.title}.md`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }, [activeNote]);

  const newNoteForm = showNewNote ? (
    <div className="mb-4 rounded-xl border border-sage-200 bg-sage-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          value={newNoteTitle}
          onChange={(e) => setNewNoteTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCreateNote();
            if (e.key === 'Escape') setShowNewNote(false);
          }}
          placeholder="Note title"
          className="input min-w-0 flex-1"
        />
        <select
          value={newNoteTag}
          onChange={(e) => setNewNoteTag(e.target.value as SubjectTag)}
          aria-label="Subject tag"
          className="input sm:w-36"
        >
          {SUBJECT_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {SUBJECT_LABELS[tag]}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCreateNote}
            disabled={!newNoteTitle.trim()}
            className="btn-sage flex-1 sm:flex-none"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => setShowNewNote(false)}
            className="btn-outline flex-1 sm:flex-none"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (!activeNote) {
    return (
      <section className="card flex h-full min-h-[420px] flex-col">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="icon-tile">
              <FileText className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Notes</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Write, format, and export your study notes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowNewNote(true)}
            className="btn-sage h-10 shrink-0"
          >
            <Plus className="mr-2 h-4 w-4" /> New Note
          </button>
        </div>

        {newNoteForm}

        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-sage-200 bg-sage-50/60 px-4 py-12 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm dark:bg-slate-700 dark:text-slate-400">
            <ClockIcon className="h-5 w-5" />
          </span>
          <h3 className="text-sm font-medium text-slate-900 dark:text-slate-200">No note selected</h3>
          <p className="mx-auto mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Create or select a note to start writing. Your notes auto-save and won't erase on exit.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="card flex h-full min-h-[420px] flex-col">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-base font-bold text-slate-900 dark:text-white">
            {activeNote.title}
          </h2>
          <span
            className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${SUBJECT_COLORS[activeNote.subjectTag]}`}
          >
            {SUBJECT_LABELS[activeNote.subjectTag]}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={exportNote}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-sage-50 hover:text-sage-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-sage-300"
            aria-label="Export note"
            title="Export note"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowNewNote(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-sage-50 hover:text-sage-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-sage-300"
            aria-label="New note"
            title="New note"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {newNoteForm}

      <FormattingToolbar
        onFormat={handleFormat}
        onInsertLine={handleInsertLine}
        activeFormats={activeFormatsRef.current}
      />

      <div className="relative flex-1">
        <textarea
          ref={contentRef}
          value={activeNote.content}
          onChange={handleContentChange}
          className="h-full min-h-[280px] w-full resize-none border-none bg-transparent p-4 font-sans leading-relaxed text-slate-900 focus:outline-none dark:text-slate-100"
          placeholder="Start writing your notes..."
          spellCheck={false}
        />
      </div>

      <div className="flex items-center justify-between gap-2 rounded-b-lg border-t border-sage-200 bg-sage-50 px-4 py-3 text-xs dark:border-slate-700 dark:bg-slate-800/50">
        <span
          className={`flex items-center gap-1 font-medium ${
            saveStatus === 'saving'
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-sage-600 dark:text-sage-400'
          }`}
        >
          {saveStatus === 'saving' ? (
            <>
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />{' '}
              Saving...
            </>
          ) : saveStatus === 'saved' ? (
            <>
              <ClockIcon className="h-3 w-3" /> Auto-Saved
            </>
          ) : (
            'Ready'
          )}
        </span>
        <span className="text-slate-400 dark:text-slate-500">Won't erase on exit</span>
      </div>
    </section>
  );
}
