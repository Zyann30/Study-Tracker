import { useEffect, useState } from 'react';
import {
  Sun,
  Moon,
  LayoutDashboard,
  FileText,
  ListChecks,
  BarChart3,
  Settings,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Menu,
  X,
} from 'lucide-react';
import type { Theme } from '@/types';

interface NavbarProps {
  theme: Theme;
  toggleTheme: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  toggleSound: () => void;
  soundMuted: boolean;
  toggleFocusMode: () => void;
  focusMode: boolean;
}

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'notes', label: 'Notes Library', icon: FileText },
  { key: 'checklist', label: 'Checklist', icon: ListChecks },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'settings', label: 'Settings', icon: Settings },
];

const iconButtonClass =
  'inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-sage-50 hover:text-sage-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-sage-300';

export function Navbar({
  theme,
  toggleTheme,
  activeTab,
  setActiveTab,
  toggleSound,
  soundMuted,
  toggleFocusMode,
  focusMode,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeTab]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <nav className="sticky top-0 z-40 border-b border-sage-200/80 bg-white/85 backdrop-blur-md dark:border-slate-700/70 dark:bg-slate-900/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-600 text-base font-bold text-white shadow-sm">
            TS
          </div>
          <span className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Tun-anan Hub
          </span>
          <span className="hidden shrink-0 rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sage-700 sm:inline-flex dark:bg-sage-600/20 dark:text-sage-300">
            StudySpace
          </span>
        </div>

        <div className="hidden items-center gap-1 rounded-xl border border-sage-200/70 bg-sage-50/70 p-1 lg:flex dark:border-slate-700/70 dark:bg-slate-800/60">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white text-sage-700 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:bg-white/70 hover:text-sage-700 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleSound}
            className={`${iconButtonClass} hidden sm:inline-flex`}
            aria-label={soundMuted ? 'Unmute sound' : 'Mute sound'}
            aria-pressed={soundMuted}
            title={soundMuted ? 'Unmute sound' : 'Mute sound'}
          >
            {soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className={iconButtonClass}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleFocusMode}
            className={`${iconButtonClass} hidden sm:inline-flex`}
            aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
            aria-pressed={focusMode}
            title={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
          >
            {focusMode ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </button>

          <span className="mx-1 hidden h-6 w-px bg-sage-200 sm:block dark:bg-slate-700" />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`${iconButtonClass} lg:hidden`}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-sage-200/80 bg-white lg:hidden dark:border-slate-700/70 dark:bg-slate-900">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
            <div className="space-y-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.key);
                      setMobileMenuOpen(false);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-sage-100 text-sage-700 dark:bg-sage-600/20 dark:text-sage-300'
                        : 'text-slate-600 hover:bg-sage-50 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-sage-200/80 pt-3 dark:border-slate-700/70">
              <button
                type="button"
                onClick={toggleSound}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-sage-200/70 bg-sage-50/60 px-2 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-sage-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {soundMuted ? 'Unmute' : 'Mute'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-sage-200/70 bg-sage-50/60 px-2 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-sage-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                {theme === 'light' ? 'Dark mode' : 'Light mode'}
              </button>
              <button
                type="button"
                onClick={toggleFocusMode}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-sage-200/70 bg-sage-50/60 px-2 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-sage-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {focusMode ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                {focusMode ? 'Exit focus' : 'Focus mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
