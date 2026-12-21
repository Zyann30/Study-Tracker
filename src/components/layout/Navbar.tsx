import { useState } from 'react';
import {
  Sun,
  Moon,
  LayoutDashboard,
  FileText,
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
  setActiveTab: (tab: string) => void;  toggleSound: () => void;
  soundMuted: boolean;
  toggleFocusMode: () => void;
  focusMode: boolean;
}

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'notes', label: 'Notes Library', icon: FileText },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'settings', label: 'Settings', icon: Settings },
];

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

  return (
    <nav className="sticky top-0 z-40 border-b border-sage-200 bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-sage-600 flex items-center justify-center text-white font-bold text-lg">
              TS
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">
              Tun-anan Hub
            </span>
            <span className="text-xs font-medium text-sage-600 bg-sage-100 px-2 py-0.5 rounded-full uppercase tracking-tighter">
              StudySpace
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.key
                      ? 'bg-sage-100 text-sage-700'
                      : 'text-slate-600 hover:bg-sage-50 hover:text-sage-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleSound}
              className="p-2 rounded-md text-slate-600 hover:bg-sage-50 hover:text-sage-600 transition-colors"
              aria-label={soundMuted ? 'Unmute sound' : 'Mute sound'}
            >
              {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-md text-slate-600 hover:bg-sage-50 hover:text-sage-600 transition-colors"
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleFocusMode}
              className="p-2 rounded-md text-slate-600 hover:bg-sage-50 hover:text-sage-600 transition-colors"
              aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
            >
              {focusMode ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-md text-slate-600 hover:bg-sage-50"
              aria-label="Open menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden mt-2 border-t border-sage-200 pt-4 space-y-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-4 py-2 text-left rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.key
                      ? 'bg-sage-100 text-sage-700'
                      : 'text-slate-600 hover:bg-sage-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
            <div className="px-4 pt-4 space-y-2">
              <button
                onClick={toggleSound}
                className="w-full flex items-center justify-between px-3 py-2 text-left rounded-md text-sm text-slate-600 hover:bg-sage-50"
              >
                <span>{soundMuted ? 'Unmute' : 'Mute'} Sound</span>
                {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={toggleTheme}
                className="w-full flex items-center justify-between px-3 py-2 text-left rounded-md text-sm text-slate-600 hover:bg-sage-50"
              >
                <span>
                  {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                </span>
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
              <button
                onClick={toggleFocusMode}
                className="w-full flex items-center justify-between px-3 py-2 text-left rounded-md text-sm text-slate-600 hover:bg-sage-50"
              >
                <span>{focusMode ? 'Exit Focus' : 'Focus Mode'}</span>
                {focusMode ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
