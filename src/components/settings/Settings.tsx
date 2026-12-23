import { useState, useCallback } from 'react';
import {
  Moon,
  Sun,
  Bell,
  Volume2,
  AlertCircle,
  Check,
  Download,
  Upload,
  Save,
  Palette,
  Timer,
  Coffee,
  Mountain,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type { AccentTheme, Settings } from '@/types';
import { Panel } from '@/components/layout/GridShell';
import { PageHeader } from '@/components/layout/PageHeader';

interface SettingsProps {
  settings: Settings;
  onSettingsChange: (updates: Partial<Settings>) => void;
  onExport: () => string;
  onImport: (json: string) => boolean | void;
}

const ACCENTS: { value: AccentTheme; label: string; color: string }[] = [
  { value: 'sage', label: 'Sage', color: '#6b8a78' },
  { value: 'ocean', label: 'Ocean', color: '#397086' },
  { value: 'lavender', label: 'Lavender', color: '#7755a1' },
  { value: 'rose', label: 'Rose', color: '#ab4356' },
  { value: 'amber', label: 'Amber', color: '#a96c2d' },
];

const DURATION_FIELDS = [
  { key: 'pomodoro' as const, label: 'Pomodoro', hint: 'Deep focus', icon: Timer },
  { key: 'shortBreak' as const, label: 'Short Break', hint: 'Quick rest', icon: Coffee },
  { key: 'longBreak' as const, label: 'Long Break', hint: 'Full recharge', icon: Mountain },
];

const THEME_OPTIONS = [
  { value: 'light' as const, label: 'Light', hint: 'Bright and airy', icon: Sun },
  { value: 'dark' as const, label: 'Dark', hint: 'Easy on the eyes', icon: Moon },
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
          const ok = onImport(json);
          setImportStatus(ok === false ? 'error' : 'success');
        } catch {
          setImportStatus('error');
        }
      };
      reader.readAsText(file);
    },
    [onImport]
  );

  return (
    <>
      <PageHeader
        eyebrow="Preferences"
        eyebrowIcon={SlidersHorizontal}
        title="Settings"
        description="Customize your StudySpace experience. All data is saved locally on this device."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-sage-50/70 px-3 py-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
            <Save className="h-3.5 w-3.5 text-sage-600 dark:text-sage-400" />
            Saved in this browser
          </span>
        }
      />

      <Panel lgSpan={7} className="flex flex-col">
        <div className="mb-5 flex items-center gap-3">
          <span className="icon-tile">
            <Palette className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Appearance</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Theme and accent color for your workspace
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {THEME_OPTIONS.map((option) => {
            const isActive = settings.theme === option.value;
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSettingsChange({ theme: option.value })}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2 ${
                  isActive
                    ? 'border-sage-400 bg-sage-50 shadow-sm dark:border-sage-500/60 dark:bg-sage-600/15'
                    : 'border-sage-200 bg-white hover:border-sage-300 hover:bg-sage-50 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-slate-600 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-sm ${
                    isActive
                      ? 'bg-sage-600 text-white'
                      : 'bg-white text-slate-500 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                    {option.label}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {option.hint}
                  </span>
                </span>
                {isActive && <Check className="h-4 w-4 shrink-0 text-sage-600 dark:text-sage-400" />}
              </button>
            );
          })}
        </div>

        <div className="mt-5 border-t border-sage-100 pt-5 dark:border-slate-700/70">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Accent color
          </h3>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((accent) => {
              const isActive = settings.accent === accent.value;
              return (
                <button
                  key={accent.value}
                  type="button"
                  onClick={() => onSettingsChange({ accent: accent.value })}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2 ${
                    isActive
                      ? 'border-sage-400 bg-white text-slate-900 shadow-sm dark:border-sage-500/70 dark:bg-slate-800 dark:text-white'
                      : 'border-sage-200 bg-white text-slate-600 hover:border-sage-300 hover:bg-sage-50 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full ring-1 ring-black/10 dark:ring-white/15"
                    style={{ backgroundColor: accent.color }}
                  >
                    {isActive && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                  </span>
                  {accent.label}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Applies to buttons, highlights, and timer accents across the app.
          </p>
        </div>
      </Panel>

      <Panel lgSpan={5} className="flex flex-col">
        <div className="mb-5 flex items-center gap-3">
          <span className="icon-tile">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Alerts &amp; Sound</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chimes and notifications when a session ends
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-sage-100 bg-sage-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
            <div className="flex min-w-0 items-start gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sage-600 shadow-sm dark:bg-slate-700 dark:text-sage-300">
                <Bell className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Desktop notifications
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Notify when a session completes
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.desktopNotifications}
              aria-label="Desktop notifications on session complete"
              onClick={() => onSettingsChange({ desktopNotifications: !settings.desktopNotifications })}
              className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2 ${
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

          <div className="rounded-xl border border-sage-100 bg-sage-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sage-600 shadow-sm dark:bg-slate-700 dark:text-sage-300">
                  <Volume2 className="h-3.5 w-3.5" />
                </span>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Session chime volume
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-sage-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-sage-700 dark:bg-sage-600/20 dark:text-sage-300">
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
            <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-400 dark:text-slate-500">
              <span>Muted</span>
              <span>Loud</span>
            </div>
          </div>
        </div>
      </Panel>

      <Panel lgSpan={7} className="flex flex-col">
        <div className="mb-5 flex items-center gap-3">
          <span className="icon-tile">
            <Timer className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Pomodoro Durations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Session lengths in minutes (1 to 120)
            </p>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          {DURATION_FIELDS.map((field) => {
            const Icon = field.icon;
            return (
              <label
                key={field.key}
                className="flex flex-col gap-2.5 rounded-xl border border-sage-100 bg-sage-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-800/50"
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sage-600 shadow-sm dark:bg-slate-700 dark:text-sage-300">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {field.label}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      {field.hint}
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={settings.customDurations[field.key]}
                    onChange={(e) => {
                      const val = Math.min(120, Math.max(1, parseInt(e.target.value) || 1));
                      onSettingsChange({
                        customDurations: { ...settings.customDurations, [field.key]: val },
                      });
                    }}
                    className="input w-20 text-center font-mono font-semibold tabular-nums"
                  />
                  <span className="text-xs text-slate-400 dark:text-slate-500">min</span>
                </span>
              </label>
            );
          })}
        </div>
      </Panel>

      <Panel lgSpan={5} className="flex flex-col">
        <div className="mb-5 flex items-center gap-3">
          <span className="icon-tile">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Data Backup</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Move your notes, tasks, and timer data between devices
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-sage-100 bg-sage-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
            Export everything to a JSON file, then import it on another device to restore your
            workspace.
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button type="button" onClick={handleExport} className="btn-outline h-10 flex-1">
              <Download className="mr-2 h-4 w-4" /> Export All Data
            </button>
            <label
              htmlFor="import-backup"
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg border border-dashed border-sage-300 bg-white px-4 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:border-sage-400 hover:bg-sage-50 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800"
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
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs font-medium text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Backup imported successfully!
            </div>
          )}
          {importStatus === 'error' && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Failed to import backup. Invalid file.
            </div>
          )}
        </div>
      </Panel>
    </>
  );
}
