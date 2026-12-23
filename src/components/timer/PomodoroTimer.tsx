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

  const modeDurationSeconds =
    (state.customDurations[state.mode] ?? 25) * 60;
  const progressPct = Math.min(
    100,
    Math.max(0, (state.remainingSeconds / Math.max(1, modeDurationSeconds)) * 100)
  );

  return (
    <section className="ds-card timer-card flex h-full min-h-[360px] flex-col p-4 sm:p-5">
      <div className="ds-card-header">
        <div className="ds-card-title-group">
          <span className="ds-card-dot-badge" aria-hidden="true" />
          <div>
            <h2 className="ds-card-title">Pomodoro Timer</h2>
          </div>
        </div>
      </div>

      <div className="ds-mode-pills" role="tablist" aria-label="Pomodoro modes">
        {MODES.map((mode) => {
          const Icon = MODE_ICONS[mode];
          const isActive = state.mode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeChange(mode)}
              data-seconds={(state.customDurations[mode] ?? 25) * 60}
              className={`ds-mode-pill ${isActive ? 'is-active' : ''}`}
            >
              <Icon className="mr-1.5 h-4 w-4" />
              {MODE_LABELS[mode]}
            </button>
          );
        })}
      </div>

      <div className="ds-timer-display" id="pomoDisplay">
        {formatTime(state.remainingSeconds)}
      </div>

      <div className="ds-progress-track" aria-hidden="true">
        <div className="ds-progress-fill" id="pomoProgress" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="ds-btn-row">
        {state.status === 'running' ? (
          <button
            type="button"
            onClick={pauseTimer}
            className="ds-btn ds-btn-primary"
          >
            <Pause className="mr-2 h-4 w-4" /> Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={startTimer}
            className="ds-btn ds-btn-primary"
          >
            <Play className="mr-2 h-4 w-4" />
            {state.status === 'idle' ? 'Start' : 'Resume'}
          </button>
        )}
        <button
          type="button"
          onClick={() => resetTimer()}
          className="ds-btn ds-btn-secondary"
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