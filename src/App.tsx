import { useState, useEffect, useCallback, useRef } from 'react';
import { FileText, Plus } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { DashboardHeader } from './components/layout/DashboardHeader';
import { PageHeader } from './components/layout/PageHeader';
import { PomodoroTimer } from './components/timer/PomodoroTimer';
import { StudyTimer } from './components/timer/StudyTimer';
import { NotesEditor } from './components/notes/NotesEditor';
import { NoteTabs } from './components/notes/NoteTabs';
import { ChecklistView } from './components/tasks/ChecklistView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { SettingsPage } from './components/settings/Settings';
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
  TaskItem,
  TaskType,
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
  runEndsAt: null,
  customDurations: { pomodoro: 25, shortBreak: 5, longBreak: 15 },
};

const DEFAULT_MODE_MINUTES: Record<TimerMode, number> = {
  pomodoro: 25,
  shortBreak: 5,
  longBreak: 15,
};

function getPomodoroDurationSeconds(pomodoro: PomodoroState, mode: TimerMode): number {
  const rawMinutes = pomodoro.customDurations?.[mode];
  const minutes =
    typeof rawMinutes === 'number' && Number.isFinite(rawMinutes) && rawMinutes > 0
      ? rawMinutes
      : DEFAULT_MODE_MINUTES[mode];
  return Math.max(1, Math.round(minutes * 60));
}

function normalizeMinutes(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback;
}

function normalizeDurations(raw?: Partial<Record<TimerMode, number>>): Record<TimerMode, number> {
  return {
    pomodoro: normalizeMinutes(raw?.pomodoro, DEFAULT_MODE_MINUTES.pomodoro),
    shortBreak: normalizeMinutes(raw?.shortBreak, DEFAULT_MODE_MINUTES.shortBreak),
    longBreak: normalizeMinutes(raw?.longBreak, DEFAULT_MODE_MINUTES.longBreak),
  };
}

function normalizePomodoro(raw?: Partial<PomodoroState>): PomodoroState {
  const merged: PomodoroState = {
    ...DEFAULT_POMODORO,
    ...raw,
    customDurations: normalizeDurations(raw?.customDurations),
  };
  if (merged.mode !== 'pomodoro' && merged.mode !== 'shortBreak' && merged.mode !== 'longBreak') {
    merged.mode = 'pomodoro';
  }
  if (merged.status !== 'running' && merged.status !== 'paused' && merged.status !== 'idle') {
    merged.status = 'idle';
  }
  if (!Number.isFinite(merged.roundCount) || merged.roundCount < 0) merged.roundCount = 0;
  if (!Number.isFinite(merged.dailyTotalSeconds) || merged.dailyTotalSeconds < 0) {
    merged.dailyTotalSeconds = 0;
  }
  if (!Number.isFinite(merged.remainingSeconds)) merged.remainingSeconds = 0;
  if (merged.status === 'running') {
    if (typeof merged.runEndsAt !== 'number' || !Number.isFinite(merged.runEndsAt)) {
      merged.status = 'paused';
      merged.runEndsAt = null;
    }
  } else {
    merged.runEndsAt = null;
    if (merged.status === 'paused' && merged.remainingSeconds <= 0) {
      merged.status = 'idle';
    }
    if (merged.status === 'idle') {
      merged.remainingSeconds = getPomodoroDurationSeconds(merged, merged.mode);
    }
  }
  return merged;
}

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

function buildUserData(parsed: Partial<UserData>): UserData {
  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    ...parsed.settings,
    customDurations: normalizeDurations(parsed.settings?.customDurations),
  };
  const pomodoroRaw = parsed.pomodoro
    ? { ...parsed.pomodoro, customDurations: settings.customDurations }
    : undefined;
  return {
    pomodoro: normalizePomodoro(pomodoroRaw),
    notes: parsed.notes ?? [],
    tasks: parsed.tasks ?? [],
    bible: {
      ...DEFAULT_BIBLE,
      ...parsed.bible,
      bookmarkedVerseIds: parsed.bible?.bookmarkedVerseIds ?? [],
    },
    settings,
    studyHistory: parsed.studyHistory ?? [],
    todayStudySeconds: parsed.todayStudySeconds ?? 0,
  };
}

