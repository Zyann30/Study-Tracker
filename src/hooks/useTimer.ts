import { useEffect, useRef, useCallback } from 'react';
import type { TimerMode, PomodoroState } from '@/types';

const MODE_DEFAULTS: Record<TimerMode, number> = {
  pomodoro: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export function useTimer(initialState: PomodoroState) {
  const stateRef = useRef<PomodoroState>(initialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const remainingAtPauseRef = useRef<number>(0);

  const getModeDuration = useCallback((mode: TimerMode) => {
    return stateRef.current.customDurations[mode] ?? MODE_DEFAULTS[mode];
  }, []);

  const resetTimer = useCallback((mode?: TimerMode) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startTimeRef.current = null;
    remainingAtPauseRef.current = 0;
    const m = mode ?? stateRef.current.mode;
    stateRef.current = {
      ...stateRef.current,
      mode: m,
      remainingSeconds: getModeDuration(m),
      status: 'idle',
      sessionStartTime: null,
    };
    return stateRef.current;
  }, [getModeDuration]);

  const startTimer = useCallback(() => {
    if (stateRef.current.status === 'running') return;
    const now = Date.now();
    if (stateRef.current.status === 'paused' && stateRef.current.sessionStartTime) {
      const elapsed = Math.floor((now - stateRef.current.sessionStartTime) / 1000);
      stateRef.current.remainingSeconds = Math.max(0, stateRef.current.remainingSeconds - elapsed);
    }
    startTimeRef.current = Date.now();
    stateRef.current = { ...stateRef.current, status: 'running' };

    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - startTimeRef.current!) / 1000);
      let remaining = stateRef.current.remainingSeconds - elapsed;

      if (remaining <= 0) {
        remaining = 0;
        clearInterval(intervalRef.current!);
        intervalRef.current = null;
        startTimeRef.current = null;
        stateRef.current = {
          ...stateRef.current,
          remainingSeconds: 0,
          status: 'idle',
        };
      } else {
        stateRef.current = { ...stateRef.current, remainingSeconds: remaining };
      }
    }, 1000);
  }, []);

  const pauseTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (startTimeRef.current) {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      remainingAtPauseRef.current = Math.max(0, stateRef.current.remainingSeconds - elapsed);
      startTimeRef.current = null;
    }
    stateRef.current = { ...stateRef.current, status: 'paused' };
  }, []);

  const addCompletedRound = useCallback(() => {
    stateRef.current = {
      ...stateRef.current,
      roundCount: stateRef.current.roundCount + 1,
      dailyTotalSeconds: stateRef.current.dailyTotalSeconds + (MODE_DEFAULTS[stateRef.current.mode] - stateRef.current.remainingSeconds),
    };
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return {
    state: stateRef.current,
    startTimer,
    pauseTimer,
    resetTimer,
    addCompletedRound,
    getModeDuration,
  };
}
