import {
  BarChart3,
  CalendarDays,
  CalendarRange,
  Clock,
  Flame,
  History,
  TrendingUp,
} from 'lucide-react';
import type { ElementType } from 'react';
import { Panel } from '@/components/layout/GridShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatHMS, formatSessionDate } from '@/lib/time';
import type { StudySession } from '@/types';

interface DayBucket {
  date: Date;
  weekday: string;
  hours: number;
  isToday: boolean;
}

function buildWeek(sessions: StudySession[]): DayBucket[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - i));
    const key = date.toDateString();
    const totalSeconds = sessions.reduce((sum, session) => {
      const parsed = new Date(session.date);
      if (Number.isNaN(parsed.getTime()) || parsed.toDateString() !== key) return sum;
      return sum + (Number.isFinite(session.totalSeconds) ? session.totalSeconds : 0);
    }, 0);

    return {
      date,
      weekday: date.toLocaleDateString(undefined, { weekday: 'short' }),
      hours: totalSeconds / 3600,
      isToday: i === 6,
    };
  });
}

function formatAxis(value: number): string {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}h`;
}

interface StatTileProps {
  icon: ElementType;
  label: string;
  value: string;
  sub: string;
}

function StatTile({ icon: Icon, label, value, sub }: StatTileProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-sage-100 bg-sage-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sage-600 shadow-sm dark:bg-slate-700 dark:text-sage-300">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <span className="text-[11px] font-medium leading-tight text-slate-500 dark:text-slate-400">
          {label}
        </span>
      </div>
      <div className="min-w-0">
        <p className="truncate font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
          {value}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">{sub}</p>
      </div>
    </div>
  );
}

interface AnalyticsViewProps {
  sessions: StudySession[];
}

export function AnalyticsView({ sessions }: AnalyticsViewProps) {
  const week = buildWeek(sessions);
  const totalHours = week.reduce((sum, day) => sum + day.hours, 0);
  const maxHours = Math.max(...week.map((day) => day.hours), 0);
  const niceMax = Math.max(1, Math.ceil(maxHours));
  const activeDays = week.filter((day) => day.hours > 0).length;
  const averageHours = totalHours / 7;
  const bestDay = week.reduce(
    (best, day) => (day.hours > best.hours ? day : best),
    week[0]
  );

  const sortedSessions = sessions
    .map((session, index) => ({ session, index, time: new Date(session.date).getTime() }))
    .sort((a, b) => {
      const aValid = !Number.isNaN(a.time);
      const bValid = !Number.isNaN(b.time);
      if (aValid && bValid) return b.time - a.time;
      if (aValid !== bValid) return aValid ? -1 : 1;
      return b.index - a.index;
    })
    .map(({ session }) => session);

  return (
    <>
      <PageHeader
        eyebrow="Study insights"
        eyebrowIcon={BarChart3}
        title="Analytics"
        description="See your weekly study rhythm and revisit every logged session."
        actions={
          <div className="flex items-center gap-2 rounded-full border border-sage-200 bg-sage-50/70 px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
            <TrendingUp className="h-3.5 w-3.5 text-sage-600 dark:text-sage-400" />
            7-day total
            <span className="font-mono font-bold tabular-nums text-sage-700 dark:text-sage-300">
              {totalHours.toFixed(1)}h
            </span>
          </div>
        }
      />

      <Panel lgSpan={8} className="flex flex-col">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="icon-tile">
              <BarChart3 className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Weekly Recap</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Study hours over the last 7 days
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-semibold text-sage-700 dark:bg-sage-600/20 dark:text-sage-300">
            {activeDays} active day{activeDays === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex-1 rounded-xl border border-sage-100 bg-sage-50/50 px-3 pb-4 pt-8 sm:px-6 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="flex gap-2 sm:gap-3">
            <div
              aria-hidden="true"
              className="flex h-40 w-8 shrink-0 flex-col justify-between text-right text-[10px] font-medium tabular-nums leading-none text-slate-400 dark:text-slate-500"
            >
              <span>{formatAxis(niceMax)}</span>
              <span>{formatAxis(niceMax / 2)}</span>
              <span>0</span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="relative h-40">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex flex-col justify-between"
                >
                  <div className="border-t border-dashed border-sage-200 dark:border-slate-700" />
                  <div className="border-t border-dashed border-sage-200/70 dark:border-slate-700/70" />
                  <div className="border-t border-sage-200 dark:border-slate-700" />
                </div>

                <div className="relative flex h-full items-end justify-between gap-1.5 sm:gap-3">
                  {week.map((day) => {
                    const heightPct =
                      day.hours > 0 ? Math.max((day.hours / niceMax) * 100, 8) : 3;
                    const barClass =
                      day.hours > 0
                        ? day.isToday
                          ? 'bg-sage-700 ring-2 ring-sage-300/70 ring-offset-1 ring-offset-sage-50 dark:bg-sage-400 dark:ring-sage-600/60 dark:ring-offset-slate-800'
                          : 'bg-sage-600 dark:bg-sage-500'
                        : 'bg-sage-200/80 dark:bg-slate-700';

                    return (
                      <div
                        key={day.date.toISOString()}
                        className="flex h-full min-w-0 flex-1 items-end justify-center"
                        title={`${day.date.toLocaleDateString()}: ${day.hours.toFixed(1)}h`}
                      >
                        <div
                          className="relative flex w-full max-w-9 items-end"
                          style={{ height: `${heightPct}%` }}
                        >
                          <span
                            className={`absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold tabular-nums sm:text-[11px] ${
                              day.hours > 0
                                ? day.isToday
                                  ? 'text-sage-700 dark:text-sage-300'
                                  : 'text-slate-600 dark:text-slate-300'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {day.hours > 0 ? `${day.hours.toFixed(1)}h` : '0h'}
                          </span>
                          <div
                            className={`h-full w-full rounded-t-md transition-colors ${barClass}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2 flex justify-between gap-1.5 sm:gap-3">
                {week.map((day) => (
                  <span
                    key={day.date.toISOString()}
                    className={`flex-1 text-center text-[10px] uppercase sm:text-[11px] ${
                      day.isToday
                        ? 'font-semibold text-sage-700 dark:text-sage-300'
                        : 'font-medium text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {day.weekday}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Study hours over the last 7 days based on logged sessions.
        </p>
      </Panel>

      <Panel lgSpan={4} className="flex flex-col">
        <div className="mb-5 flex items-center gap-3">
          <span className="icon-tile">
            <TrendingUp className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Week at a Glance</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Highlights from the last 7 days
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatTile
            icon={CalendarRange}
            label="This week"
            value={`${totalHours.toFixed(1)}h`}
            sub="Total study time"
          />
          <StatTile
            icon={Clock}
            label="Daily average"
            value={`${averageHours.toFixed(1)}h`}
            sub="Across 7 days"
          />
          <StatTile
            icon={Flame}
            label="Best day"
            value={maxHours > 0 ? bestDay.weekday : '—'}
            sub={maxHours > 0 ? `${maxHours.toFixed(1)}h studied` : 'No sessions yet'}
          />
          <StatTile
            icon={CalendarDays}
            label="Active days"
            value={`${activeDays}/7`}
            sub="Days with sessions"
          />
        </div>

        <div className="mt-auto border-t border-sage-100 pt-4 dark:border-slate-700/70">
          <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>7-day activity</span>
            <span className="tabular-nums">
              {activeDays}/7 day{activeDays === 1 ? '' : 's'} logged
            </span>
          </div>
          <div className="flex h-10 items-end gap-1.5">
            {week.map((day) => {
              const heightPct =
                day.hours > 0 ? Math.max((day.hours / niceMax) * 100, 12) : 6;
              return (
                <div
                  key={day.date.toISOString()}
                  className="flex h-full flex-1 items-end"
                  title={`${day.weekday}: ${day.hours.toFixed(1)}h`}
                >
                  <div
                    className={`w-full rounded-sm ${
                      day.hours > 0
                        ? day.isToday
                          ? 'bg-sage-700 dark:bg-sage-400'
                          : 'bg-sage-500 dark:bg-sage-500'
                        : 'bg-sage-200/80 dark:bg-slate-700'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </Panel>

      <Panel lgSpan={12} className="flex flex-col">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="icon-tile">
              <History className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Session Log</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Every study session you've archived, newest first
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-semibold text-sage-700 dark:bg-sage-600/20 dark:text-sage-300">
            {sessions.length} session{sessions.length === 1 ? '' : 's'}
          </span>
        </div>

        {sortedSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-sage-200 bg-sage-50/60 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm dark:bg-slate-700 dark:text-slate-400">
              <History className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No sessions logged yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
              Use Reset Day on the Study Timer to archive today's progress. It will appear here.
            </p>
          </div>
        ) : (
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {sortedSessions.map((session, index) => (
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
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {session.pomodoroCount > 0
                        ? `${session.pomodoroCount} pomodoro${session.pomodoroCount === 1 ? '' : 's'} completed`
                        : 'Logged session'}
                    </p>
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
    </>
  );
}
