import { FileText } from 'lucide-react';
import type { Note } from '@/types';
import { NoteTab } from './NoteEditorParts';

interface NoteTabsProps {
  notes: Note[];
  activeNoteId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onRename: (id: string, title: string) => void;
}

export function NoteTabs({
  notes,
  activeNoteId,
  onSelect,
  onDelete,
  onRename,
}: NoteTabsProps) {
  if (notes.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-sage-200 bg-sage-50/60 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-800/40">
        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm dark:bg-slate-700 dark:text-slate-400">
          <FileText className="h-5 w-5" />
        </span>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No notes yet</p>
        <p className="mt-1 max-w-[220px] text-xs text-slate-500 dark:text-slate-400">
          Tap New to create your first note. It will show up here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {notes.map((note) => (
        <NoteTab
          key={note.id}
          note={note}
          active={note.id === activeNoteId}
          onSelect={() => onSelect(note.id)}
          onDelete={(e) => onDelete(note.id, e)}
          onRename={(title) => onRename(note.id, title)}
        />
      ))}
    </div>
  );
}
