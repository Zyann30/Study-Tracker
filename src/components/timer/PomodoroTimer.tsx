import { useEffect, useCallback, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  Timer,
  Coffee,
  Mountain,
  Bell,
} from 'lucide-react';
import type { TimerMode, PomodoroState } from '@/types';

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

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

interface PomodoroTimerProps {
  state: PomodoroState;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: (mode?: TimerMode) => void;
  onSessionComplete: () => void;
}

export function PomodoroTimer({
  state,
  startTimer,
  pauseTimer,
  resetTimer,
  onSessionComplete,
}: PomodoroTimerProps) {
  const notificationPermissionRef = useRef<NotificationPermission | null>(null);

  useEffect(() => {
    if (typeof Notification !== 'undefined' && notificationPermissionRef.current === null) {
      Notification.requestPermission().then((perm) => {
        notificationPermissionRef.current = perm;
      });
    }
  }, []);

  const playChime = useCallback(() => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: new () => AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch {}
  }, []);

  const showNotification = useCallback(() => {
    if (notificationPermissionRef.current === 'granted') {
      try {
        new Notification('Session Complete!', {
          body: `Your ${MODE_LABELS[state.mode]} session has finished.`,
          icon: '/favicon.svg',
        });
      } catch {}
    }
  }, [state.mode]);

  useEffect(() => {
    if (state.status === 'idle' && state.remainingSeconds === 0 && state.sessionStartTime === null) {
      playChime();
      showNotification();
      onSessionComplete();
      document.title = `✅ Session Complete | Tun-anan Hub`;
    } else if (state.status === 'running' || state.status === 'paused') {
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

  return (
    <section className="card flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pomodoro Timer</h2>
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-sage-100 text-sage-700 dark:bg-sage-700 dark:text-sage-200">
          {currentRoundDisplay} sessions
        </span>
      </div>

      <div className="flex gap-2 mb-6">
        {Object.entries(MODE_LABELS).map(([key, label]) => {
          const mode = key as TimerMode;
          const Icon = MODE_ICONS[mode];
          const isActive = state.mode === mode;
          return (
            <button
              key={mode}
              onClick={() => handleModeChange(mode)}
              className={`flex-1 flex flex-col items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? `${MODE_COLORS[mode]} text-white shadow-sm`
                  : 'bg-sage-100 text-slate-600 hover:bg-sage-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div className="timer-display text-6xl font-bold text-slate-900 dark:text-white tracking-tighter">
          {formatTime(state.remainingSeconds)}
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
          {MODE_DESCRIPTIONS[state.mode]}
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 pt-6">
        <button
          onClick={() => resetTimer()}
          className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 hover:text-sage-600 hover:bg-sage-50 transition-colors dark:text-slate-400 dark:hover:text-sage-400 dark:hover:bg-slate-700"
        >
          <SkipBack className="w-4 h-4 mr-2" /> Reset
        </button>

        {state.status === 'running' ? (
          <button
            onClick={pauseTimer}
            className="btn-sage"
          >
            <Pause className="w-4 h-4 mr-2" /> Pause
          </button>
        ) : (
          <button
            onClick={startTimer}
            className="btn-sage"
          >
            <Play className="w-4 h-4 mr-2" />
            {state.status === 'idle' ? 'Start' : 'Resume'}
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <Bell className="w-3 h-3" />
          Chime on completion
        </span>
      </div>
    </section>
  );
}
