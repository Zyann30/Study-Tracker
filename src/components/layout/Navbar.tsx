import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  ListChecks,
  BarChart3,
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
];

export function Navbar({
  _theme,
  _toggleTheme,
  activeTab,
  setActiveTab,
  _toggleSound,
  _soundMuted,
  _toggleFocusMode,
  _focusMode,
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
    <nav className="ds-topbar">
      <div className="ds-brand-group">
        <div className="ds-brand-avatar" aria-hidden="true">
          TS
        </div>
        <span className="ds-brand-name">Tun-anan Hub</span>
        <span className="ds-brand-badge">STUDYSPACE</span>
      </div>

      <nav className="ds-nav-tabs" aria-label="Primary navigation">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`ds-nav-tab ${isActive ? 'is-active' : ''}`}
            >
              <Icon className="mr-1.5 h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div className="ds-topbar-right">
        <button
          className="ds-settings-link"
          type="button"
          onClick={() => setActiveTab('settings')}
          aria-label="Settings"
        >
          Settings
        </button>
        <div className="ds-status-dots" aria-hidden="true">
          <span className="ds-status-dot" />
          <span className="ds-status-dot" />
          <span className="ds-status-dot" />
          <span className="ds-status-dot" />
        </div>
      </div>
    </nav>
  );
}