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
} from 'lucide-react';
import type { SubjectTag } from '@/types';

const SUBJECT_LABELS: Record<SubjectTag, string> = {
  accounting: 'Accounting',
  history: 'History',
  reviewer: 'Reviewer',
  math: 'Math',
  science: 'Science',
  english: 'English',
  other: 'Other',
};

interface FormatButtonProps {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
}

function FormatButton({ icon: Icon, label, active, onClick }: FormatButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`p-1.5 rounded-md text-sm transition-colors ${
        active
          ? 'bg-sage-100 text-sage-700'
          : 'text-slate-500 hover:bg-sage-100 hover:text-slate-700'
      }`} aria-label={label}>
      <Icon className="w-4 h-4" />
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
    <div className="flex items-center gap-1 px-3 py-2 bg-sage-50 dark:bg-slate-800 border-b border-sage-200 dark:border-slate-700 rounded-t-lg">
      <FormatButton icon={Bold} label="Bold" active={activeFormats.has('bold')} onClick={() => onFormat('bold')} />
      <FormatButton icon={Italic} label="Italic" active={activeFormats.has('italic')} onClick={() => onFormat('italic')} />
      <FormatButton icon={Underline} label="Underline" active={activeFormats.has('underline')} onClick={() => onFormat('underline')} />
      <div className="h-4 w-px bg-sage-200 dark:bg-slate-700 mx-1" />
      <FormatButton icon={List} label="Bullet List" active={activeFormats.has('bullet')} onClick={() => onFormat('bullet')} />
      <FormatButton icon={ListOrdered} label="Numbered List" active={activeFormats.has('number')} onClick={() => onFormat('number')} />
      <FormatButton icon={Code} label="Code Block" active={activeFormats.has('code')} onClick={() => onFormat('code')} />
      <div className="h-4 w-px bg-sage-200 dark:bg-slate-700 mx-1" />
      <button
        onClick={onInsertLine}
        className="p-1.5 rounded-md text-slate-500 hover:bg-sage-100 hover:text-slate-700 transition-colors"
        aria-label="Insert horizontal line"
      >
        <Minus className="w-4 h-4" />
      </button>
      <button
        onClick={handleClear}
        className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        aria-label="Clear formatting"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

interface NoteTabProps {
  note: { id: string; title: string; subjectTag: SubjectTag };
  active: boolean;
  onSelect: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onRename: (title: string) => void;
}

export function NoteTab({
  note,
  active,
  onSelect,
  onDelete,
  onRename,
}: NoteTabProps) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(note.title);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="relative group">
      {confirmDelete ? (
        <div className="absolute z-20 top-4 right-4 bg-white p-3 rounded-lg shadow-lg border border-sage-200 dark:bg-slate-800 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">Delete this note?</p>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-1.5 rounded-md text-sm text-slate-600 hover:bg-sage-50"
            >
              Cancel
            </button>
            <button
              onClick={onDelete}
              className="px-3 py-1.5 rounded-md text-sm text-white bg-red-600 hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      ) : null}

      <button
        onClick={onSelect}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all min-w-[120px] ${
          active
            ? 'bg-white border border-sage-300 shadow-sm text-sage-700 dark:bg-slate-800 dark:border-slate-600 dark:text-sage-400'
            : 'bg-sage-50 text-slate-500 hover:bg-sage-200 hover:text-slate-700 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
      >
        {editing ? (
          <input
            autoFocus
            defaultValue={editTitle}
            className="flex-1 text-sm font-medium text-slate-900 dark:text-white bg-transparent border-none focus:ring-0"
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={() => {
              setEditing(false);
              if (editTitle.trim()) onRename(editTitle.trim());
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                (e.target as HTMLInputElement).blur();
              } else if (e.key === 'Escape') {
                setEditTitle(note.title);
                setEditing(false);
              }
            }}
          />
        ) : (
          <>
            <span className="truncate font-medium text-slate-800 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-white">{note.title}</span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-sage-100 text-sage-600 dark:bg-slate-700 dark:text-sage-300">
              {SUBJECT_LABELS[note.subjectTag]}
            </span>
          </>
        )}
      </button>

      <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); setEditing(true); }}
          className="p-1 text-slate-400 hover:text-sage-600 dark:hover:text-sage-400 transition-colors"
          aria-label="Rename note"
          title="Rename"
        >
          <span className="sr-only">Rename</span>
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); setConfirmDelete(true); }}
          className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          aria-label="Delete note"
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
