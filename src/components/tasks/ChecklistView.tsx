import { ClipboardList, ListChecks, ListTodo } from 'lucide-react';
import { Panel } from '@/components/layout/GridShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { TodoList } from './TodoList';
import type { SubjectTag, TaskItem, TaskType } from '@/types';

interface ChecklistViewProps {
  tasks: TaskItem[];
  onToggle: (id: string) => void;
  onAdd: (text: string, type: TaskType, tag: SubjectTag | null) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onClearCompleted: (type: TaskType) => void;
}

export function ChecklistView({
  tasks,
  onToggle,
  onAdd,
  onDelete,
  onEdit,
  onClearCompleted,
}: ChecklistViewProps) {
  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <>
      <PageHeader
        eyebrow="Daily plan"
        eyebrowIcon={ListChecks}
        title="Checklist"
        description="Plan your study tasks and tick off checklist items as you go. Progress is saved automatically."
        actions={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-sage-50/70 px-3 py-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
              <ListChecks className="h-3.5 w-3.5 text-sage-600 dark:text-sage-400" />
              {completed} of {total} done
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-sage-50/70 px-3 py-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
              <span className="font-mono font-bold tabular-nums text-sage-700 dark:text-sage-300">
                {progress}%
              </span>
              complete
            </span>
          </>
        }
      />

      <Panel bare lgSpan={6}>
        <TodoList
          tasks={tasks}
          type="todo"
          title="To-Do List"
          emptyMessage="No tasks yet"
          icon={ListTodo}
          onToggle={onToggle}
          onAdd={onAdd}
          onDelete={onDelete}
          onEdit={onEdit}
          onClearCompleted={() => onClearCompleted('todo')}
        />
      </Panel>

      <Panel bare lgSpan={6}>
        <TodoList
          tasks={tasks}
          type="checklist"
          title="Study Checklist"
          emptyMessage="No checklist items yet"
          icon={ClipboardList}
          onToggle={onToggle}
          onAdd={onAdd}
          onDelete={onDelete}
          onEdit={onEdit}
          onClearCompleted={() => onClearCompleted('checklist')}
        />
      </Panel>
    </>
  );
}
