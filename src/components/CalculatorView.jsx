import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  RotateCcw,
  CalendarClock,
  ArrowRight,
  Minus,
  Plus,
  Zap,
} from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import { simulateAttendance, calculateAttendanceStats } from '../utils/attendanceMath';
import { formatShortDate, getCountdownLabel } from '../utils/dateUtils';

export function CalculatorView({
  subjects,
  subjectStatsMap,
  examAnalyses,
  globalThreshold,
  initialSubjectId = null,
  onOpenExam,
  onNotify,
}) {
  const [mode, setMode] = useState(subjects.length > 0 ? 'subject' : 'custom');
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    initialSubjectId || subjects[0]?.id || ''
  );
  const [customAttended, setCustomAttended] = useState(14);
  const [customAbsent, setCustomAbsent] = useState(6);

  const [futurePresent, setFuturePresent] = useState(0);
  const [futureAbsent, setFutureAbsent] = useState(0);
  const [targetThreshold, setTargetThreshold] = useState(globalThreshold || 75);

  useEffect(() => {
    if (initialSubjectId && subjects.some((s) => s.id === initialSubjectId)) {
      setMode('subject');
      setSelectedSubjectId(initialSubjectId);
      setFuturePresent(0);
      setFutureAbsent(0);
    }
  }, [initialSubjectId, subjects]);

  useEffect(() => {
    if (mode === 'subject' && selectedSubjectId) {
      const sub = subjects.find((s) => s.id === selectedSubjectId);
      if (sub) {
        setTargetThreshold(sub.targetThreshold ?? globalThreshold);
      } else if (subjects.length > 0) {
        setSelectedSubjectId(subjects[0].id);
      }
    }
  }, [mode, selectedSubjectId, subjects, globalThreshold]);

  const activeSubject =
    mode === 'subject' ? subjects.find((s) => s.id === selectedSubjectId) : null;
  const activeStats = activeSubject ? subjectStatsMap[activeSubject.id] : null;

  const baseAttended =
    mode === 'subject' && activeStats
      ? activeStats.attended
      : Number(customAttended) || 0;
  const baseAbsent =
    mode === 'subject' && activeStats
      ? activeStats.absent
      : Number(customAbsent) || 0;

  const { current, simulated, delta } = simulateAttendance(
    baseAttended,
    baseAbsent,
    futurePresent,
    futureAbsent,
    targetThreshold
  );

  const subjectNextExam =
    mode === 'subject' && activeSubject
      ? examAnalyses.find((e) => e.subject.id === activeSubject.id && !e.isPast)
      : null;

  const scenarioRows = [
    { label: 'Attend next 1 class', p: 1, a: 0 },
    { label: 'Attend next 3 classes', p: 3, a: 0 },
    { label: 'Attend next 5 classes', p: 5, a: 0 },
    { label: 'Skip next 1 class', p: 0, a: 1 },
    { label: 'Skip next 2 classes', p: 0, a: 2 },
    { label: 'Skip next 3 classes', p: 0, a: 3 },
  ].map((row) => ({
    ...row,
    result: calculateAttendanceStats(
      baseAttended + row.p,
      baseAbsent + row.a,
      0,
      targetThreshold
    ),
  }));

  const applyScenario = (p, a, label) => {
    setFuturePresent(p);
    setFutureAbsent(a);
    if (onNotify) onNotify(`Simulated: ${label}`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            Safe-Skip &amp; Recovery Calculator
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Forecast your exact attendance percentage before skipping a class or plan your recovery streak.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-surface-soft border border-line p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('subject')}
            disabled={subjects.length === 0}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'subject'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink disabled:opacity-40'
            }`}
          >
            My Subjects
          </button>
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'custom'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Custom Numbers
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-6 card-calm rounded-2xl p-5 space-y-5">
          {mode === 'subject' && subjects.length > 0 ? (
            <div>
              <label className="block text-xs font-bold text-ink mb-2">
                Select Subject
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {subjects.map((sub) => {
                  const st = subjectStatsMap[sub.id];
                  const isSelected = sub.id === selectedSubjectId;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setSelectedSubjectId(sub.id);
                        setFuturePresent(0);
                        setFutureAbsent(0);
                      }}
                      className={`text-left p-3 rounded-xl border cursor-pointer ${
                        isSelected
                          ? 'border-accent bg-accent-soft ring-1 ring-accent'
                          : 'border-line bg-surface hover:bg-surface-hover hover:border-line-strong'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-muted">
                          {sub.code}
                        </span>
                        <span
                          className={`text-xs font-mono font-bold ${
                            st.status === 'danger'
                              ? 'text-danger'
                              : st.status === 'warning'
                              ? 'text-warn'
                              : 'text-safe'
                          }`}
                        >
                          {st.percentage === null ? '—' : `${st.percentage.toFixed(1)}%`}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-ink truncate mt-0.5">
                        {sub.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">
                  Classes Attended
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCustomAttended((v) => Math.max(0, v - 1))}
                    className="p-2.5 rounded-xl border border-line bg-surface-soft text-ink hover:border-line-strong cursor-pointer"
                    aria-label="Decrease attended"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={customAttended}
                    onChange={(e) => setCustomAttended(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft font-mono text-base font-bold text-ink text-center"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomAttended((v) => v + 1)}
                    className="p-2.5 rounded-xl border border-line bg-surface-soft text-ink hover:border-line-strong cursor-pointer"
                    aria-label="Increase attended"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">
                  Classes Missed
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCustomAbsent((v) => Math.max(0, v - 1))}
                    className="p-2.5 rounded-xl border border-line bg-surface-soft text-ink hover:border-line-strong cursor-pointer"
                    aria-label="Decrease missed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={customAbsent}
                    onChange={(e) => setCustomAbsent(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft font-mono text-base font-bold text-ink text-center"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomAbsent((v) => v + 1)}
                    className="p-2.5 rounded-xl border border-line bg-surface-soft text-ink hover:border-line-strong cursor-pointer"
                    aria-label="Increase missed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Target Threshold Selector */}
          <div className="pt-4 border-t border-line space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-ink">
                Required Minimum Threshold
              </label>
              <span className="font-mono text-sm font-bold text-accent bg-accent-soft px-2.5 py-0.5 rounded-lg">
                {targetThreshold}%
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              step="1"
              value={targetThreshold}
              onChange={(e) => setTargetThreshold(Number(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
            <div className="flex items-center gap-2">
              {[65, 75, 80, 85].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetThreshold(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border cursor-pointer ${
                    targetThreshold === preset
                      ? 'bg-accent text-white border-accent'
                      : 'bg-surface-soft text-muted border-line hover:text-ink hover:border-line-strong'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>

          {/* What-If Sliders with Stepper Buttons */}
          <div className="pt-4 border-t border-line space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-accent" />
                What-If Simulator
              </h3>
              <div className="flex items-center gap-2">
                {!current.isMeetingTarget &&
                  current.classesToRecover > 0 &&
                  current.classesToRecover <= 20 && (
                    <button
                      type="button"
                      onClick={() =>
                        applyScenario(
                          current.classesToRecover,
                          0,
                          `Attend ${current.classesToRecover} to hit ${targetThreshold}%`
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-safe-soft text-safe border border-safe-border hover:brightness-95 cursor-pointer"
                    >
                      <Zap className="w-3 h-3" />
                      Auto-Recover ({current.classesToRecover})
                    </button>
                  )}
                {(futurePresent > 0 || futureAbsent > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFuturePresent(0);
                      setFutureAbsent(0);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-accent cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Future Present */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  Upcoming classes you <strong className="text-safe">attend</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFuturePresent((v) => Math.max(0, v - 1))}
                    disabled={futurePresent <= 0}
                    className="p-1 rounded-lg border border-line bg-surface-soft text-ink disabled:opacity-35 cursor-pointer"
                    aria-label="Decrease future attended"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-mono font-bold text-safe bg-safe-soft px-2.5 py-0.5 rounded-md min-w-[2.5rem] text-center">
                    +{futurePresent}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFuturePresent((v) => Math.min(20, v + 1))}
                    disabled={futurePresent >= 20}
                    className="p-1 rounded-lg border border-line bg-surface-soft text-ink disabled:opacity-35 cursor-pointer"
                    aria-label="Increase future attended"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                value={futurePresent}
                onChange={(e) => setFuturePresent(Number(e.target.value))}
                className="w-full accent-[var(--safe)] cursor-pointer"
              />
            </div>

            {/* Future Absent */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  Upcoming classes you <strong className="text-danger">skip</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFutureAbsent((v) => Math.max(0, v - 1))}
                    disabled={futureAbsent <= 0}
                    className="p-1 rounded-lg border border-line bg-surface-soft text-ink disabled:opacity-35 cursor-pointer"
                    aria-label="Decrease future skipped"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-mono font-bold text-danger bg-danger-soft px-2.5 py-0.5 rounded-md min-w-[2.5rem] text-center">
                    +{futureAbsent}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFutureAbsent((v) => Math.min(15, v + 1))}
                    disabled={futureAbsent >= 15}
                    className="p-1 rounded-lg border border-line bg-surface-soft text-ink disabled:opacity-35 cursor-pointer"
                    aria-label="Increase future skipped"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={futureAbsent}
                onChange={(e) => setFutureAbsent(Number(e.target.value))}
                className="w-full accent-[var(--danger)] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right Result Panel */}
        <div className="lg:col-span-6 space-y-5">
          {/* Primary Verdict Card */}
          <div className="card-calm rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-around gap-4 py-2">
              <div className="text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-faint mb-2">
                  Current
                </p>
                <ProgressRing
                  percentage={current.percentage}
                  status={current.status}
                  size={84}
                  strokeWidth={7}
                />
                <p className="text-xs font-mono text-muted mt-2">
                  {current.attended}/{current.totalHeld}
                </p>
              </div>

              <div className="flex flex-col items-center gap-1">
                <ArrowRight className="w-5 h-5 text-faint" />
                {(futurePresent > 0 || futureAbsent > 0) && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
                      delta >= 0
                        ? 'bg-safe-soft text-safe'
                        : 'bg-danger-soft text-danger'
                    }`}
                  >
                    {delta >= 0 ? '+' : ''}
                    {delta.toFixed(1)}%
                  </span>
                )}
              </div>

              <div className="text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent mb-2">
                  Projected
                </p>
                <ProgressRing
                  percentage={simulated.percentage}
                  status={simulated.status}
                  size={84}
                  strokeWidth={7}
                />
                <p className="text-xs font-mono text-ink font-semibold mt-2">
                  {simulated.attended}/{simulated.totalHeld}
                </p>
              </div>
            </div>

            {/* Actionable Summary Box */}
            <div
              className={`rounded-2xl p-4 border ${
                simulated.status === 'danger'
                  ? 'bg-danger-soft border-danger-border text-danger'
                  : simulated.status === 'warning'
                  ? 'bg-warn-soft border-warn-border text-warn'
                  : 'bg-safe-soft border-safe-border text-safe'
              }`}
            >
              <div className="flex items-start gap-3">
                {simulated.status === 'danger' ? (
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                ) : simulated.status === 'warning' ? (
                  <Sparkles className="w-5 h-5 shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-extrabold">
                    {simulated.status === 'danger'
                      ? `Recovery Required: Attend ${
                          simulated.classesToRecover === Infinity
                            ? '∞'
                            : simulated.classesToRecover
                        } Consecutive Class${simulated.classesToRecover === 1 ? '' : 'es'}`
                      : simulated.safeSkips > 0
                      ? `Safe to Skip ${simulated.safeSkips} More Class${
                          simulated.safeSkips === 1 ? '' : 'es'
                        }`
                      : 'On the Edge: 0 Safe Skips Left'}
                  </p>
                  <p className="text-xs opacity-90 leading-relaxed text-ink">
                    {simulated.status === 'danger'
                      ? `At ${simulated.percentage?.toFixed(1)}%, you are ${(
                          targetThreshold - (simulated.percentage || 0)
                        ).toFixed(1)}% below the ${targetThreshold}% requirement. Missing any more classes increases your recovery streak.`
                      : simulated.safeSkips > 0
                      ? `Even if you miss your next ${simulated.safeSkips} lecture${
                          simulated.safeSkips === 1 ? '' : 's'
                        }, your attendance will stay at or above ${targetThreshold}%.`
                      : `You currently meet ${targetThreshold}%, but skipping even 1 class will drop you to ${simulated.projectedIfAbsent.toFixed(
                          1
                        )}%.`}
                  </p>
                </div>
              </div>
            </div>

            {/* Clickable Exam Feasibility Card */}
            {subjectNextExam && (
              <button
                type="button"
                onClick={() => onOpenExam && onOpenExam(subjectNextExam.exam.id)}
                className="w-full text-left rounded-xl bg-accent-soft/75 border border-line hover:border-accent p-3.5 flex items-start gap-3 cursor-pointer group"
              >
                <CalendarClock className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <div className="text-xs space-y-1 flex-1">
                  <p className="font-bold text-ink group-hover:text-accent transition-colors flex items-center justify-between gap-2">
                    <span>
                      Exam Projection: {subjectNextExam.exam.title} (
                      {getCountdownLabel(subjectNextExam.daysUntil)} •{' '}
                      {formatShortDate(subjectNextExam.exam.examDate)})
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                  </p>
                  <p className="text-muted">
                    Based on your timetable,{' '}
                    <strong className="font-mono text-ink">
                      {subjectNextExam.remainingClassesBeforeExam}
                    </strong>{' '}
                    scheduled class{subjectNextExam.remainingClassesBeforeExam === 1 ? '' : 'es'}{' '}
                    remain before exam day. Attending all reaches up to{' '}
                    <strong className="font-mono text-ink">
                      {subjectNextExam.maxReachablePct.toFixed(1)}%
                    </strong>
                    .
                  </p>
                </div>
              </button>
            )}
          </div>

          {/* Interactive Quick Outcome Matrix */}
          <div className="card-calm rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                Quick Outcome Breakdown
              </h3>
              <span className="text-[11px] text-faint">Tap any row to simulate</span>
            </div>
            <div className="divide-y divide-line">
              {scenarioRows.map((row) => {
                const isSelectedRow = futurePresent === row.p && futureAbsent === row.a;
                return (
                  <button
                    key={row.label}
                    type="button"
                    onClick={() => applyScenario(row.p, row.a, row.label)}
                    className={`w-full px-5 py-2.5 flex items-center justify-between text-xs cursor-pointer ${
                      isSelectedRow
                        ? 'bg-accent-soft/80'
                        : 'hover:bg-surface-hover'
                    }`}
                  >
                    <span className="font-semibold text-ink">{row.label}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-ink">
                        {row.result.percentage === null
                          ? '—'
                          : `${row.result.percentage.toFixed(1)}%`}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold w-24 text-center ${
                          row.result.isMeetingTarget
                            ? 'bg-safe-soft text-safe'
                            : 'bg-danger-soft text-danger'
                        }`}
                      >
                        {row.result.isMeetingTarget ? 'Eligible' : 'Below Target'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
