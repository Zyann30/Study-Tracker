import {
  BarChart3,
  CalendarDays,
  Clock,
  FileText,
  History,
  Timer,
} from 'lucide-react';
import { Panel } from '@/components/layout/GridShell';
import { formatHMS } from '@/lib/time';
import type { StudySession } from '@/types';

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
