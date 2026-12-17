import React from 'react';
import {
  TrendingUp,
  ShieldAlert,
  Sparkles,
  CalendarClock,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Plus,
} from 'lucide-react';
import { AlertBanner } from './AlertBanner';
import { TodayLogger } from './TodayLogger';
import { getCountdownLabel, formatShortDate } from '../utils/dateUtils';

export function DashboardView({
  state,
  subjectStatsMap,
  examAnalyses,
  onMarkSlot,
  onMarkAllDayPresent,
  onLogExtra,
  onDeleteLog,
  onNavigate,
  onOpenSubjects,
  onSimulateSubject,
  onOpenExam,
  onSendBrowserAlert,
  onResetDemo,
}) {
  const { subjects, timetable, logs, globalThreshold } = state;

  const allStats = subjects.map((s) => ({
    subject: s,
    stats: subjectStatsMap[s.id],
  }));

  const totalAttended = allStats.reduce((sum, item) => sum + item.stats.attended, 0);
  const totalHeld = allStats.reduce((sum, item) => sum + item.stats.totalHeld, 0);
  const overallPct = totalHeld === 0 ? null : (totalAttended / totalHeld) * 100;

  const atRiskItems = allStats.filter((item) => item.stats.status === 'danger');
  const borderlineItems = allStats.filter((item) => item.stats.status === 'warning');
  const eligibleCount = allStats.filter((item) => item.stats.isMeetingTarget).length;
  const totalSafeSkips = allStats.reduce((sum, item) => sum + item.stats.safeSkips, 0);

  const activeExamAlerts = examAnalyses.filter((e) => e.isIn7DayWindow);
  const upcomingExams = examAnalyses.filter((e) => !e.isPast).slice(0, 3);

  const sortedWatchlist = [...allStats].sort((a, b) => {
    const pa = a.stats.percentage ?? 101;
    const pb = b.stats.percentage ?? 101;
    return pa - pb;
  });

  if (subjects.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-ink">Welcome to AttendGuard</h2>
        <p className="text-sm text-muted max-w-md mx-auto">
          Your workspace is currently blank. Add your subjects and weekly timetable to start tracking attendance and 7-day pre-exam countdowns, or load the sample semester to explore immediately.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onOpenSubjects('all')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-bold hover:bg-accent-hover cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add First Subject
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface border border-line text-ink text-sm font-bold hover:border-line-strong cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-accent" />
            Load Demo Semester
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            Attendance Command Center
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Calm, real-time subject health, one-tap logging, and automated 7-day exam alerts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-surface border border-line text-ink hover:border-line-strong hover:bg-surface-hover cursor-pointer"
          >
            Simulate Safe Skips
          </button>
          <button
            type="button"
            onClick={() => onOpenSubjects('all')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-accent text-white hover:bg-accent-hover shadow-xs cursor-pointer"
          >
            Manage Subjects
          </button>
        </div>
      </div>

      {/* 7-Day Exam Alert Banner */}
      <AlertBanner
        activeExamAlerts={activeExamAlerts}
        onOpenExam={onOpenExam}
        onSendBrowserAlert={onSendBrowserAlert}
      />

      {/* 4 Interactive KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Overall Attendance */}
        <button
          type="button"
          onClick={() => onOpenSubjects('all')}
          className="card-calm card-interactive rounded-2xl p-4 text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Overall Attendance</span>
            <span className="flex items-center gap-1 text-accent">
              <TrendingUp className="w-4 h-4" />
              <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-ink mt-2 tabular-nums">
            {overallPct === null ? '—' : `${overallPct.toFixed(1)}%`}
          </p>
          <p className="text-xs text-muted mt-1">
            {totalAttended} / {totalHeld} classes • Target {globalThreshold}%
          </p>
        </button>

        {/* Eligibility Health */}
        <button
          type="button"
          onClick={() => onOpenSubjects(atRiskItems.length > 0 ? 'danger' : 'all')}
          className="card-calm card-interactive rounded-2xl p-4 text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Eligibility Status</span>
            <span
              className={`flex items-center gap-1 ${
                atRiskItems.length > 0 ? 'text-danger' : 'text-safe'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-ink mt-2 tabular-nums">
            {eligibleCount}/{subjects.length}
            <span className="text-sm font-sans font-semibold text-muted ml-1">eligible</span>
          </p>
          <p className="text-xs mt-1">
            {atRiskItems.length > 0 ? (
              <span className="font-semibold text-danger">
                {atRiskItems.length} below target
                {borderlineItems.length > 0 ? `, ${borderlineItems.length} borderline` : ''}
              </span>
            ) : (
              <span className="font-semibold text-safe">All subjects meeting target</span>
            )}
          </p>
        </button>

        {/* Safe Skip Buffer */}
        <button
          type="button"
          onClick={() => onNavigate('calculator')}
          className="card-calm card-interactive rounded-2xl p-4 text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Safe Leaves Buffer</span>
            <span className="flex items-center gap-1 text-safe">
              <Sparkles className="w-4 h-4" />
              <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-ink mt-2 tabular-nums">
            {totalSafeSkips}
            <span className="text-sm font-sans font-semibold text-muted ml-1">classes</span>
          </p>
          <p className="text-xs text-muted mt-1">Tap to simulate safe skips</p>
        </button>

        {/* 7-Day Exam Alerts */}
        <button
          type="button"
          onClick={() => onOpenExam(activeExamAlerts[0]?.exam.id || null)}
          className="card-calm card-interactive rounded-2xl p-4 text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">7-Day Exam Alerts</span>
            <span
              className={`flex items-center gap-1 ${
                activeExamAlerts.length > 0 ? 'text-warn' : 'text-faint'
              }`}
            >
              <CalendarClock className="w-4 h-4" />
              <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-ink mt-2 tabular-nums">
            {activeExamAlerts.length}
            <span className="text-sm font-sans font-semibold text-muted ml-1">active</span>
          </p>
          <p className="text-xs text-muted mt-1 truncate">
            {upcomingExams.length > 0
              ? `Next: ${upcomingExams[0].subject.code} (${getCountdownLabel(upcomingExams[0].daysUntil)})`
              : 'No upcoming exams'}
          </p>
        </button>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: One-Tap Attendance Logger */}
        <div className="xl:col-span-7">
          <TodayLogger
            subjects={subjects}
            subjectStatsMap={subjectStatsMap}
            timetable={timetable}
            logs={logs}
            onMarkSlot={onMarkSlot}
            onMarkAllDayPresent={onMarkAllDayPresent}
            onLogExtra={onLogExtra}
            onDeleteLog={onDeleteLog}
            onOpenTimetable={() => onNavigate('timetable')}
            onSimulateSubject={onSimulateSubject}
          />
        </div>

        {/* Right: Watchlist + Upcoming Exams */}
        <div className="xl:col-span-5 space-y-6">
          {/* Subject Status Watchlist */}
          <section className="card-calm rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-ink">Subject Health Watchlist</h3>
                <p className="text-xs text-muted">Tap any course to simulate skips/recovery</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenSubjects('all')}
                className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:text-accent-hover cursor-pointer"
              >
                All Subjects
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-line">
              {sortedWatchlist.map(({ subject, stats }) => {
                const barColor =
                  stats.status === 'danger'
                    ? 'bg-danger'
                    : stats.status === 'warning'
                    ? 'bg-warn'
                    : stats.status === 'safe'
                    ? 'bg-safe'
                    : 'bg-faint';

                return (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => onSimulateSubject(subject.id)}
                    className="w-full text-left px-5 py-3.5 hover:bg-surface-hover transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: subject.color }}
                          />
                          <span className="text-xs font-mono font-bold text-muted">
                            {subject.code}
                          </span>
                          <span className="text-xs font-bold text-ink group-hover:text-accent transition-colors truncate">
                            {subject.name}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`text-sm font-mono font-bold tabular-nums ${
                          stats.status === 'danger'
                            ? 'text-danger'
                            : stats.status === 'warning'
                            ? 'text-warn'
                            : 'text-safe'
                        }`}
                      >
                        {stats.percentage === null ? '—' : `${stats.percentage.toFixed(1)}%`}
                      </span>
                    </div>

                    {/* Progress bar with target marker */}
                    <div className="relative h-2 bg-surface-soft rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${Math.min(100, stats.percentage ?? 0)}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-ink/40"
                        style={{ left: `${stats.threshold}%` }}
                        title={`Target: ${stats.threshold}%`}
                      />
                    </div>

                    <div className="flex items-center justify-between mt-1.5 text-[11px]">
                      <span className="text-muted font-mono">
                        {stats.attended}/{stats.totalHeld} attended
                      </span>
                      {stats.status === 'danger' ? (
                        <span className="font-bold text-danger">
                          Attend next {stats.classesToRecover} to reach {stats.threshold}%
                        </span>
                      ) : stats.percentage === null ? (
                        <span className="text-faint">No classes logged yet</span>
                      ) : stats.safeSkips === 0 ? (
                        <span className="font-bold text-warn">
                          Borderline • 0 skips left
                        </span>
                      ) : (
                        <span className="font-semibold text-safe">
                          Can safely skip {stats.safeSkips}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Upcoming Exam Countdown Preview */}
          <section className="card-calm rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-ink">Upcoming Exam Countdown</h3>
                <p className="text-xs text-muted">Syllabus check-ins &amp; eligibility</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenExam(null)}
                className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:text-accent-hover cursor-pointer"
              >
                Full Planner
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {upcomingExams.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted">
                No upcoming exams scheduled. Add one in the 7-Day Exams tab.
              </div>
            ) : (
              <div className="divide-y divide-line">
                {upcomingExams.map((item) => (
                  <button
                    key={item.exam.id}
                    type="button"
                    onClick={() => onOpenExam(item.exam.id)}
                    className="w-full text-left px-5 py-3.5 hover:bg-surface-hover transition-colors group cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              item.isIn7DayWindow
                                ? 'bg-warn-soft text-warn border border-warn-border'
                                : 'bg-surface-soft text-muted'
                            }`}
                          >
                            {getCountdownLabel(item.daysUntil)}
                          </span>
                          <span className="text-[11px] text-faint">
                            {formatShortDate(item.exam.examDate)}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-ink group-hover:text-accent transition-colors mt-1 truncate">
                          {item.subject.code} — {item.exam.title}
                        </p>
                      </div>

                      {item.isEligibleNow ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-safe-soft text-safe shrink-0">
                          <CheckCircle2 className="w-3 h-3" />
                          Eligible
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-danger-soft text-danger shrink-0">
                          <AlertCircle className="w-3 h-3" />
                          Shortage
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-surface-soft rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-full transition-all"
                          style={{ width: `${item.syllabusPercent}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-muted">
                        {item.syllabusCompleted}/{item.syllabusTotal} topics
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
