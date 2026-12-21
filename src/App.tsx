import { useState, useEffect, useCallback, useRef } from 'react';
import { Navbar } from './components/layout/Navbar';
import { GridShell, Panel } from './components/layout/GridShell';
import { PomodoroTimer } from './components/timer/PomodoroTimer';
import { StudyTimer } from './components/timer/StudyTimer';
import { NotesEditor } from './components/notes/NotesEditor';
import { NoteTabs } from './components/notes/NoteTabs';
import { SettingsPage } from './components/settings/Settings';
import type {
  PomodoroState,
  Note,
  Settings,
  BibleQuoteState,
  StudySession,
  UserData,
  TimerMode,
} from '@/types';
import { BIBLE_QUOTES } from '@/lib/quotes';
import { supabase } from '@/lib/supabase';

const DEFAULT_POMODORO: PomodoroState = {
  mode: 'pomodoro',
  remainingSeconds: 25 * 60,
  status: 'idle',
  roundCount: 0,
  dailyTotalSeconds: 0,
  lastActiveDate: new Date().toDateString(),
  sessionStartTime: null,
  customDurations: { pomodoro: 25, shortBreak: 5, longBreak: 15 },
};

const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  soundVolume: 0.7,
  autoStartBreaks: false,
  desktopNotifications: false,
  customDurations: { pomodoro: 25, shortBreak: 5, longBreak: 15 },
};

const DEFAULT_BIBLE: BibleQuoteState = {
  currentVerseIndex: getDailyVerseIndex(),
  bookmarkedVerseIds: [],
  preferredTranslation: 'NIV',
};

function getDailyVerseIndex(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dayIndex = Math.floor(today.getTime() / (1000 * 60 * 60 * 24));
  return dayIndex % BIBLE_QUOTES.length;
}

const STORAGE_KEY = 'studyspace_data';

function loadData(): UserData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserData>;
      return {
        pomodoro: { ...DEFAULT_POMODORO, ...parsed.pomodoro },
        notes: parsed.notes ?? [],
        tasks: parsed.tasks ?? [],
        bible: { ...DEFAULT_BIBLE, ...parsed.bible },
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        studyHistory: parsed.studyHistory ?? [],
        todayStudySeconds: parsed.todayStudySeconds ?? 0,
      };
    }
  } catch {}
  return {
    pomodoro: DEFAULT_POMODORO,
    notes: [],
    tasks: [],
    bible: DEFAULT_BIBLE,
    settings: DEFAULT_SETTINGS,
    studyHistory: [],
    todayStudySeconds: 0,
  };
}

