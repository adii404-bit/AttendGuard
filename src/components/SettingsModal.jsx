import React, { useState, useRef } from 'react';
import {
  X,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  BellRing,
  CheckCircle2,
  Sun,
  Moon,
  Monitor,
  Check,
} from 'lucide-react';

export function SettingsModal({
  state,
  themePreference,
  onChangeTheme,
  onClose,
  onUpdateSettings,
  onResetDemo,
  onClearAll,
  onImportJson,
  onSendBrowserAlert,
}) {
  const [studentName, setStudentName] = useState(state.studentName);
  const [semester, setSemester] = useState(state.semester);
  const [globalThreshold, setGlobalThreshold] = useState(state.globalThreshold);
  const [applyToAll, setApplyToAll] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [alertSent, setAlertSent] = useState(false);
  const fileInputRef = useRef(null);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateSettings({
      studentName: studentName.trim() || 'Student',
      semester: semester.trim() || 'Current Semester',
      globalThreshold: Math.min(100, Math.max(1, Number(globalThreshold) || 75)),
      applyThresholdToAll: applyToAll,
    });
    setStatusMessage('Settings saved!');
    setTimeout(() => onClose(), 380);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendguard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Backup JSON downloaded.');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImportJson(String(reader.result));
        setStatusMessage('Backup imported successfully!');
      } catch (err) {
        setStatusMessage(err.message || 'Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleTriggerAlert = async () => {
    await onSendBrowserAlert();
    setAlertSent(true);
    setTimeout(() => setAlertSent(false), 2000);
  };

  const THEME_OPTIONS = [
    { id: 'light', label: 'Warm Light', icon: Sun },
    { id: 'dark', label: 'Calm Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 animate-soft-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card-calm rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="px-5 py-4 border-b border-line flex items-center justify-between sticky top-0 bg-surface z-10">
          <div>
            <h3 className="text-base font-bold text-ink">
              AttendGuard Settings &amp; Data
            </h3>
            <p className="text-xs text-muted">
              Local-first storage — all data stays private in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-5">
          {statusMessage && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-safe-soft border border-safe-border text-safe text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              {statusMessage}
            </div>
          )}

          {/* Appearance Theme Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-ink">Appearance</label>
            <div className="grid grid-cols-3 gap-2">
              {THEME_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTheme(opt.id)}
                    className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-accent-soft border-accent text-accent ring-1 ring-accent'
                        : 'bg-surface-soft border-line text-muted hover:text-ink hover:border-line-strong'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Student Name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1">
                Semester / Program
              </label>
              <input
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-sm"
              />
            </div>
          </div>

          <div className="bg-surface-soft rounded-xl p-4 border border-line space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-ink">
                Mandatory Minimum Attendance Threshold
              </label>
              <span className="font-mono text-sm font-bold text-accent">
                {globalThreshold}%
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              value={globalThreshold}
              onChange={(e) => setGlobalThreshold(Number(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
            <label className="flex items-center gap-2 text-xs text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={applyToAll}
                onChange={(e) => setApplyToAll(e.target.checked)}
                className="rounded border-line accent-[var(--accent)]"
              />
              Apply {globalThreshold}% target to all existing subjects
            </label>
          </div>

          {/* Alerts */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-line bg-surface-soft/50">
            <div>
              <p className="text-xs font-bold text-ink">Browser 7-Day Exam Alerts</p>
              <p className="text-[11px] text-muted">
                Send desktop/mobile notifications for active pre-exam reminders.
              </p>
            </div>
            <button
              type="button"
              onClick={handleTriggerAlert}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-warn-soft text-warn border border-warn-border text-xs font-bold hover:brightness-95 cursor-pointer shrink-0"
            >
              {alertSent ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Sent
                </>
              ) : (
                <>
                  <BellRing className="w-3.5 h-3.5" />
                  Trigger Alert
                </>
              )}
            </button>
          </div>

          {/* Backup & Demo Controls */}
          <div className="space-y-2.5 pt-2 border-t border-line">
            <p className="text-xs font-bold uppercase tracking-wider text-faint">
              Backup &amp; Demo Workspace
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-line bg-surface text-xs font-bold text-ink hover:bg-surface-hover cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-line bg-surface text-xs font-bold text-ink hover:bg-surface-hover cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setStatusMessage('Demo semester restored!');
                  setTimeout(() => onClose(), 350);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-accent-soft text-accent border border-line text-xs font-bold hover:brightness-95 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Data
              </button>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Clear all subjects, timetable, logs, and exams to start completely fresh?'
                    )
                  ) {
                    onClearAll();
                    onClose();
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-danger-soft text-danger border border-danger-border text-xs font-bold hover:brightness-95 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear &amp; Start Blank
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-accent text-white hover:bg-accent-hover cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
