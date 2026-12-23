import { useState, useCallback } from 'react';
import type { ElementType } from 'react';
import { Plus, Trash2, Pencil, Check } from 'lucide-react';
import type { SubjectTag, TaskItem, TaskType } from '@/types';
import { SUBJECT_COLORS, SUBJECT_LABELS } from '@/lib/subjects';

interface TodoListProps {
  tasks: TaskItem[];
  onToggle: (id: string) => void;
  onAdd: (text: string, type: TaskType, tag: SubjectTag | null) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onClearCompleted: () => void;
  type: TaskType;
  title: string;
  emptyMessage: string;
  icon: ElementType;
}

export function TodoList({
  tasks,
  onToggle,
  onAdd,
  onDelete,
  onEdit,
  onClearCompleted,
  type,
  title,
  emptyMessage,
  icon: Icon,
}: TodoListProps) {
  const [newTask, setNewTask] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const filteredTasks = tasks.filter((t) => t.type === type);
  const completedCount = filteredTasks.filter((t) => t.completed).length;
  const progress =
    filteredTasks.length === 0 ? 0 : Math.round((completedCount / filteredTasks.length) * 100);
  const itemLabel = type === 'todo' ? 'task' : 'checklist item';

  const handleAdd = useCallback(() => {
    const text = newTask.trim();
    if (!text) return;
    onAdd(text, type, null);
    setNewTask('');
  }, [newTask, onAdd, type]);

  const handleToggle = useCallback((id: string) => onToggle(id), [onToggle]);

  const handleDelete = useCallback((id: string) => onDelete(id), [onDelete]);

  const startEdit = useCallback((id: string, text: string) => {
    setEditingId(id);
    setEditText(text);
  }, []);

  const saveEdit = useCallback(() => {
    if (editingId) {
      const text = editText.trim();
      if (text) onEdit(editingId, text);
    }
    setEditingId(null);
  }, [editingId, editText, onEdit]);

  const handleClear = useCallback(() => onClearCompleted(), [onClearCompleted]);

  return (
    <section className="card flex h-full flex-col">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="icon-tile">
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filteredTasks.length === 0
                ? `No ${itemLabel}s yet`
                : `${completedCount} of ${filteredTasks.length} completed`}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-sage-700 dark:bg-sage-600/20 dark:text-sage-300">
          {progress}% done
        </span>
      </div>

      <div
        className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-sage-100 dark:bg-slate-700/70"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-sage-500 transition-[width] duration-300 dark:bg-sage-400"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mb-4 flex items-center gap-2 rounded-xl border border-sage-200 bg-sage-50/70 p-2 transition-colors focus-within:border-sage-400 focus-within:ring-2 focus-within:ring-sage-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:focus-within:border-sage-500">
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAdd();
          }}
          placeholder={`Add new ${itemLabel} (Enter)`}
          aria-label={`New ${itemLabel}`}
          className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!newTask.trim()}
          aria-label={`Add ${itemLabel}`}
          className="btn-sage h-8 shrink-0 px-3 text-xs"
        >
          <Plus className="h-3.5 w-3.5 sm:mr-1" />
          Add
        </button>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-sage-200 bg-sage-50/60 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm dark:bg-slate-700 dark:text-slate-400">
            <Icon className="h-5 w-5" />
          </span>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{emptyMessage}</p>
          <p className="mt-1 max-w-[230px] text-xs text-slate-500 dark:text-slate-400">
            Add one above and it will show up here automatically.
          </p>
        </div>
      ) : (
        <ul className="flex flex-1 flex-col gap-2.5">
          {filteredTasks.map((task) => (
            <li
              key={task.id}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors ${
                task.completed
                  ? 'border-sage-100 bg-sage-50/40 dark:border-slate-700/70 dark:bg-slate-800/30'
                  : 'border-sage-100 bg-sage-50/60 hover:border-sage-200 hover:bg-sage-100/60 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-600 dark:hover:bg-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => handleToggle(task.id)}
                aria-pressed={task.completed}
                aria-label={task.completed ? `Mark ${task.text} as not done` : `Mark ${task.text} as done`}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-1 ${
                  task.completed
                    ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-500 dark:bg-sage-500'
                    : 'border-sage-300 bg-white hover:border-sage-500 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-sage-400'
                }`}
              >
                {task.completed && <Check className="h-3 w-3" strokeWidth={3} />}
              </button>

              {editingId === task.id ? (
                <input
                  autoFocus
                  value={editText}
                  aria-label="Edit task text"
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={saveEdit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      saveEdit();
                    } else if (e.key === 'Escape') {
                      setEditText(task.text);
                      setEditingId(null);
                    }
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-sage-300 bg-white px-2.5 py-1 text-sm text-slate-900 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/30 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                />
              ) : (
                <span
                  onDoubleClick={() => startEdit(task.id, task.text)}
                  title="Double-click to edit"
                  className={`min-w-0 flex-1 cursor-text select-text truncate text-sm ${
                    task.completed
                      ? 'text-slate-400 line-through dark:text-slate-500'
                      : 'text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {task.text}
                </span>
              )}

              {task.tag && (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    SUBJECT_COLORS[task.tag] ?? SUBJECT_COLORS.other
                  }`}
                >
                  {SUBJECT_LABELS[task.tag] ?? task.tag}
                </span>
              )}

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startEdit(task.id, task.text);
                  }}
                  aria-label="Edit task"
                  title="Edit"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-sage-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-sage-300"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(task.id);
                  }}
                  aria-label="Delete task"
                  title="Delete"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 dark:text-slate-500 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {completedCount > 0 && (
        <button
          type="button"
          onClick={handleClear}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-100 bg-red-50/70 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 dark:border-red-900/40 dark:bg-red-900/10 dark:text-red-400 dark:hover:bg-red-900/20"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear Completed ({completedCount})
        </button>
      )}
    </section>
  );
}
