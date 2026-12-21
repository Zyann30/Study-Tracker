import { CalendarDays } from 'lucide-react';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardHeader() {
  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="col-span-1 min-w-0 lg:col-span-12">
      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-700 dark:text-sage-400">
        <CalendarDays className="h-3.5 w-3.5" />
        {dateLabel}
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
        Welcome back to your study space
      </h1>
      <p className="mt-1.5 max-w-xl text-sm text-slate-500 dark:text-slate-400">
        {getGreeting()}! Start a focus session or log your study time to keep your momentum going.
      </p>
    </header>
  );
}
