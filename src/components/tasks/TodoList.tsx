import { useState, useCallback } from 'react';
import { Trash2, Edit2, Check } from 'lucide-react';
import type { TaskItem, SubjectTag } from '@/types';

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

function getSubjectLabel(tag: SubjectTag | null): string {
  return tag ? SUBJECT_LABELS[tag] : 'General';
}

function getSubjectColor(tag: SubjectTag | null): string {
  return tag ? SUBJECT_COLORS[tag] : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400';
}

interface TodoListProps {
  tasks: TaskItem[];
  onToggle: (id: string) => void;
  onAdd: (text: string, type: 'todo' | 'checklist', tag: SubjectTag | null) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onClearCompleted: () => void;
  type: 'todo' | 'checklist';
  title: string;
  emptyMessage: string;
  icon: React.ElementType;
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
  const progress = filteredTasks.length === 0 ? 0 : Math.round((completedCount / filteredTasks.length) * 100);

  const handleAdd = useCallback(() => {
    if (!newTask.trim()) return;
    onAdd(newTask.trim(), type, null);
    setNewTask('');
  }, [newTask, onAdd, type]);

  const handleToggle = useCallback(
    (id: string) => onToggle(id),
    [onToggle]
  );

  const handleDelete = useCallback(
    (id: string) => onDelete(id),
    [onDelete]
  );

  const startEdit = useCallback((id: string, text: string) => {
    setEditingId(id);
    setEditText(text);
  }, []);

  const saveEdit = useCallback(() => {
    if (editingId && editText.trim()) {
      onEdit(editingId, editText.trim());
    }
    setEditingId(null);
  }, [editingId, editText, onEdit]);

  const handleClear = useCallback(() => onClearCompleted(), [onClearCompleted]);

  return (
    <section className="card flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-sage-600" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
        </div>
        <span className="text-xs font-bold px-2 py-1 rounded bg-sage-100 text-sage-700 dark:bg-slate-700 dark:text-sage-300">
          {progress}% Complete
        </span>
      </div>

      <div className="w-full bg-sage-50 dark:bg-slate-800/50 rounded-lg border border-sage-200 dark:border-slate-700">
        <div className="flex px-3 py-2 border-b border-sage-200 dark:border-slate-700">
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder={`+ Add new ${type === 'todo' ? 'task' : 'checklist item'} (Enter)`}
            className="flex-1 bg-transparent border-none text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-0"
          />
          <button
            onClick={handleAdd}
            disabled={!newTask.trim()}
            className="px-3 py-1.5 text-xs font-medium text-sage-700 bg-white border border-sage-200 rounded hover:bg-sage-100 disabled:opacity-50 dark:bg-slate-700 dark:text-white dark:border-slate-600 transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-sage-100 dark:bg-slate-700 flex items-center justify-center text-sage-500 dark:text-sage-400 mb-3">
              <Icon className="w-6 h-6" />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{emptyMessage}</p>
          </div>
        ) : (
          <ul className="divide-y divide-sage-100 dark:divide-slate-700/50">
            {filteredTasks.map((task) => (
              <li key={task.id} className="flex items-center gap-3 px-4 py-3 group">
                <button
                  onClick={() => handleToggle(task.id)}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${
                    task.completed
                      ? 'bg-sage-600 border-sage-600'
                      : 'border-sage-200 bg-white hover:border-sage-400 dark:border-slate-600 dark:bg-slate-800'
                  } flex-shrink-0`}
                >
                  {task.completed && <Check className="w-3 h-3 text-white" />}
                </button>

                {editingId === task.id ? (
                  <input
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={saveEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit();
                      if (e.key === 'Escape') {
                        setEditText(task.text);
                        setEditingId(null);
                      }
                    }}
                    autoFocus
                    className="flex-1 text-sm text-slate-900 dark:text-white bg-transparent border-none focus:ring-0"
                  />
                ) : (
                  <span
                    onDoubleClick={() => startEdit(task.id, task.text)}
                    className={`flex-1 text-sm truncate cursor-pointer select-text ${
                      task.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {task.text}
                  </span>
                )}

                {task.tag && (
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${getSubjectColor(task.tag)}`}>
                    {getSubjectLabel(task.tag)}
                  </span>
                )}

                <button
                  onClick={(e) => { e.stopPropagation(); startEdit(task.id, task.text); }}
                  className="p-1 text-slate-400 hover:text-sage-600 group-hover:opacity-100 opacity-0 transition-all"
                  aria-label="Edit"
                  title="Edit"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(task.id); }}
                  className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {filteredTasks.length > 0 && completedCount > 0 && (
        <button
          onClick={handleClear}
          className="w-full px-4 py-2 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-900/10 dark:text-red-400 border-t border-sage-200 dark:border-slate-700 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
        >
          Clear Completed ({completedCount})
        </button>
      )}
    </section>
  );
}
