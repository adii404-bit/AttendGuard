import React from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  BookOpen,
  Calculator,
  CalendarClock,
  CalendarDays,
  Settings,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'subjects', label: 'Subjects', shortLabel: 'Subjects', icon: BookOpen },
  { id: 'calculator', label: 'Safe-Skip Calc', shortLabel: 'Calc', icon: Calculator },
  { id: 'exams', label: '7-Day Exams', shortLabel: 'Exams', icon: CalendarClock },
  { id: 'timetable', label: 'Timetable', shortLabel: 'Schedule', icon: CalendarDays },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  onOpenSettings,
  atRiskCount,
  activeExamAlertsCount,
  studentName,
  semester,
  isDemoMode,
  isDark,
  onToggleTheme,
}) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-surface border-r border-line z-30 transition-colors duration-300">
        {/* Brand */}
        <div className="px-5 py-5 border-b border-line flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
            title="Return to Dashboard"
          >
            <div className="w-10 h-10 rounded-xl bg-accent text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold tracking-tight text-ink leading-tight truncate">
                AttendGuard
              </h1>
              <p className="text-[11px] font-medium text-muted truncate">
                Attendance &amp; Exam Planner
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Warm Light Mode' : 'Switch to Calm Dark Mode'}
            aria-label={isDark ? 'Switch to Warm Light Mode' : 'Switch to Calm Dark Mode'}
            className="p-2 rounded-xl border border-line bg-surface-soft text-muted hover:text-ink hover:border-line-strong cursor-pointer shrink-0"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-warn" />
            ) : (
              <Moon className="w-4 h-4 text-accent" />
            )}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge =
              item.id === 'subjects' && atRiskCount > 0
                ? { value: atRiskCount, cls: 'bg-danger-soft text-danger border border-danger-border' }
                : item.id === 'exams' && activeExamAlertsCount > 0
                ? { value: activeExamAlertsCount, cls: 'bg-warn-soft text-warn border border-warn-border' }
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                  isActive
                    ? 'bg-accent-soft text-accent shadow-xs'
                    : 'text-muted hover:bg-surface-hover hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-[18px] h-[18px] ${
                      isActive ? 'text-accent' : 'text-faint'
                    }`}
                  />
                  {item.label}
                </span>
                {badge && (
                  <span
                    className={`px-2 py-0.5 text-[11px] font-mono font-bold rounded-full ${badge.cls}`}
                  >
                    {badge.value}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Student Profile + Settings */}
        <div className="p-3 border-t border-line space-y-2">
          {isDemoMode && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-accent-soft/80 border border-line text-accent text-xs font-semibold hover:brightness-95 dark:hover:brightness-110 cursor-pointer"
              title="Open Settings to reset or start fresh"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Sample Semester</span>
              </span>
              <span className="text-[10px] font-bold opacity-80 shrink-0">Manage</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-surface-soft border border-line hover:border-line-strong text-left cursor-pointer group"
            title="Settings & Data Controls"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink truncate">{studentName}</p>
              <p className="text-[11px] text-muted truncate">{semester}</p>
            </div>
            <span className="p-1.5 rounded-lg text-muted group-hover:text-accent group-hover:bg-surface transition-colors shrink-0">
              <Settings className="w-4 h-4" />
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-line px-4 py-3 flex items-center justify-between transition-colors">
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-ink leading-none">
              AttendGuard
            </h1>
            <p className="text-[10px] font-medium text-muted">Attendance &amp; Exam Planner</p>
          </div>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl bg-surface-soft border border-line text-muted hover:text-ink cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-warn" />
            ) : (
              <Moon className="w-4 h-4 text-accent" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-surface-soft border border-line text-ink hover:border-line-strong cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            Settings
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-t border-line px-2 py-1.5 flex items-center justify-around transition-colors">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const hasDot =
            (item.id === 'subjects' && atRiskCount > 0) ||
            (item.id === 'exams' && activeExamAlertsCount > 0);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer ${
                isActive ? 'text-accent bg-accent-soft' : 'text-muted'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.shortLabel}</span>
              {hasDot && (
                <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-danger ring-2 ring-surface" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
