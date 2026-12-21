import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Play,
  Pause,
  Timer,
  Clock,
  AlertTriangle,
  History,
} from 'lucide-react';
import type { StudySession } from '@/types';

function formatHMS(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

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

  return (
    <section className="card flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Timer className="w-5 h-5 text-sage-600" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Study Timer</h2>
        </div>
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-sage-100 text-sage-700 dark:bg-slate-700 dark:text-sage-200">
          Today
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center mb-6">
        <div className="timer-display text-5xl font-bold text-slate-900 dark:text-white tracking-tighter">
          {formatHMS(todaySecondsRef.current)}
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 mb-6">
        {isRunning ? (
          <button
            onClick={pause}
            className="btn-sage"
          >
            <Pause className="w-4 h-4 mr-2" /> Pause
          </button>
        ) : (
          <button
            onClick={start}
            className="btn-sage"
          >
            <Play className="w-4 h-4 mr-2" />
            {todaySecondsRef.current > 0 ? 'Resume' : 'Start'}
          </button>
        )}
        <button
          onClick={() => setShowConfirm(true)}
          className="px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:text-slate-900 hover:bg-sage-50 transition-colors dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-700"
        >
          <Clock className="w-4 h-4 mr-2" /> Reset Day
        </button>
      </div>

      {showConfirm && (
        <div className="absolute inset-0 z-50 flex items-center justify-center">
          <div className="card p-6 text-center max-w-xs w-full mx-4">
            <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Reset today's time?</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
              This will archive today's session to history and reset the counter to 00:00:00.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-sage-50"
              >
                Cancel
              </button>
              <button
                onClick={resetDay}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-auto pt-4 border-t border-sage-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Recent Sessions</span>
          </div>
          <span className="text-xs font-medium text-slate-400">{studyHistoryRef.current.length} logged</span>
        </div>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {studyHistoryRef.current.slice().reverse().map((session, i) => (
            <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg bg-sage-50 dark:bg-slate-800/50 text-sm border border-sage-100 dark:border-slate-700">
              <span className="text-slate-600 dark:text-slate-400">{new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
              <span className="font-mono text-xs font-bold text-sage-700 dark:text-sage-400">{formatHMS(session.totalSeconds)}</span>
            </div>
          ))}
          {studyHistoryRef.current.length === 0 && (
            <div className="px-3 py-4 text-center text-xs text-slate-400">
              No sessions yet. Start studying!
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
