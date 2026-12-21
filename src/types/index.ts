export type Theme = 'light' | 'dark';

export type AccentTheme = 'sage' | 'ocean' | 'lavender' | 'rose' | 'amber';

export type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';

export type TimerStatus = 'idle' | 'running' | 'paused';

export type TaskType = 'todo' | 'checklist';

export type SubjectTag = 'accounting' | 'history' | 'reviewer' | 'math' | 'science' | 'english' | 'other';

export interface PomodoroState {
  mode: TimerMode;
  remainingSeconds: number;
  status: TimerStatus;
  roundCount: number;
  dailyTotalSeconds: number;
  lastActiveDate: string;
  sessionStartTime: number | null;
  customDurations: {
    pomodoro: number;
    shortBreak: number;
    longBreak: number;
  };
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subjectTag: SubjectTag;
  updatedAt: string;
}

export interface TaskItem {
  id: string;
  text: string;
  completed: boolean;
  type: TaskType;
  tag: SubjectTag | null;
  createdAt: string;
}

export interface BibleQuote {
  id: string;
  verse: string;
  reference: string;
  translation: string;
  tags: string[];
}

export interface BibleQuoteState {
  currentVerseIndex: number;
  bookmarkedVerseIds: string[];
  preferredTranslation: string;
}

export interface Settings {
  theme: Theme;
  accent: AccentTheme;
  soundVolume: number;
  autoStartBreaks: boolean;
  desktopNotifications: boolean;
  customDurations: {
    pomodoro: number;
    shortBreak: number;
    longBreak: number;
  };
}

export interface StudySession {
  date: string;
  totalSeconds: number;
  pomodoroCount: number;
}

export interface UserData {
  pomodoro: PomodoroState;
  notes: Note[];
  tasks: TaskItem[];
  bible: BibleQuoteState;
  settings: Settings;
  studyHistory: StudySession[];
  todayStudySeconds: number;
}