function loadData(): UserData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return buildUserData(JSON.parse(raw) as Partial<UserData>);
  } catch {}
  return buildUserData({});
}

function saveData(data: UserData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

async function syncToSupabase(data: UserData) {
  if (!supabase) return;
  try {
    const { error } = await supabase.from('study_data').upsert({
      user_id: 'local_user',
      data,
      updated_at: new Date().toISOString(),
    });
    if (error) console.warn('Supabase sync failed:', error.message);
  } catch {}
}

type AppTab = 'dashboard' | 'notes' | 'checklist' | 'analytics' | 'settings';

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
          if (prev.pomodoro.lastActiveDate === now) return prev;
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
              mode: 'pomodoro',
              remainingSeconds: getPomodoroDurationSeconds(prev.pomodoro, 'pomodoro'),
              status: 'idle',
              runEndsAt: null,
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
    if (data.pomodoro.status !== 'running' || data.pomodoro.runEndsAt == null) return;
    const tick = () => {
      setData((prev: UserData) => {
        if (prev.pomodoro.status !== 'running' || prev.pomodoro.runEndsAt == null) return prev;
        const remaining = Math.max(
          0,
          Math.ceil((prev.pomodoro.runEndsAt - Date.now()) / 1000)
        );
        if (remaining === prev.pomodoro.remainingSeconds) return prev;
        if (remaining === 0) {
          return {
            ...prev,
            pomodoro: {
              ...prev.pomodoro,
              remainingSeconds: 0,
              status: 'idle' as const,
              runEndsAt: null,
            },
          };
        }
        return { ...prev, pomodoro: { ...prev.pomodoro, remainingSeconds: remaining } };
      });
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [data.pomodoro.status, data.pomodoro.runEndsAt]);

  const handlePomodoroStart = useCallback(() => {
    setData((prev: UserData) => {
      const { pomodoro } = prev;
      if (pomodoro.status === 'running') return prev;
      const remaining =
        pomodoro.remainingSeconds > 0
          ? pomodoro.remainingSeconds
          : getPomodoroDurationSeconds(pomodoro, pomodoro.mode);
      return {
        ...prev,
        pomodoro: {
          ...pomodoro,
          status: 'running' as const,
          remainingSeconds: remaining,
          runEndsAt: Date.now() + remaining * 1000,
        },
      };
    });
  }, []);

  const handlePomodoroPause = useCallback(() => {
    setData((prev: UserData) => {
      const { pomodoro } = prev;
      if (pomodoro.status !== 'running') return prev;
      const remaining =
        pomodoro.runEndsAt != null
          ? Math.max(0, Math.ceil((pomodoro.runEndsAt - Date.now()) / 1000))
          : pomodoro.remainingSeconds;
      return {
        ...prev,
        pomodoro: {
          ...pomodoro,
          remainingSeconds: remaining,
          status: remaining > 0 ? ('paused' as const) : ('idle' as const),
          runEndsAt: null,
        },
      };
    });
  }, []);

  const handlePomodoroReset = useCallback(
    (mode?: TimerMode) => {
      setData((prev: UserData) => {
        const nextMode = mode ?? prev.pomodoro.mode;
        const duration = getPomodoroDurationSeconds(prev.pomodoro, nextMode);
        return {
          ...prev,
          pomodoro: {
            ...prev.pomodoro,
            mode: nextMode,
            remainingSeconds: duration,
            status: 'idle' as const,
            runEndsAt: null,
          },
        };
      });
    },
    []
  );

  const handlePomodoroComplete = useCallback(() => {
    setData((prev: UserData) => {
      const { pomodoro } = prev;
      if (pomodoro.mode === 'pomodoro') {
        const focusSeconds = getPomodoroDurationSeconds(pomodoro, 'pomodoro');
        const roundCount = pomodoro.roundCount + 1;
        const nextMode: TimerMode = roundCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        const nextDuration = getPomodoroDurationSeconds(pomodoro, nextMode);
        const autoStart = prev.settings.autoStartBreaks;
        return {
          ...prev,
          todayStudySeconds: prev.todayStudySeconds + focusSeconds,
          pomodoro: {
            ...pomodoro,
            roundCount,
            dailyTotalSeconds: pomodoro.dailyTotalSeconds + focusSeconds,
            mode: nextMode,
            remainingSeconds: nextDuration,
            status: autoStart ? ('running' as const) : ('idle' as const),
            runEndsAt: autoStart ? Date.now() + nextDuration * 1000 : null,
          },
        };
      }
      return {
        ...prev,
        pomodoro: {
          ...pomodoro,
          mode: 'pomodoro' as const,
          remainingSeconds: getPomodoroDurationSeconds(pomodoro, 'pomodoro'),
          status: 'idle' as const,
          runEndsAt: null,
        },
      };
    });
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target instanceof HTMLElement ? e.target : null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);
      const isInteractive = Boolean(
        target?.closest('button, a, input, textarea, select, [contenteditable="true"]')
      );
      const hasModifier = e.metaKey || e.ctrlKey || e.altKey;

      if (e.code === 'Space' && !isInteractive && !hasModifier) {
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
        if (isTyping || hasModifier) return;
        e.preventDefault();
        setFocusMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [data, handlePomodoroStart, handlePomodoroPause]);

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

  const handleToggleTask = useCallback((id: string) => {
    setData((prev: UserData) => ({
      ...prev,
      tasks: prev.tasks.map((task: TaskItem) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      ),
    }));
  }, []);

  const handleAddTask = useCallback((text: string, type: TaskType, tag: SubjectTag | null) => {
    const task: TaskItem = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      type,
      tag,
      createdAt: new Date().toISOString(),
    };
    setData((prev: UserData) => ({ ...prev, tasks: [...prev.tasks, task] }));
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setData((prev: UserData) => ({
      ...prev,
      tasks: prev.tasks.filter((task: TaskItem) => task.id !== id),
    }));
  }, []);

  const handleEditTask = useCallback((id: string, text: string) => {
    setData((prev: UserData) => ({
      ...prev,
      tasks: prev.tasks.map((task: TaskItem) => (task.id === id ? { ...task, text } : task)),
    }));
  }, []);

  const handleClearCompletedTasks = useCallback((type: TaskType) => {
    setData((prev: UserData) => ({
      ...prev,
      tasks: prev.tasks.filter((task: TaskItem) => !(task.completed && task.type === type)),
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
    setData((prev: UserData) => {
      const settings: Settings = { ...prev.settings, ...updates };
      if (!updates.customDurations) return { ...prev, settings };
      const customDurations = normalizeDurations(settings.customDurations);
      const pomodoro: PomodoroState = {
        ...prev.pomodoro,
        customDurations,
        remainingSeconds:
          prev.pomodoro.status === 'idle'
            ? getPomodoroDurationSeconds({ ...prev.pomodoro, customDurations }, prev.pomodoro.mode)
            : prev.pomodoro.remainingSeconds,
      };
      return { ...prev, settings: { ...settings, customDurations }, pomodoro };
    });
  }, []);

  const handleExportData = useCallback(() => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const handleImportData = useCallback((json: string): boolean => {
    try {
      const parsed: unknown = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
      setData(buildUserData(parsed as Partial<UserData>));
      return true;
    } catch {
      return false;
    }
  }, []);

  const resolvedNoteId = data.notes.some((n) => n.id === activeNoteId)
    ? activeNoteId
    : (data.notes[0]?.id ?? null);

  const notesSubjectCount = new Set(data.notes.map((n: Note) => n.subjectTag)).size;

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
            soundVolume={data.settings.soundVolume}
            notificationsEnabled={data.settings.desktopNotifications}
          />
        </div>
      ) : (
        <main className="container">
          {activeTab === 'dashboard' && (
            <>
              <DashboardHeader />

              <div className="ds-dashboard-stack">
                <section className="ds-card card p-5 sm:p-6" aria-label="Bible Verse">
                  <BibleVerseCard
                    currentIndex={data.bible.currentVerseIndex}
                    bookmarkedIds={data.bible.bookmarkedVerseIds}
                    onNext={handleAdvanceVerse}
                    onToggleBookmark={handleToggleBookmark}
                  />
                </section>

                <div className="ds-grid-3">
                  <section className="ds-card card p-5 sm:p-6 timer-card" aria-label="Study Timer">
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
                  </section>

                  <section className="ds-card card p-5 sm:p-6 timer-card" aria-label="Pomodoro Timer">
                    <PomodoroTimer
                      state={data.pomodoro}
                      startTimer={handlePomodoroStart}
                      pauseTimer={handlePomodoroPause}
                      resetTimer={handlePomodoroReset}
                      onSessionComplete={handlePomodoroComplete}
                      soundVolume={data.settings.soundVolume}
                      notificationsEnabled={data.settings.desktopNotifications}
                    />
                  </section>

                  <section className="ds-card card p-5 sm:p-6 notes-card" aria-label="Recent Notes">
                    <RecentNotesPanel
                      notes={data.notes}
                      onOpenNote={handleOpenNote}
                      onViewAll={handleOpenNotesLibrary}
                    />
                  </section>
                </div>

                <div className="ds-grid-2">
                  <section className="ds-card card p-5 sm:p-6" aria-label="Recent Sessions">
                    <RecentSessionsPanel sessions={data.studyHistory} />
                  </section>

                  <section className="ds-card card p-5 sm:p-6" aria-label="Study Statistics">
                    <StudyStatsPanel
                      todaySeconds={data.todayStudySeconds}
                      pomodoroRounds={data.pomodoro.roundCount}
                      sessionsCount={data.studyHistory.length}
                      notesCount={data.notes.length}
                    />
                  </section>
                </div>
              </div>
            </>
          )}

          {activeTab === 'notes' && (
            <div className="container">
              <PageHeader
                eyebrow="Study workspace"
                eyebrowIcon={FileText}
                title="Notes Library"
                description="Capture, organize, and export your study notes. Everything auto-saves in this browser."
                actions={
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-sage-50/70 px-3 py-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
                      <FileText className="h-3.5 w-3.5 text-sage-600 dark:text-sage-400" />
                      {data.notes.length} note{data.notes.length === 1 ? '' : 's'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-sage-50/70 px-3 py-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
                      {notesSubjectCount} subject{notesSubjectCount === 1 ? '' : 's'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddNote()}
                      className="btn-sage h-10 px-4 text-xs"
                      aria-label="New note from header"
                    >
                      <Plus className="mr-1.5 h-4 w-4" /> New note
                    </button>
                  </>
                }
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:px-8 mt-6">
                <div className="lg:col-span-4 flex flex-col">
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="icon-tile">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                          Your Notes
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {data.notes.length} note{data.notes.length === 1 ? '' : 's'} saved
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddNote()}
                      className="btn-sage h-9 shrink-0 px-3 text-xs"
                      aria-label="Add note"
                    >
                      <Plus className="mr-1.5 h-4 w-4" />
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
                </div>

                <div className="lg:col-span-8">
                  <NotesEditor
                    notes={data.notes}
                    activeNoteId={resolvedNoteId}
                    onNoteChange={handleNoteChange}
                    onAddNote={handleAddNote}
                    onDeleteNote={handleDeleteNote}
                    saveStatus={saveStatus}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'checklist' && (
            <div className="container">
              <ChecklistView
                tasks={data.tasks}
                onToggle={handleToggleTask}
                onAdd={handleAddTask}
                onDelete={handleDeleteTask}
                onEdit={handleEditTask}
                onClearCompleted={handleClearCompletedTasks}
              />
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="container">
              <AnalyticsView sessions={data.studyHistory} />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="container">
              <SettingsPage
                settings={data.settings}
                onSettingsChange={handleSettingsChange}
                onExport={handleExportData}
                onImport={handleImportData}
              />
            </div>
          )}
        </main>
      )}
    </div>
  );
}