import { useState, useCallback, useEffect, useRef } from 'react';
import { Plus, Download, Clock as ClockIcon, FileText, Check } from 'lucide-react';
import type { Note, SubjectTag } from '@/types';
import { SUBJECT_COLORS, SUBJECT_LABELS, SUBJECT_TAGS } from '@/lib/subjects';
import { formatNoteDateTime } from '@/lib/notes';
import { FormattingToolbar } from './NoteEditorParts';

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

function countWords(content: string): number {
  const trimmed = content.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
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
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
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
            className="btn-sage h-9 shrink-0 px-3 text-xs"
          >
            <Plus className="mr-1.5 h-4 w-4" /> New Note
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
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {['Auto-save', 'Formatting toolbar', 'Export as Markdown'].map((hint) => (
              <span
                key={hint}
                className="rounded-full border border-sage-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              >
                {hint}
              </span>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const wordCount = countWords(activeNote.content);
  const editedLabel = formatNoteDateTime(activeNote.updatedAt);

  return (
    <section className="card flex h-full min-h-[420px] flex-col">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="icon-tile">
            <FileText className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h2 className="truncate text-base font-bold text-slate-900 dark:text-white">
                {activeNote.title}
              </h2>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ring-black/5 dark:ring-white/10 ${
                  SUBJECT_COLORS[activeNote.subjectTag] ?? SUBJECT_COLORS.other
                }`}
              >
                {SUBJECT_LABELS[activeNote.subjectTag] ?? activeNote.subjectTag}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {wordCount} word{wordCount === 1 ? '' : 's'}
              {' · '}
              {editedLabel ? `Edited ${editedLabel}` : 'Saved locally'}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={exportNote}
            className="btn-outline h-9 w-9 px-0"
            aria-label="Export note"
            title="Export note"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowNewNote(true)}
            className="btn-outline h-9 w-9 px-0 text-sage-700 dark:text-sage-300"
            aria-label="New note"
            title="New note"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {newNoteForm}

      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-sage-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900/40">
        <FormattingToolbar
          onFormat={handleFormat}
          onInsertLine={handleInsertLine}
          activeFormats={activeFormatsRef.current}
        />

        <textarea
          ref={contentRef}
          value={activeNote.content}
          onChange={handleContentChange}
          className="min-h-[320px] w-full flex-1 resize-none bg-transparent px-4 py-4 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
          placeholder="Start writing your notes..."
          spellCheck={false}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sage-100 bg-sage-50/70 px-4 py-3 text-xs dark:border-slate-700 dark:bg-slate-800/50">
          <span
            className={`flex items-center gap-1.5 font-medium ${
              saveStatus === 'saving'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-sage-700 dark:text-sage-400'
            }`}
          >
            {saveStatus === 'saving' ? (
              <>
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />{' '}
                Saving...
              </>
            ) : saveStatus === 'saved' ? (
              <>
                <Check className="h-3.5 w-3.5" /> Auto-Saved
              </>
            ) : (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-sage-500" /> Ready
              </>
            )}
          </span>
          <span className="text-slate-400 dark:text-slate-500">Won't erase on exit · Saved locally</span>
        </div>
      </div>
    </section>
  );
}
