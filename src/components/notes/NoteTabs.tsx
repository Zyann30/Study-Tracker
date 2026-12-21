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
  if (notes.length === 0) return null;

  return (
    <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar custom-scrollbar">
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
