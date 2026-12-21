import { useState, useCallback } from 'react';
import {
  Moon,
  Sun,
  Bell,
  Volume2,
  AlertCircle,
  Download,
  Upload,
  Save,
  Palette,
} from 'lucide-react';
import type { AccentTheme, Settings } from '@/types';

interface SettingsProps {
  settings: Settings;
  onSettingsChange: (updates: Partial<Settings>) => void;
  onExport: () => string;
  onImport: (json: string) => void;
}

const sectionTitleClass =
  'mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white';

const ACCENTS: { value: AccentTheme; label: string; color: string }[] = [
  { value: 'sage', label: 'Sage', color: '#6b8a78' },
  { value: 'ocean', label: 'Ocean', color: '#397086' },
  { value: 'lavender', label: 'Lavender', color: '#7755a1' },
  { value: 'rose', label: 'Rose', color: '#ab4356' },
  { value: 'amber', label: 'Amber', color: '#a96c2d' },
];

export function SettingsPage({
  settings,
  onSettingsChange,
  onExport,
  onImport,
}: SettingsProps) {
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleExport = useCallback(() => {
    const json = onExport();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyspace-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }, [onExport]);

  const handleImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setImportStatus('idle');
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const json = ev.target?.result as string;
          onImport(json);
          setImportStatus('success');
        } catch {
          setImportStatus('error');
        }
      };
      reader.readAsText(file);
    },
    [onImport]
  );

  const optionBaseClass =
    'inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2';

  return (
    <section className="card flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize your StudySpace experience. All data is saved locally.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className={sectionTitleClass}>
            <Moon className="h-4 w-4 text-sage-600 dark:text-sage-400" />
            Appearance
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onSettingsChange({ theme: 'light' })}
              className={`${optionBaseClass} ${
                settings.theme === 'light'
                  ? 'border-sage-300 bg-sage-100 text-sage-800 shadow-sm dark:border-sage-600/60 dark:bg-sage-600/20 dark:text-sage-200'
                  : 'border-sage-200 bg-white text-slate-600 hover:bg-sage-50 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Sun className="h-4 w-4" /> Light
            </button>
            <button
              type="button"
              onClick={() => onSettingsChange({ theme: 'dark' })}
              className={`${optionBaseClass} ${
                settings.theme === 'dark'
                  ? 'border-slate-600 bg-slate-800 text-white shadow-sm'
                  : 'border-sage-200 bg-white text-slate-600 hover:bg-sage-50 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Moon className="h-4 w-4" /> Dark
            </button>
          </div>
        </div>

        <div>
          <h2 className={sectionTitleClass}>
            <Palette className="h-4 w-4 text-sage-600 dark:text-sage-400" />
            Accent color
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {ACCENTS.map((accent) => {
              const isActive = settings.accent === accent.value;
              return (
                <button
                  key={accent.value}
                  type="button"
                  onClick={() => onSettingsChange({ accent: accent.value })}
                  aria-pressed={isActive}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2 ${
                    isActive
                      ? 'border-sage-400 bg-sage-50 text-slate-900 shadow-sm dark:border-sage-500/60 dark:bg-sage-600/15 dark:text-white'
                      : 'border-sage-200 bg-white text-slate-600 hover:bg-sage-50 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded-full border border-black/10 shadow-sm"
                    style={{ backgroundColor: accent.color }}
                  />
                  {accent.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Applies to buttons, highlights, and timer accents across the app.
          </p>
        </div>

        <div>
          <h2 className={sectionTitleClass}>
            <Bell className="h-4 w-4 text-sage-600 dark:text-sage-400" />
            Notifications
          </h2>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-sage-200 bg-sage-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/50">
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Desktop notifications on session complete
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.desktopNotifications}
              aria-label="Desktop notifications on session complete"
              onClick={() => onSettingsChange({ desktopNotifications: !settings.desktopNotifications })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 transition-colors ${
                settings.desktopNotifications
                  ? 'border-sage-600 bg-sage-600'
                  : 'border-slate-300 bg-slate-200 dark:border-slate-600 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                  settings.desktopNotifications ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div>
          <h2 className={sectionTitleClass}>
            <Volume2 className="h-4 w-4 text-sage-600 dark:text-sage-400" />
            Sound
          </h2>
          <div className="rounded-xl border border-sage-200 bg-sage-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/50">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-slate-700 dark:text-slate-300">Session chime volume</span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {Math.round(settings.soundVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.soundVolume}
              onChange={(e) => onSettingsChange({ soundVolume: parseFloat(e.target.value) })}
              aria-label="Session chime volume"
              className="w-full accent-sage-600"
            />
          </div>
        </div>

        <div>
          <h2 className={sectionTitleClass}>
            <Save className="h-4 w-4 text-sage-600 dark:text-sage-400" />
            Pomodoro Durations (minutes)
          </h2>
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-sage-200 bg-sage-50/60 p-4 sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-800/50">
            {[
              { key: 'pomodoro' as const, label: 'Pomodoro' },
              { key: 'shortBreak' as const, label: 'Short Break' },
              { key: 'longBreak' as const, label: 'Long Break' },
            ].map((d) => (
              <label key={d.key} className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{d.label}</span>
                <span className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={settings.customDurations[d.key]}
                    onChange={(e) => {
                      const val = Math.min(120, Math.max(1, parseInt(e.target.value) || 1));
                      onSettingsChange({
                        customDurations: { ...settings.customDurations, [d.key]: val },
                      });
                    }}
                    className="input w-20 text-center"
                  />
                  <span className="text-xs text-slate-400 dark:text-slate-500">min</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-sage-200 pt-6 dark:border-slate-700">
          <h2 className={sectionTitleClass}>
            <Download className="h-4 w-4 text-sage-600 dark:text-sage-400" />
            Data Backup &amp; Portability
          </h2>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            Export your notes, tasks, and timer data to a JSON file. Import it on another device to restore everything.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={handleExport} className="btn-outline h-10">
              <Download className="mr-2 h-4 w-4" /> Export All Data
            </button>
            <label
              htmlFor="import-backup"
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-dashed border-sage-300 bg-sage-50/70 px-4 text-sm font-medium text-slate-600 transition-colors hover:bg-sage-100 dark:border-slate-600 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Upload className="mr-2 h-4 w-4" />
              Import Backup
            </label>
            <input
              id="import-backup"
              type="file"
              accept=".json"
              onChange={handleImport}
              className="sr-only"
            />
          </div>
          {importStatus === 'success' && (
            <div className="mt-3 rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300">
              Backup imported successfully!
            </div>
          )}
          {importStatus === 'error' && (
            <div className="mt-3 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
              <AlertCircle className="mr-2 inline h-4 w-4" />
              Failed to import backup. Invalid file.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
