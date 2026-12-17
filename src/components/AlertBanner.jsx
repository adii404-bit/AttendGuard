import React, { useState } from 'react';
import { BellRing, AlertTriangle, ArrowRight, CheckCircle2, X, Check } from 'lucide-react';
import { getCountdownLabel } from '../utils/dateUtils';

export function AlertBanner({
  activeExamAlerts,
  onOpenExam,
  onSendBrowserAlert,
}) {
  const [dismissed, setDismissed] = useState(false);
  const [notified, setNotified] = useState(false);

  if (dismissed || !activeExamAlerts || activeExamAlerts.length === 0) return null;

  const criticalAlerts = activeExamAlerts.filter((a) => !a.isEligibleNow);
  const nearest = activeExamAlerts[0];
  const hasCritical = criticalAlerts.length > 0;

  const handleNotify = async () => {
    if (onSendBrowserAlert) {
      await onSendBrowserAlert();
      setNotified(true);
      setTimeout(() => setNotified(false), 2200);
    }
  };

  return (
    <div
      className={`animate-soft-in rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
        hasCritical
          ? 'bg-danger-soft/75 border-danger-border'
          : 'bg-warn-soft/80 border-warn-border'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
            hasCritical
              ? 'bg-surface border-danger-border text-danger'
              : 'bg-surface border-warn-border text-warn'
          }`}
        >
          {hasCritical ? (
            <AlertTriangle className="w-5 h-5" />
          ) : (
            <BellRing className="w-5 h-5" />
          )}
        </div>
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-white ${
                hasCritical ? 'bg-danger' : 'bg-warn'
              }`}
            >
              7-Day Pre-Exam Alert
            </span>
            <span className="text-xs font-semibold text-muted">
              {activeExamAlerts.length} exam{activeExamAlerts.length > 1 ? 's' : ''} within 7 days
            </span>
          </div>

          <p className="text-sm font-bold text-ink">
            {nearest.subject.code} ({nearest.subject.name}) — {nearest.exam.title} is{' '}
            <span className="text-accent underline decoration-accent/40 underline-offset-2">
              {getCountdownLabel(nearest.daysUntil)}
            </span>
            .
          </p>

          <p className="text-xs text-muted leading-relaxed">
            {hasCritical ? (
              <>
                <span className="font-semibold text-danger">
                  Eligibility Warning: {criticalAlerts.map((c) => c.subject.code).join(', ')}{' '}
                  {criticalAlerts.length > 1 ? 'are' : 'is'} below {nearest.stats.threshold}% attendance.
                </span>{' '}
                Syllabus readiness for {nearest.subject.code}: {nearest.syllabusCompleted}/
                {nearest.syllabusTotal} topics checked off.
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1 font-semibold text-safe">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Attendance eligible
                </span>{' '}
                — stay calm and on track with your 7-day study checklist ({nearest.syllabusCompleted}/
                {nearest.syllabusTotal} topics done).
              </>
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
        {onSendBrowserAlert && (
          <button
            type="button"
            onClick={handleNotify}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-surface border border-line text-ink hover:border-line-strong cursor-pointer"
          >
            {notified ? (
              <>
                <Check className="w-3.5 h-3.5 text-safe" />
                Alert Sent
              </>
            ) : (
              <>
                <BellRing className="w-3.5 h-3.5 text-warn" />
                Notify Me
              </>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => onOpenExam(nearest.exam.id)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-accent text-white hover:bg-accent-hover shadow-xs cursor-pointer"
        >
          Open Study Plan
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          title="Dismiss banner for this session"
          aria-label="Dismiss banner"
          className="p-2 rounded-xl text-muted hover:text-ink hover:bg-surface/70 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
