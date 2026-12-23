import { useState, useCallback } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Code,
  Minus,
  Trash2,
  Pencil,
} from 'lucide-react';
import type { Note } from '@/types';
import { SUBJECT_COLORS, SUBJECT_LABELS } from '@/lib/subjects';
import { formatNoteTime, noteSnippet } from '@/lib/notes';

interface FormatButtonProps {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
}

function FormatButton({ icon: Icon, label, active, onClick }: FormatButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg p-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 ${
        active
          ? 'bg-white text-sage-700 shadow-sm dark:bg-slate-700 dark:text-sage-300'
          : 'text-slate-500 hover:bg-white hover:text-sage-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-sage-300'
      }`}
      aria-label={label}
      title={label}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

interface FormattingToolbarProps {
  onFormat: (format: 'bold' | 'italic' | 'underline' | 'bullet' | 'number' | 'code' | 'clear') => void;
  onInsertLine: () => void;
  activeFormats: Set<string>;
}

export function FormattingToolbar({
  onFormat,
  onInsertLine,
  activeFormats,
}: FormattingToolbarProps) {
  const handleClear = useCallback(() => onFormat('clear'), [onFormat]);

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-sage-100 bg-sage-50/70 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/60">
      <FormatButton icon={Bold} label="Bold" active={activeFormats.has('bold')} onClick={() => onFormat('bold')} />
      <FormatButton icon={Italic} label="Italic" active={activeFormats.has('italic')} onClick={() => onFormat('italic')} />
      <FormatButton icon={Underline} label="Underline" active={activeFormats.has('underline')} onClick={() => onFormat('underline')} />
      <div className="mx-1 h-4 w-px bg-sage-200 dark:bg-slate-700" />
      <FormatButton icon={List} label="Bullet List" active={activeFormats.has('bullet')} onClick={() => onFormat('bullet')} />
      <FormatButton icon={ListOrdered} label="Numbered List" active={activeFormats.has('number')} onClick={() => onFormat('number')} />
      <FormatButton icon={Code} label="Code Block" active={activeFormats.has('code')} onClick={() => onFormat('code')} />
      <div className="mx-1 h-4 w-px bg-sage-200 dark:bg-slate-700" />
      <button
        type="button"
        onClick={onInsertLine}
        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white hover:text-sage-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-sage-300"
        aria-label="Insert horizontal line"
        title="Insert horizontal line"
      >
        <Minus className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={handleClear}
        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 dark:text-slate-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
        aria-label="Clear formatting"
        title="Clear formatting"
      >
        <Trash2 className="h-4 w-4" />
      </button>
      <span className="ml-auto hidden text-[11px] font-medium text-slate-400 sm:block dark:text-slate-500">
        Markdown-style
      </span>
    </div>
  );
}

interface NoteTabProps {
  note: Note;
  active: boolean;
  onSelect: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onRename: (title: string) => void;
}

export function NoteTab({ note, active, onSelect, onDelete, onRename }: NoteTabProps) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(note.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const snippet = noteSnippet(note.content, 70);
  const time = formatNoteTime(note.updatedAt);

  const commitRename = () => {
    const trimmed = editTitle.trim();
    setEditing(false);
    if (trimmed && trimmed !== note.title) onRename(trimmed);
  };

  return (
    <div className="relative">
      {confirmDelete ? (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-xl border border-sage-200 bg-white p-3 shadow-card dark:border-slate-700 dark:bg-slate-800">
          <p className="mb-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            Delete this note?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-sage-50 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={(e) => {
                setConfirmDelete(false);
                onDelete(e);
              }}
              className="flex-1 rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      ) : null}

      <div
        className={`flex items-start gap-2 rounded-xl border px-3.5 py-3 transition-colors ${
          active
            ? 'border-sage-400 bg-white shadow-sm dark:border-sage-500/60 dark:bg-slate-800'
            : 'border-sage-100 bg-sage-50/60 hover:border-sage-200 hover:bg-sage-100/60 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-600 dark:hover:bg-slate-800'
        }`}
      >
        {editing ? (
          <input
            autoFocus
            value={editTitle}
            aria-label="Rename note title"
            className="min-w-0 flex-1 rounded-lg border border-sage-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/30 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitRename();
              } else if (e.key === 'Escape') {
                setEditTitle(note.title);
                setEditing(false);
              }
            }}
          />
        ) : (
          <button
            type="button"
            onClick={onSelect}
            className="flex min-w-0 flex-1 flex-col gap-1 text-left"
            title={note.title}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className={`truncate text-sm font-medium ${
                  active ? 'text-sage-800 dark:text-sage-200' : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {note.title || 'Untitled note'}
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  SUBJECT_COLORS[note.subjectTag] ?? SUBJECT_COLORS.other
                }`}
              >
                {SUBJECT_LABELS[note.subjectTag] ?? note.subjectTag}
              </span>
            </span>
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className={`truncate ${snippet ? '' : 'italic text-slate-400 dark:text-slate-500'}`}>
                {snippet || 'Empty note'}
              </span>
              {time && (
                <>
                  <span aria-hidden="true" className="shrink-0 text-slate-300 dark:text-slate-600">
                    ·
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-400 dark:text-slate-500">{time}</span>
                </>
              )}
            </span>
          </button>
        )}

        {!editing && (
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEditTitle(note.title);
                setEditing(true);
              }}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-sage-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-sage-300"
              aria-label="Rename note"
              title="Rename"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmDelete(true);
              }}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 dark:text-slate-500 dark:hover:bg-red-900/20 dark:hover:text-red-400"
              aria-label="Delete note"
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
