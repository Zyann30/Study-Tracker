import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, AlertTriangle } from 'lucide-react';
import { formatHMS } from '@/lib/time';
import type { StudySession } from '@/types';

interface StudyTimerProps {
  todaySeconds: number;
  setTodaySeconds: (v: number) => void;
  studyHistory: StudySession[];
  setStudyHistory: (v: StudySession[]) => void;
  onAddSession: (session: StudySession) => void;
}

export function StudyTimer({
  todaySeconds,
  setTodaySeconds,
  studyHistory,
  setStudyHistory,
  onAddSession,
}: StudyTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const pausedAtRef = useRef<number>(todaySeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const todaySecondsRef = useRef(todaySeconds);
  const studyHistoryRef = useRef(studyHistory);

  todaySecondsRef.current = todaySeconds;
  studyHistoryRef.current = studyHistory;

  useEffect(() => {
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem('study_last_date');
    if (lastDate && lastDate !== today) {
      const yesterdayTotal = todaySecondsRef.current;
      const historyEntry: StudySession = {
        date: lastDate,
        totalSeconds: yesterdayTotal,
        pomodoroCount: 0,
      };
      const newHistory = [...studyHistoryRef.current.slice(-6), historyEntry];
      setStudyHistory(newHistory);
      setTodaySeconds(0);
      pausedAtRef.current = 0;
      todaySecondsRef.current = 0;
    }
    localStorage.setItem('study_last_date', today);
  }, [setTodaySeconds, setStudyHistory]);

  useEffect(() => {
    if (isRunning && startTimeRef.current !== null) {
      const startTime = startTimeRef.current;
      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const newVal = pausedAtRef.current + elapsed;
        setTodaySeconds(newVal);
        todaySecondsRef.current = newVal;
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, setTodaySeconds]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      localStorage.setItem('study_today_seconds', String(todaySecondsRef.current));
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  useEffect(() => {
    if (!showConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfirm]);

  const start = useCallback(() => {
    startTimeRef.current = Date.now();
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    if (startTimeRef.current !== null) {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      pausedAtRef.current += elapsed;
      startTimeRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const resetDay = useCallback(() => {
    if (todaySecondsRef.current > 0) {
      const session: StudySession = {
        date: new Date().toDateString(),
        totalSeconds: todaySecondsRef.current,
        pomodoroCount: 0,
      };
      onAddSession(session);
      const newHistory = [...studyHistoryRef.current.slice(-6), session];
      setStudyHistory(newHistory);
    }
    setTodaySeconds(0);
    pausedAtRef.current = 0;
    todaySecondsRef.current = 0;
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [onAddSession, setStudyHistory, setTodaySeconds]);

  const statusLabel = isRunning
    ? 'Timer is running'
    : todaySeconds > 0
      ? 'Paused — resume when ready'
      : 'Ready when you are';

  return (
    <section className="ds-card timer-card flex h-full min-h-[360px] flex-col p-4 sm:p-5">
      <div className="ds-card-header">
        <div className="ds-card-title-group">
          <span className="ds-card-dot-badge" aria-hidden="true" />
          <div>
            <h2 className="ds-card-title">Study Timer</h2>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-8">
        <div className="ds-timer-display" id="studyTimerDisplay">
          {formatHMS(todaySeconds)}
        </div>
        <p className="ds-timer-status" id="studyTimerStatus">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isRunning ? 'bg-green-primary' : 'bg-green-dot dark:bg-slate-600'
            }`}
            style={{
              backgroundColor: isRunning ? 'var(--green-primary)' : 'var(--green-dot)',
            }}
          />
          {statusLabel}
        </p>
      </div>

      <div className="ds-btn-row">
        {isRunning ? (
          <button
            type="button"
            onClick={pause}
            className="ds-btn ds-btn-primary"
          >
            <Pause className="mr-2 h-4 w-4" /> Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={start}
            className="ds-btn ds-btn-primary"
          >
            <Play className="mr-2 h-4 w-4" />
            {todaySeconds > 0 ? 'Resume' : 'Start'}
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowConfirm(true)}
          disabled={todaySeconds <= 0}
          className="ds-btn ds-btn-secondary"
        >
          <RotateCcw className="mr-2 h-4 w-4" /> Reset Day
        </button>
      </div>

      <p className="mt-4 text-center text-xs text-slate-400 dark:text-slate-500">
        Resetting archives today's time to recent sessions.
      </p>

      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-day-title"
        >
          <div className="ds-card w-full max-w-sm">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-900/20 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3
              id="reset-day-title"
              className="mb-1.5 text-center text-lg font-bold text-slate-900 dark:text-white"
            >
              Reset today's time?
            </h3>
            <p className="mb-5 text-center text-sm text-slate-500 dark:text-slate-400">
              This will archive today's session to history and reset the counter to 00:00:00.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="ds-btn ds-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDay();
                  setShowConfirm(false);
                }}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-red-600 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}