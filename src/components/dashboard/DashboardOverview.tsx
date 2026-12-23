import {
  CalendarDays,
  ChevronRight,
  Clock,
  FileText,
  History,
  Timer,
} from 'lucide-react';
import { Panel } from '@/components/layout/GridShell';
import { formatHMS, formatSessionDate } from '@/lib/time';
import { SUBJECT_COLORS, SUBJECT_LABELS } from '@/lib/subjects';
import { formatNoteTime, noteSnippet } from '@/lib/notes';
import type { Note, StudySession } from '@/types';

interface RecentSessionsPanelProps {
  sessions: StudySession[];
}

export function RecentSessionsPanel({ sessions }: RecentSessionsPanelProps) {
  const recent = [...sessions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <Panel lgSpan={7} className="flex flex-col">
      <div className="ds-card-header">
        <div className="ds-card-title-group">
          <span className="ds-card-dot-badge" aria-hidden="true" />
          <div>
            <h2 className="ds-card-title">Recent Sessions</h2>
            <p className="ds-card-subtitle">Your latest logged study sessions</p>
          </div>
        </div>
        <span className="ds-count-badge">{sessions.length} logged</span>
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
        <ul className="ds-sessions-list">
          {recent.map((session, index) => (
            <li
              key={`${session.date}-${index}`}
              className="ds-session-row text-center"
            >
              <div className="flex flex-col items-center gap-2">
                <span className="ds-session-dot" aria-hidden="true" />
                <span>{formatSessionDate(session.date)}</span>
              </div>
              <span className="ds-session-time">{formatHMS(session.totalSeconds)}</span>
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
      <div className="ds-card-header">
        <div className="ds-card-title-group">
          <span className="ds-card-dot-badge" aria-hidden="true" />
          <div>
            <h2 className="ds-card-title">Study Statistics</h2>
            <p className="ds-card-subtitle">Today at a glance</p>
          </div>
        </div>
      </div>

      <div className="ds-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="ds-stat-tile text-center">
              <div className="flex flex-col items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sage-600 shadow-sm dark:bg-slate-700 dark:text-sage-300">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="ds-stat-label">{stat.label}</span>
              </div>
              <p className="ds-stat-value">{stat.value}</p>
            </div>
          );
        })}
      </div>
    </Panel>
  );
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
      <div className="ds-card-header">
        <div className="ds-card-title-group">
          <span className="ds-card-dot-badge" aria-hidden="true" />
          <div>
            <h2 className="ds-card-title">Recent Notes</h2>
            <p className="ds-card-subtitle">Your notes grouped by date</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="ds-count-badge"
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
        <div className="ds-notes-panel">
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
                      className="group flex w-full flex-col items-center gap-3 rounded-xl border border-sage-100 bg-sage-50/60 px-3.5 py-3 text-center transition-colors hover:border-sage-200 hover:bg-sage-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-slate-600 dark:hover:bg-slate-800"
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
                            SUBJECT_COLORS[tag] ?? SUBJECT_COLORS.other
                          }`}
                        >
                          {SUBJECT_LABELS[tag] ?? tag}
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