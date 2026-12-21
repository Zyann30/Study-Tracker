import {
  BarChart3,
  CalendarDays,
  ChevronRight,
  Clock,
  FileText,
  History,
  Timer,
} from 'lucide-react';
import { Panel } from '@/components/layout/GridShell';
import { formatHMS } from '@/lib/time';
import type { Note, StudySession, SubjectTag } from '@/types';

function formatSessionDate(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

interface RecentSessionsPanelProps {
  sessions: StudySession[];
}

export function RecentSessionsPanel({ sessions }: RecentSessionsPanelProps) {
  const recent = [...sessions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <Panel lgSpan={7} className="flex flex-col">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="icon-tile">
            <History className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Sessions</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your latest logged study sessions
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-semibold text-sage-700 dark:bg-sage-600/20 dark:text-sage-300">
          {sessions.length} logged
        </span>
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-sage-200 bg-sage-50/60 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm dark:bg-slate-700 dark:text-slate-400">
            <History className="h-5 w-5" />
          </span>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No sessions logged yet</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Use Reset Day on the Study Timer to archive today's progress here.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {recent.map((session, index) => (
            <li
              key={`${session.date}-${index}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-sage-100 bg-sage-50/60 px-3.5 py-3 dark:border-slate-700 dark:bg-slate-800/50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-sage-600 shadow-sm dark:bg-slate-700 dark:text-sage-300">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                    {formatSessionDate(session.date)}
                  </p>
                  {session.pomodoroCount > 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {session.pomodoroCount} pomodoro{session.pomodoroCount === 1 ? '' : 's'} completed
                    </p>
                  )}
                </div>
              </div>
              <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-sage-700 dark:text-sage-300">
                {formatHMS(session.totalSeconds)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

interface StudyStatsPanelProps {
  todaySeconds: number;
  pomodoroRounds: number;
  sessionsCount: number;
  notesCount: number;
}

export function StudyStatsPanel({
  todaySeconds,
  pomodoroRounds,
  sessionsCount,
  notesCount,
}: StudyStatsPanelProps) {
  const stats = [
    { label: "Today's focus", value: formatHMS(todaySeconds), icon: Clock },
    { label: 'Pomodoro rounds', value: String(pomodoroRounds), icon: Timer },
    { label: 'Sessions logged', value: String(sessionsCount), icon: History },
    { label: 'Notes saved', value: String(notesCount), icon: FileText },
  ];

  return (
    <Panel lgSpan={5} className="flex flex-col">
      <div className="mb-5 flex items-center gap-3">
        <span className="icon-tile">
          <BarChart3 className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Study Statistics</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Today at a glance</p>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-2 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-sage-100 bg-sage-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-800/50"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sage-600 shadow-sm dark:bg-slate-700 dark:text-sage-300">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-medium leading-tight text-slate-500 dark:text-slate-400">
                  {stat.label}
                </span>
              </div>
              <p className="font-mono text-lg font-bold tabular-nums text-slate-900 sm:text-xl dark:text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

const NOTE_TAG_LABELS: Record<SubjectTag, string> = {
  accounting: 'Accounting',
  history: 'History',
  reviewer: 'Reviewer',
  math: 'Math',
  science: 'Science',
  english: 'English',
  other: 'Other',
};

const NOTE_TAG_COLORS: Record<SubjectTag, string> = {
  accounting: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  history: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  reviewer: 'bg-sage-100 text-sage-700 dark:bg-sage-600/20 dark:text-sage-300',
  math: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  science: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  english: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
  other: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};

function noteSnippet(content: string): string {
  return content
    .replace(/<[^>]*>/g, ' ')
    .replace(/\*\*|\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 110);
}

function formatNoteTime(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

interface NoteGroup {
  key: string;
  label: string;
  notes: Note[];
}

function groupNotesByDate(notes: Note[], limit = 5): NoteGroup[] {
  const sorted = [...notes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, limit);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const groups: NoteGroup[] = [];

  for (const note of sorted) {
    const parsed = new Date(note.updatedAt);
    const valid = !Number.isNaN(parsed.getTime());
    const key = valid
      ? `${parsed.getFullYear()}-${parsed.getMonth()}-${parsed.getDate()}`
      : 'unknown';
    let group = groups.find((g) => g.key === key);
    if (!group) {
      let label = 'Unknown date';
      if (valid) {
        const day = new Date(parsed);
        day.setHours(0, 0, 0, 0);
        const diffDays = Math.round((today.getTime() - day.getTime()) / 86_400_000);
        if (diffDays === 0) label = 'Today';
        else if (diffDays === 1) label = 'Yesterday';
        else
          label = day.toLocaleDateString(
            undefined,
            day.getFullYear() === today.getFullYear()
              ? { weekday: 'short', month: 'short', day: 'numeric' }
              : { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
          );
      }
      group = { key, label, notes: [] };
      groups.push(group);
    }
    group.notes.push(note);
  }

  return groups;
}

interface RecentNotesPanelProps {
  notes: Note[];
  onOpenNote: (id: string) => void;
  onViewAll: () => void;
}

export function RecentNotesPanel({ notes, onOpenNote, onViewAll }: RecentNotesPanelProps) {
  const groups = groupNotesByDate(notes);

  return (
    <Panel lgSpan={7} className="flex flex-col">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="icon-tile">
            <FileText className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Notes</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your notes grouped by date
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="shrink-0 rounded-full border border-sage-200 px-3 py-1 text-[11px] font-semibold text-sage-700 transition-colors hover:bg-sage-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:border-slate-700 dark:text-sage-300 dark:hover:bg-slate-800"
        >
          View all
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-sage-200 bg-sage-50/60 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm dark:bg-slate-700 dark:text-slate-400">
            <FileText className="h-5 w-5" />
          </span>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No notes yet
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Create your first note in the Notes Library and it will show up here by date.
          </p>
          <button
            type="button"
            onClick={onViewAll}
            className="btn-sage mt-4 h-9 px-4 text-xs"
          >
            Open Notes Library
          </button>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4">
          {groups.map((group) => (
            <div key={group.key} className="space-y-2">
              <div className="flex items-center gap-2 px-0.5">
                <CalendarDays className="h-3.5 w-3.5 text-sage-500 dark:text-sage-400" />
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {group.label}
                </h3>
                <span className="h-px flex-1 bg-sage-100 dark:bg-slate-700" />
              </div>
              <div className="flex flex-col gap-2">
                {group.notes.map((note) => {
                  const snippet = noteSnippet(note.content);
                  const time = formatNoteTime(note.updatedAt);
                  const tag = note.subjectTag;
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => onOpenNote(note.id)}
                      className="group flex w-full items-center gap-3 rounded-xl border border-sage-100 bg-sage-50/60 px-3.5 py-3 text-left transition-colors hover:border-sage-200 hover:bg-sage-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-600 dark:hover:bg-slate-800"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-sage-600 shadow-sm dark:bg-slate-700 dark:text-sage-300">
                        <FileText className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                          {note.title || 'Untitled note'}
                        </span>
                        {snippet ? (
                          <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                            {snippet}
                          </span>
                        ) : (
                          <span className="mt-0.5 block text-xs italic text-slate-400 dark:text-slate-500">
                            Empty note
                          </span>
                        )}
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                            NOTE_TAG_COLORS[tag] ?? NOTE_TAG_COLORS.other
                          }`}
                        >
                          {NOTE_TAG_LABELS[tag] ?? tag}
                        </span>
                        {time && (
                          <span className="text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                            {time}
                          </span>
                        )}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-sage-500 dark:text-slate-600" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
