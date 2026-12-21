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
} from 'lucide-react';
import type { Settings } from '@/types';

interface SettingsProps {
  settings: Settings;
  onSettingsChange: (updates: Partial<Settings>) => void;
  onExport: () => string;
  onImport: (json: string) => void;
}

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

  return (
    <section className="card flex flex-col h-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize your StudySpace experience. All data is saved locally.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Moon className="w-5 h-5 text-slate-500" /><Sun className="w-5 h-5 text-amber-500" />
            Appearance
          </h2>
          <div className="flex gap-3">
            <button
              onClick={() => onSettingsChange({ theme: 'light' })}
              className={`flex-1 py-3 rounded-lg border font-medium transition-colors ${
                settings.theme === 'light'
                  ? 'bg-sage-100 border-sage-300 text-sage-700 shadow-sm'
                  : 'border-sage-200 text-slate-600 hover:bg-sage-50 dark:border-slate-600 dark:text-slate-300'
              }`}
            >
              Light
            </button>
            <button
              onClick={() => onSettingsChange({ theme: 'dark' })}
              className={`flex-1 py-3 rounded-lg border font-medium transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-slate-800 border-slate-600 text-white shadow-sm'
                  : 'border-sage-200 text-slate-600 hover:bg-sage-50 dark:border-slate-600 dark:text-slate-300'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-slate-500" />
            Notifications
          </h2>
          <label className="flex items-center justify-between p-3 bg-sage-50 dark:bg-slate-800/50 rounded-lg border border-sage-200 dark:border-slate-700">
            <span className="text-sm text-slate-700 dark:text-slate-300">Desktop notifications on session complete</span>
            <button
              onClick={() => onSettingsChange({ desktopNotifications: !settings.desktopNotifications })}
              className={`relative inline-flex w-11 h-6 shrink-0 cursor-pointer rounded-full border-2 transition-colors ${
                settings.desktopNotifications ? 'bg-sage-600 border-sage-600' : 'bg-slate-200 border-slate-300 dark:bg-slate-700 dark:border-slate-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.desktopNotifications ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </label>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-slate-500" />
            Sound
          </h2>
          <div className="p-3 bg-sage-50 dark:bg-slate-800/50 rounded-lg border border-sage-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-700 dark:text-slate-300">Session chime volume</span>
              <span className="text-xs font-medium text-slate-500">{Math.round(settings.soundVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.soundVolume}
              onChange={(e) => onSettingsChange({ soundVolume: parseFloat(e.target.value) })}
              className="w-full accent-sage-600"
            />
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Save className="w-5 h-5 text-slate-500" />
            Pomodoro Durations (minutes)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 bg-sage-50 dark:bg-slate-800/50 rounded-lg border border-sage-200 dark:border-slate-700">
            {[
              { key: 'pomodoro' as const, label: 'Pomodoro', default: 25 },
              { key: 'shortBreak' as const, label: 'Short Break', default: 5 },
              { key: 'longBreak' as const, label: 'Long Break', default: 15 },
            ].map((d) => (
              <div key={d.key} className="flex flex-col items-center gap-1">
                <span className="text-xs text-slate-500">{d.label}</span>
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
                  className="w-16 text-center input"
                />
                <span className="text-[10px] text-slate-400">min</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-sage-200 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Download className="w-5 h-5 text-slate-500" />
            Data Backup & Portability
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Export your notes, tasks, and timer data to a JSON file. Import it on another device to restore everything.
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="btn-outline px-4"
            >
              <Download className="w-4 h-4 mr-2" /> Export All Data
            </button>
            <div className="relative flex-1">
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="sr-only"
              />
              <label
                className="flex items-center justify-center px-4 py-2 rounded-lg border-2 border-dashed border-sage-200 bg-sage-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-sage-100 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import Backup
              </label>
              <input type="file" accept=".json" onChange={handleImport} className="sr-only" />
            </div>
          </div>
          {importStatus === 'success' && (
            <div className="mt-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 text-green-700 dark:text-green-300 text-sm">
              Backup imported successfully!
            </div>
          )}
          {importStatus === 'error' && (
            <div className="mt-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 mr-2 inline" />
              Failed to import backup. Invalid file.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
