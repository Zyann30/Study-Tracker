import { useEffect, useCallback, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Timer,
  Coffee,
  Mountain,
  Bell,
} from 'lucide-react';
import type { TimerMode, PomodoroState } from '@/types';

const MODES: TimerMode[] = ['pomodoro', 'shortBreak', 'longBreak'];

const MODE_LABELS: Record<TimerMode, string> = {
  pomodoro: 'Pomodoro',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const MODE_ICONS: Record<TimerMode, React.ElementType> = {
  pomodoro: Timer,
  shortBreak: Coffee,
  longBreak: Mountain,
};

const MODE_DESCRIPTIONS: Record<TimerMode, string> = {
  pomodoro: 'Focused work session',
  shortBreak: 'Quick recharge',
  longBreak: 'Extended rest',
};

const MODE_COLORS: Record<TimerMode, string> = {
  pomodoro: 'bg-sage-600',
  shortBreak: 'bg-earth-600',
  longBreak: 'bg-slate-700',
};

const MODE_PROGRESS_COLORS: Record<TimerMode, string> = {
  pomodoro: 'bg-sage-500',
  shortBreak: 'bg-earth-500',
  longBreak: 'bg-slate-600',
};

const MODE_DEFAULT_MINUTES: Record<TimerMode, number> = {
  pomodoro: 25,
  shortBreak: 5,
  longBreak: 15,
};

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

interface PomodoroTimerProps {
  state: PomodoroState;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: (mode?: TimerMode) => void;
  onSessionComplete: () => void;
  soundVolume?: number;
  notificationsEnabled?: boolean;
}

export function PomodoroTimer({
  state,
  startTimer,
  pauseTimer,
  resetTimer,
  onSessionComplete,
  soundVolume = 0.7,
  notificationsEnabled = false,
}: PomodoroTimerProps) {
  const completionHandledRef = useRef(false);

  useEffect(() => {
    if (!notificationsEnabled) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'default') return;
    try {
      Promise.resolve(Notification.requestPermission()).catch(() => {});
    } catch {}
  }, [notificationsEnabled]);

  const playChime = useCallback(() => {
    if (soundVolume <= 0) return;
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: new () => AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        if (ctx.state === 'suspended') {
          Promise.resolve(ctx.resume()).catch(() => {});
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.2 * Math.min(1, soundVolume), ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.onended = () => {
          Promise.resolve(ctx.close()).catch(() => {});
        };
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch {}
  }, [soundVolume]);

  const showNotification = useCallback(() => {
    if (!notificationsEnabled) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try {
      new Notification('Session Complete!', {
        body: `Your ${MODE_LABELS[state.mode]} session has finished.`,
        icon: '/favicon.svg',
      });
    } catch {}
  }, [notificationsEnabled, state.mode]);

  useEffect(() => {
    const isComplete =
      state.status === 'idle' && state.remainingSeconds === 0 && state.runEndsAt === null;

    if (isComplete) {
      if (!completionHandledRef.current) {
        completionHandledRef.current = true;
        playChime();
        showNotification();
        onSessionComplete();
        document.title = `Session Complete | Tun-anan Hub`;
      }
      return;
    }

    if (state.status === 'running' || state.status === 'paused') {
      completionHandledRef.current = false;
      const minutes = Math.floor(state.remainingSeconds / 60);
      const seconds = state.remainingSeconds % 60;
      document.title = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} - ${MODE_LABELS[state.mode]} | Tun-anan Hub`;
    } else {
      document.title = `Tun-anan Hub | StudySpace`;
    }
  }, [state, playChime, showNotification, onSessionComplete]);

  const handleModeChange = useCallback(
    (mode: TimerMode) => {
      resetTimer(mode);
    },
    [resetTimer]
  );

  const roundsToLongBreak = 4;
  const currentRoundDisplay = `${Math.min(state.roundCount % roundsToLongBreak, roundsToLongBreak - 1) + 1}/${roundsToLongBreak}`;

  const modeDurationSeconds =
    (state.customDurations[state.mode] ?? MODE_DEFAULT_MINUTES[state.mode]) * 60;
  const progressPct = Math.min(
    100,
    Math.max(0, (state.remainingSeconds / Math.max(1, modeDurationSeconds)) * 100)
  );

  return (
    <section className="card flex h-full min-h-[360px] flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="icon-tile">
            <Timer className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Pomodoro Timer</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Work in focused intervals with short breaks
            </p>
          </div>
        </div>
        <span
          className="shrink-0 rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-semibold text-sage-700 dark:bg-sage-600/20 dark:text-sage-300"
          title="Sessions completed toward a long break"
        >
          {currentRoundDisplay} sessions
        </span>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {MODES.map((mode) => {
          const Icon = MODE_ICONS[mode];
          const isActive = state.mode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeChange(mode)}
              aria-pressed={isActive}
              className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2.5 text-center text-[11px] font-medium leading-tight transition-colors sm:px-3 sm:text-sm ${
                isActive
                  ? `${MODE_COLORS[mode]} border-transparent text-white shadow-sm`
                  : 'border-sage-200/70 bg-sage-50/70 text-slate-600 hover:bg-sage-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              {MODE_LABELS[mode]}
            </button>
          );
        })}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-7">
        <div className="timer-display text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
          {formatTime(state.remainingSeconds)}
        </div>
        <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">
          {MODE_DESCRIPTIONS[state.mode]}
        </p>
        <div
          className="mt-5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-sage-100 dark:bg-slate-700"
          aria-hidden="true"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${MODE_PROGRESS_COLORS[state.mode]}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
        {state.status === 'running' ? (
          <button
            type="button"
            onClick={pauseTimer}
            className="btn-sage h-11 px-5 sm:min-w-[150px]"
          >
            <Pause className="mr-2 h-4 w-4" /> Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={startTimer}
            className="btn-sage h-11 px-5 sm:min-w-[150px]"
          >
            <Play className="mr-2 h-4 w-4" />
            {state.status === 'idle' ? 'Start' : 'Resume'}
          </button>
        )}
        <button
          type="button"
          onClick={() => resetTimer()}
          className="btn-outline h-11 px-5 sm:min-w-[150px]"
        >
          <RotateCcw className="mr-2 h-4 w-4" /> Reset
        </button>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
        <Bell className="h-3.5 w-3.5" />
        Chime on completion
      </p>
    </section>
  );
}
