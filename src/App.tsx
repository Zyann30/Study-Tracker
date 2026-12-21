import { useState, useEffect, useCallback, useRef } from 'react';
import { BarChart3, FileText, Plus } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { GridShell, Panel } from './components/layout/GridShell';
import { PomodoroTimer } from './components/timer/PomodoroTimer';
import { StudyTimer } from './components/timer/StudyTimer';
import { NotesEditor } from './components/notes/NotesEditor';
import { NoteTabs } from './components/notes/NoteTabs';
import { SettingsPage } from './components/settings/Settings';
import { DashboardHeader } from './components/dashboard/DashboardHeader';
import {
  RecentNotesPanel,
  RecentSessionsPanel,
  StudyStatsPanel,
} from './components/dashboard/DashboardOverview';
import { BibleVerseCard } from './components/bible/BibleQuote';
import type {
  PomodoroState,
  Note,
  Settings,
  BibleQuoteState,
  StudySession,
  SubjectTag,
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
  accent: 'sage',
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
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (data.settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [data.settings.theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = data.settings.accent;
  }, [data.settings.accent]);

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

  const handleAddNote = useCallback((title?: string, tag?: SubjectTag) => {
    const note: Note = {
      id: crypto.randomUUID(),
      title: title?.trim() || 'New Note',
      content: '',
      subjectTag: tag ?? 'reviewer',
      updatedAt: new Date().toISOString(),
    };
    setData((prev: UserData) => ({ ...prev, notes: [...prev.notes, note] }));
    setActiveNoteId(note.id);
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

  const handleAdvanceVerse = useCallback(() => {
    setData((prev: UserData) => ({
      ...prev,
      bible: {
        ...prev.bible,
        currentVerseIndex: (prev.bible.currentVerseIndex + 1) % BIBLE_QUOTES.length,
      },
    }));
  }, []);

  const handleToggleBookmark = useCallback((id: string) => {
    setData((prev: UserData) => {
      const exists = prev.bible.bookmarkedVerseIds.includes(id);
      return {
        ...prev,
        bible: {
          ...prev.bible,
          bookmarkedVerseIds: exists
            ? prev.bible.bookmarkedVerseIds.filter((v) => v !== id)
            : [...prev.bible.bookmarkedVerseIds, id],
        },
      };
    });
  }, []);

  const handleOpenNote = useCallback((id: string) => {
    setActiveNoteId(id);
    setActiveTab('notes');
  }, []);

  const handleOpenNotesLibrary = useCallback(() => {
    setActiveTab('notes');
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

  const resolvedNoteId = data.notes.some((n) => n.id === activeNoteId)
    ? activeNoteId
    : (data.notes[0]?.id ?? null);

  const weeklyDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const session = data.studyHistory.find(
      (s: StudySession) => new Date(s.date).toDateString() === date.toDateString()
    );
    const hours = session ? session.totalSeconds / 3600 : 0;
    return { date, hours, isToday: i === 6 };
  });
  const weeklyMaxHours = Math.max(...weeklyDays.map((d) => d.hours), 0);
  const weeklyTotalHours = weeklyDays.reduce((sum, d) => sum + d.hours, 0);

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
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-sage-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sage-700 dark:border-slate-700 dark:bg-slate-800 dark:text-sage-300">
              Distraction-free
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Focus Mode
            </h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">
              One timer, zero distractions. Everything else waits.
            </p>
          </div>
          <PomodoroTimer
            state={data.pomodoro}
            startTimer={handlePomodoroStart}
            pauseTimer={handlePomodoroPause}
            resetTimer={handlePomodoroReset}
            onSessionComplete={handlePomodoroComplete}
          />
        </div>
      ) : (
        <GridShell>
          {activeTab === 'dashboard' && (
            <>
              <DashboardHeader />

              <Panel bare lgSpan={6}>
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

              <Panel bare lgSpan={6}>
                <PomodoroTimer
                  state={data.pomodoro}
                  startTimer={handlePomodoroStart}
                  pauseTimer={handlePomodoroPause}
                  resetTimer={handlePomodoroReset}
                  onSessionComplete={handlePomodoroComplete}
                />
              </Panel>

              <RecentSessionsPanel sessions={data.studyHistory} />

              <StudyStatsPanel
                todaySeconds={data.todayStudySeconds}
                pomodoroRounds={data.pomodoro.roundCount}
                sessionsCount={data.studyHistory.length}
                notesCount={data.notes.length}
              />

              <Panel bare lgSpan={5}>
                <BibleVerseCard
                  currentIndex={data.bible.currentVerseIndex}
                  bookmarkedIds={data.bible.bookmarkedVerseIds}
                  onNext={handleAdvanceVerse}
                  onToggleBookmark={handleToggleBookmark}
                />
              </Panel>

              <RecentNotesPanel
                notes={data.notes}
                onOpenNote={handleOpenNote}
                onViewAll={handleOpenNotesLibrary}
              />
            </>
          )}

          {activeTab === 'notes' && (
            <>
              <Panel lgSpan={4} className="flex flex-col">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="icon-tile">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Notes Library
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {data.notes.length} note{data.notes.length === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddNote()}
                    className="btn-sage h-9 px-3 text-xs"
                    aria-label="Add note"
                  >
                    <Plus className="h-4 w-4" />
                    New
                  </button>
                </div>
                <NoteTabs
                  notes={data.notes}
                  activeNoteId={resolvedNoteId}
                  onSelect={setActiveNoteId}
                  onDelete={handleDeleteNote}
                  onRename={handleRenameNote}
                />
              </Panel>

              <Panel bare lgSpan={8}>
                <NotesEditor
                  notes={data.notes}
                  activeNoteId={resolvedNoteId}
                  onNoteChange={handleNoteChange}
                  onAddNote={handleAddNote}
                  onDeleteNote={handleDeleteNote}
                  saveStatus={saveStatus}
                />
              </Panel>
            </>
          )}

          {activeTab === 'analytics' && (
            <Panel lgSpan={12}>
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="icon-tile">
                    <BarChart3 className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Weekly Recap
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Study hours over the last 7 days
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-sage-200 bg-sage-50/60 px-4 py-2 dark:border-slate-700 dark:bg-slate-800/50">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    7-day total
                  </p>
                  <p className="font-mono text-lg font-bold tabular-nums text-sage-700 dark:text-sage-300">
                    {weeklyTotalHours.toFixed(1)}h
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-sage-100 bg-sage-50/40 px-3 py-5 sm:px-6 dark:border-slate-700 dark:bg-slate-800/40">
                <div className="flex items-end justify-between gap-2 sm:gap-4">
                  {weeklyDays.map((day, i) => {
                    const scale = Math.max(weeklyMaxHours, 1);
                    const heightPct =
                      day.hours > 0 ? Math.max((day.hours / scale) * 100, 8) : 3;
                    return (
                      <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                        <span className="text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                          {day.hours > 0 ? `${day.hours.toFixed(1)}h` : '0h'}
                        </span>
                        <div className="flex h-36 w-full max-w-10 items-end">
                          <div
                            className={`w-full rounded-t-md ${
                              day.hours > 0
                                ? 'bg-sage-600 dark:bg-sage-500'
                                : 'bg-sage-200 dark:bg-slate-700'
                            } ${
                              day.isToday
                                ? 'ring-2 ring-sage-300 ring-offset-1 dark:ring-sage-600 dark:ring-offset-slate-800'
                                : ''
                            }`}
                            style={{ height: `${heightPct}%` }}
                            title={`${day.date.toLocaleDateString()}: ${day.hours.toFixed(1)}h`}
                          />
                        </div>
                        <span
                          className={`text-[11px] font-medium uppercase ${
                            day.isToday
                              ? 'text-sage-700 dark:text-sage-300'
                              : 'text-slate-400'
                          }`}
                        >
                          {day.date.toLocaleDateString(undefined, { weekday: 'short' })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Study hours over the last 7 days based on logged sessions.
              </p>
            </Panel>
          )}

          {activeTab === 'settings' && (
            <Panel bare lgSpan={12}>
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
