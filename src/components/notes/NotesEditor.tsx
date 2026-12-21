import { useState, useCallback, useEffect, useRef } from 'react';
import { Plus, Download, Clock as ClockIcon } from 'lucide-react';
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
  setActiveNoteId: (id: string | null) => void;
  onNoteChange: (id: string, updates: Partial<Note>) => void;
  onAddNote: () => void;
  onDeleteNote: (id: string) => void;
  saveStatus: 'idle' | 'saving' | 'saved';
}

export function NotesEditor({
  notes,
  activeNoteId,
  setActiveNoteId,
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
    if (!newNoteTitle.trim()) return;
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: newNoteTitle.trim(),
      content: '',
      subjectTag: newNoteTag,
      updatedAt: new Date().toISOString(),
    };
    onAddNote();
    setActiveNoteId(newNote.id);
    setNewNoteTitle('');
    setShowNewNote(false);
  }, [newNoteTitle, newNoteTag, onAddNote, setActiveNoteId]);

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

  if (!activeNote) {
    return (
      <section className="card flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Notes</h2>
          <button
            onClick={() => setShowNewNote(true)}
            className="btn-outline px-3"
          >
            <Plus className="w-4 h-4 mr-2" /> New Note
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <ClockIcon className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-200 mb-1">No note selected</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
              Create or select a note to start writing. Your notes auto-save and won't erase on exit.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="card flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{activeNote.title}</h2>
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium ${SUBJECT_COLORS[activeNote.subjectTag]}`}
          >
            {SUBJECT_LABELS[activeNote.subjectTag]}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportNote}
            className="p-2 rounded-md text-slate-500 hover:text-sage-600 hover:bg-sage-50 transition-colors dark:text-slate-400 dark:hover:text-sage-400 dark:hover:bg-slate-700"
            aria-label="Export note"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowNewNote(true)}
            className="p-2 rounded-md text-slate-500 hover:text-slate-700 hover:bg-sage-50 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700"
            aria-label="New note"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showNewNote && (
        <div className="p-4 border-b border-sage-200 dark:border-slate-700 bg-sage-50 dark:bg-slate-800/50">
          <div className="flex gap-2">
            <input
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              placeholder="Note title"
              className="flex-1 input"
            />
            <select
              value={newNoteTag}
              onChange={(e) => setNewNoteTag(e.target.value as SubjectTag)}
              className="input w-auto max-w-[140px]"
            >
              {SUBJECT_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {SUBJECT_LABELS[tag]}
                </option>
              ))}
            </select>
            <button
              onClick={handleCreateNote}
              disabled={!newNoteTitle.trim()}
              className="btn-sage px-3"
            >
              Create
            </button>
            <button
              onClick={() => setShowNewNote(false)}
              className="px-3 py-2 rounded-md text-slate-500 hover:bg-sage-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <FormattingToolbar
        onFormat={handleFormat}
        onInsertLine={handleInsertLine}
        activeFormats={activeFormatsRef.current}
      />

      <div className="flex-1 relative">
        <textarea
          ref={contentRef}
          value={activeNote.content}
          onChange={handleContentChange}
          className="w-full h-full p-4 text-slate-900 dark:text-slate-100 bg-transparent border-none resize-none focus:outline-none font-sans leading-relaxed"
          placeholder="Start writing your notes..."
          spellCheck={false}
        />
      </div>

      <div className="px-4 py-3 border-t border-sage-200 dark:border-slate-700 bg-sage-50 dark:bg-slate-800/50 flex items-center justify-between text-xs">
        <span
          className={`font-medium flex items-center gap-1 ${
            saveStatus === 'saving' ? 'text-amber-600 dark:text-amber-400 animate-pulse' : 'text-sage-600 dark:text-sage-400'
          }`}
        >
          {saveStatus === 'saving' ? (
            <>
              <span className="w-3 h-3 rounded-full border-2 border-current border-transparent border-current-amber-600 animate-spin" /> Saving...
            </>
          ) : saveStatus === 'saved' ? (
            <>
              <ClockIcon className="w-3 h-3" /> Auto-Saved
            </>
          ) : (
            'Ready'
          )}
        </span>
        <span className="text-slate-400">
          Won't erase on exit
        </span>
      </div>
    </section>
  );
}