function saveData(data: UserData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

async function syncToSupabase(data: UserData) {
  if (!supabase) return;
  try {
    await supabase.from('study_data').upsert({
      user_id: 'local_user',
      data,
      updated_at: new Date().toISOString(),
    });
  } catch {}
}

type AppTab = 'dashboard' | 'notes' | 'analytics' | 'settings';

export default function App() {
  const [data, setData] = useState<UserData>(loadData);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [focusMode, setFocusMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (data.settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [data.settings.theme]);

  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    setSaveStatus('saving');
    saveTimeoutRef.current = setTimeout(() => {
      saveData(data);
      syncToSupabase(data);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 1500);
    }, 500);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [data]);

  useEffect(() => {
    const check = setInterval(() => {
      const now = new Date().toDateString();
      if (data.pomodoro.lastActiveDate !== now) {
        setData((prev: UserData) => {
          const historyEntry: StudySession = {
            date: prev.pomodoro.lastActiveDate,
            totalSeconds: prev.todayStudySeconds,
            pomodoroCount: prev.pomodoro.roundCount,
          };
          return {
            ...prev,
            pomodoro: {
              ...prev.pomodoro,
              lastActiveDate: now,
              dailyTotalSeconds: 0,
              roundCount: 0,
              remainingSeconds: prev.pomodoro.customDurations.pomodoro * 60,
              status: 'idle',
              sessionStartTime: null,
            },
            todayStudySeconds: 0,
            studyHistory: [...prev.studyHistory.slice(-6), historyEntry],
          };
        });
      }
    }, 60000);
    return () => clearInterval(check);
  }, [data.pomodoro.lastActiveDate, data.todayStudySeconds, data.pomodoro.roundCount]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const isTyping =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement).isContentEditable;

      if (e.code === 'Space' && !isTyping) {
        e.preventDefault();
        if (data.pomodoro.status === 'running') {
          handlePomodoroPause();
        } else {
          handlePomodoroStart();
        }
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        saveData(data);
        syncToSupabase(data);
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 1500);
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFocusMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [data.pomodoro.status, data]);

  const handlePomodoroStart = useCallback(() => {
    setData((prev: UserData) => {
      const now = Date.now();
      return {
        ...prev,
        pomodoro: {
          ...prev.pomodoro,
          status: 'running' as const,
          sessionStartTime: prev.pomodoro.sessionStartTime ?? now,
        },
      };
    });
  }, []);

  const handlePomodoroPause = useCallback(() => {
    setData((prev: UserData) => ({
      ...prev,
      pomodoro: { ...prev.pomodoro, status: 'paused' as const },
    }));
  }, []);

  const handlePomodoroReset = useCallback(
    (mode?: TimerMode) => {
      setData((prev: UserData) => {
        const m = mode ?? prev.pomodoro.mode;
        const duration = prev.pomodoro.customDurations[m] * 60;
        return {
          ...prev,
          pomodoro: {
            ...prev.pomodoro,
            mode: m,
            remainingSeconds: duration,
            status: 'idle' as const,
            sessionStartTime: null,
          },
        };
      });
    },
    []
  );

  const handlePomodoroComplete = useCallback(() => {
    setData((prev: UserData) => {
      const nextRound = prev.pomodoro.roundCount + 1;
      const isLongBreakRound = nextRound % 4 === 0;
      const newMode: TimerMode = isLongBreakRound
        ? 'longBreak'
        : nextRound % 2 === 0
          ? 'shortBreak'
          : 'pomodoro';
      const duration = prev.pomodoro.customDurations[newMode] * 60;
      return {
        ...prev,
        pomodoro: {
          ...prev.pomodoro,
          roundCount: nextRound,
          mode: newMode,
          remainingSeconds: duration,
          status: 'idle' as const,
          sessionStartTime: null,
        },
      };
    });
  }, []);

  const handleNoteChange = useCallback(
    (id: string, updates: Partial<Note>) => {
      setData((prev: UserData) => ({
        ...prev,
        notes: prev.notes.map((n: Note) => (n.id === id ? { ...n, ...updates } : n)),
      }));
    },
    []
  );

  const handleAddNote = useCallback(() => {
    setData((prev: UserData) => {
      const note: Note = {
        id: crypto.randomUUID(),
        title: 'New Note',
        content: '',
        subjectTag: 'reviewer',
        updatedAt: new Date().toISOString(),
      };
      return { ...prev, notes: [...prev.notes, note] };
    });
  }, []);

  const handleDeleteNote = useCallback((id: string) => {
    setData((prev: UserData) => ({
      ...prev,
      notes: prev.notes.filter((n: Note) => n.id !== id),
    }));
  }, []);

  const handleRenameNote = useCallback((id: string, title: string) => {
    setData((prev: UserData) => ({
      ...prev,
      notes: prev.notes.map((n: Note) => (n.id === id ? { ...n, title } : n)),
    }));
  }, []);

  const handleAddStudySession = useCallback((session: StudySession) => {
    setData((prev: UserData) => ({
      ...prev,
      studyHistory: [...prev.studyHistory.slice(-6), session],
      todayStudySeconds: 0,
    }));
  }, []);

  const handleSettingsChange = useCallback((updates: Partial<Settings>) => {
    setData((prev: UserData) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  }, []);

  const handleExportData = useCallback(() => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const handleImportData = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as Partial<UserData>;
      setData({
        pomodoro: { ...DEFAULT_POMODORO, ...parsed.pomodoro },
        notes: parsed.notes ?? [],
        tasks: parsed.tasks ?? [],
        bible: { ...DEFAULT_BIBLE, ...parsed.bible },
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        studyHistory: parsed.studyHistory ?? [],
        todayStudySeconds: parsed.todayStudySeconds ?? 0,
      });
    } catch {}
  }, []);

  const activeNoteId = data.notes.length > 0 ? data.notes[0].id : null;

  return (
    <div className="min-h-svh bg-cream-50 dark:bg-slate-900 transition-colors duration-300">
      <Navbar
        theme={data.settings.theme}
        toggleTheme={() =>
          handleSettingsChange({
            theme: data.settings.theme === 'light' ? 'dark' : 'light',
          })
        }
        activeTab={activeTab}
        setActiveTab={(tab: string) => setActiveTab(tab as AppTab)}
        toggleSound={() =>
          handleSettingsChange({
            soundVolume: data.settings.soundVolume === 0 ? 0.7 : 0,
          })
        }
        soundMuted={data.settings.soundVolume === 0}
        toggleFocusMode={() => setFocusMode((prev) => !prev)}
        focusMode={focusMode}
      />

      {focusMode ? (
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Focus Mode
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              Distraction-free studying
            </p>
          </div>
          <Panel lgSpan={12}>
            <PomodoroTimer
              state={data.pomodoro}
              startTimer={handlePomodoroStart}
              pauseTimer={handlePomodoroPause}
              resetTimer={handlePomodoroReset}
              onSessionComplete={handlePomodoroComplete}
            />
          </Panel>
        </div>
      ) : (
        <GridShell>
          {activeTab === 'dashboard' && (
            <>
              <Panel lgSpan={4}>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-sage-600" />
                  Study Timer
                </h2>
                <StudyTimer
                  todaySeconds={data.todayStudySeconds}
                  setTodaySeconds={(v) =>
                    setData((prev: UserData) => ({ ...prev, todayStudySeconds: v }))
                  }
                  studyHistory={data.studyHistory}
                  setStudyHistory={(v) =>
                    setData((prev: UserData) => ({ ...prev, studyHistory: v }))
                  }
                  onAddSession={handleAddStudySession}
                />
              </Panel>

              <Panel lgSpan={8} span={12}>
                <PomodoroTimer
                  state={data.pomodoro}
                  startTimer={handlePomodoroStart}
                  pauseTimer={handlePomodoroPause}
                  resetTimer={handlePomodoroReset}
                  onSessionComplete={handlePomodoroComplete}
                />
              </Panel>
            </>
          )}

          {activeTab === 'notes' && (
            <Panel lgSpan={12}>
              <div className="flex flex-col lg:flex-row gap-6 h-full">
                <Panel lgSpan={3} className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Notes Library
                    </h2>
                    <button
                      onClick={handleAddNote}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      +
                    </button>
                  </div>
                  <NoteTabs
                    notes={data.notes}
                    activeNoteId={activeNoteId}
                    onSelect={() => {}}
                    onDelete={handleDeleteNote}
                    onRename={handleRenameNote}
                  />
                </Panel>
                <Panel lgSpan={9} className="flex-1 flex flex-col h-full">
                  <NotesEditor
                    notes={data.notes}
                    activeNoteId={activeNoteId}
                    setActiveNoteId={() => {}}
                    onNoteChange={handleNoteChange}
                    onAddNote={handleAddNote}
                    onDeleteNote={handleDeleteNote}
                    saveStatus={saveStatus}
                  />
                </Panel>
              </div>
            </Panel>
          )}

          {activeTab === 'analytics' && (
            <Panel lgSpan={12}>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                Weekly Recap
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4 h-48 items-end">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                  const date = new Date();
                  date.setDate(date.getDate() - (6 - i));
                  const session = data.studyHistory.find(
                    (s: StudySession) =>
                      new Date(s.date).toDateString() === date.toDateString()
                  );
                  const hours = session ? session.totalSeconds / 3600 : 0;
                  const height = Math.min((hours / 5) * 100, 100);
                  return (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <div
                        className="w-full bg-sage-200 dark:bg-slate-700 rounded-t-lg relative overflow-hidden"
                        style={{ height: `${height}%` }}
                      >
                        <div
                          className="absolute bottom-0 left-0 w-full bg-sage-600 dark:bg-sage-500"
                          style={{ height: '100%' }}
                        />
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {hours.toFixed(1)}h
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase">
                        {date.toLocaleDateString(undefined, { weekday: 'narrow' })}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Study hours over the last 7 days based on logged sessions.
              </p>
            </Panel>
          )}

          {activeTab === 'settings' && (
            <Panel lgSpan={12}>
              <SettingsPage
                settings={data.settings}
                onSettingsChange={handleSettingsChange}
                onExport={handleExportData}
                onImport={handleImportData}
              />
            </Panel>
          )}
        </GridShell>
      )}
    </div>
  );
}
