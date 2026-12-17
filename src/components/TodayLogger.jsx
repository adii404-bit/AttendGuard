import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Ban,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  Trash2,
  Sparkles,
  CheckCheck,
} from 'lucide-react';
import {
  addDaysToKey,
  DAY_NAMES_FULL,
  formatShortDate,
  formatTime12h,
  getDayOfWeekIndex,
  toLocalDateKey,
} from '../utils/dateUtils';

export function TodayLogger({
  subjects,
  subjectStatsMap,
  timetable,
  logs,
  onMarkSlot,
  onMarkAllDayPresent,
  onLogExtra,
  onDeleteLog,
  onOpenTimetable,
  onSimulateSubject,
}) {
  const todayKey = toLocalDateKey();
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [showExtraForm, setShowExtraForm] = useState(false);
  const [extraSubjectId, setExtraSubjectId] = useState(subjects[0]?.id || '');
  const [extraStatus, setExtraStatus] = useState('present');
  const [extraNote, setExtraNote] = useState('');

  const dow = getDayOfWeekIndex(selectedDate);
  const isToday = selectedDate === todayKey;
  const daySlots = timetable
    .filter((slot) => slot.dayOfWeek === dow)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const dayLogs = logs.filter((l) => l.date === selectedDate);
  const extraLogs = dayLogs.filter((l) => l.isExtra || !l.slotId);
  const subjectMap = Object.fromEntries(subjects.map((s) => [s.id, s]));

  const loggedSlotsCount = daySlots.filter((slot) =>
    dayLogs.some((l) => l.slotId === slot.id)
  ).length;

  const allPresent =
    daySlots.length > 0 &&
    daySlots.every(
      (slot) => dayLogs.find((l) => l.slotId === slot.id)?.status === 'present'
    );

  const handleAddExtra = (e) => {
    e.preventDefault();
    const targetSub = extraSubjectId || subjects[0]?.id;
    if (!targetSub) return;
    onLogExtra(selectedDate, targetSub, extraStatus, extraNote.trim() || 'Extra lecture');
    setExtraNote('');
    setShowExtraForm(false);
  };

  return (
    <section className="card-calm rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-ink">One-Tap Attendance Log</h2>
            {isToday && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-accent-soft text-accent">
                Today
              </span>
            )}
          </div>
          <p className="text-xs text-muted mt-0.5">
            {DAY_NAMES_FULL[dow]} • {formatShortDate(selectedDate)}
            {daySlots.length > 0 && (
              <>
                {' '}
                — <span className="font-semibold text-ink">{loggedSlotsCount}/{daySlots.length}</span> marked
              </>
            )}
          </p>
        </div>

        {/* Date Switcher */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDate((d) => addDaysToKey(d, -1))}
            className="p-2 rounded-xl border border-line bg-surface-soft text-muted hover:text-ink hover:border-line-strong cursor-pointer"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-line text-xs font-semibold text-ink bg-surface-soft"
          />

          <button
            type="button"
            onClick={() => setSelectedDate((d) => addDaysToKey(d, 1))}
            className="p-2 rounded-xl border border-line bg-surface-soft text-muted hover:text-ink hover:border-line-strong cursor-pointer"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {!isToday && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayKey)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-accent bg-accent-soft hover:brightness-95 cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Quick Bulk Bar */}
      {daySlots.length > 1 && !allPresent && onMarkAllDayPresent && (
        <div className="px-5 py-2.5 bg-surface-soft/60 border-b border-line flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-muted">
            Attended everything scheduled for {DAY_NAMES_FULL[dow]}?
          </span>
          <button
            type="button"
            onClick={() => onMarkAllDayPresent(selectedDate, daySlots)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-safe-soft text-safe border border-safe-border hover:brightness-95 dark:hover:brightness-110 cursor-pointer shrink-0"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All Present
          </button>
        </div>
      )}

      {/* Scheduled Classes List */}
      <div className="divide-y divide-line">
        {daySlots.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-surface-soft text-faint flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-ink">
              No regular classes on {DAY_NAMES_FULL[dow]}
            </p>
            <p className="text-xs text-muted mt-1 max-w-xs mx-auto">
              Switch to another day above, log an extra makeup class below, or customize your weekly timetable.
            </p>
            {onOpenTimetable && (
              <button
                type="button"
                onClick={onOpenTimetable}
                className="mt-4 px-3.5 py-2 rounded-xl text-xs font-bold bg-accent-soft text-accent hover:brightness-95 cursor-pointer"
              >
                Edit Weekly Timetable
              </button>
            )}
          </div>
        ) : (
          daySlots.map((slot) => {
            const subject = subjectMap[slot.subjectId];
            if (!subject) return null;
            const stats = subjectStatsMap[subject.id];
            const currentLog = dayLogs.find((l) => l.slotId === slot.id);
            const currentStatus = currentLog?.status || null;

            const statusPillCls =
              stats.status === 'danger'
                ? 'bg-danger-soft text-danger border-danger-border'
                : stats.status === 'warning'
                ? 'bg-warn-soft text-warn border-warn-border'
                : stats.status === 'safe'
                ? 'bg-safe-soft text-safe border-safe-border'
                : 'bg-surface-soft text-muted border-line';

            return (
              <div
                key={slot.id}
                className={`px-5 py-4 transition-colors ${
                  currentStatus === 'present'
                    ? 'bg-safe-soft/45'
                    : currentStatus === 'absent'
                    ? 'bg-danger-soft/45'
                    : currentStatus === 'cancelled'
                    ? 'bg-surface-soft/60'
                    : 'hover:bg-surface-hover/70'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Left: Class info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: subject.color }}
                      />
                      <button
                        type="button"
                        onClick={() => onSimulateSubject && onSimulateSubject(subject.id)}
                        className="inline-flex items-center gap-2 text-left group cursor-pointer min-w-0"
                        title="Open in Safe-Skip Calculator"
                      >
                        <span className="text-xs font-mono font-bold text-muted">
                          {subject.code}
                        </span>
                        <h3 className="text-sm font-bold text-ink group-hover:text-accent transition-colors truncate">
                          {subject.name}
                        </h3>
                      </button>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold border ${statusPillCls}`}
                      >
                        {stats.percentage === null ? 'New' : `${stats.percentage.toFixed(1)}%`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-faint" />
                        {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                      </span>
                      {slot.room && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-faint" />
                          {slot.room}
                        </span>
                      )}
                      {stats.status === 'danger' ? (
                        <span className="font-semibold text-danger">
                          Need {stats.classesToRecover === Infinity ? '∞' : stats.classesToRecover} consecutive to hit {stats.threshold}%
                        </span>
                      ) : stats.percentage !== null ? (
                        <span className="font-medium text-muted">
                          {stats.safeSkips > 0
                            ? `${stats.safeSkips} safe skip${stats.safeSkips > 1 ? 's' : ''} left`
                            : '0 safe skips — do not miss'}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Right: One-Tap Action Buttons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onMarkSlot(selectedDate, slot.id, subject.id, 'present')}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        currentStatus === 'present'
                          ? 'bg-safe text-white border-safe shadow-sm'
                          : 'bg-surface text-ink border-line hover:border-safe-border hover:bg-safe-soft hover:text-safe'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Present
                    </button>

                    <button
                      type="button"
                      onClick={() => onMarkSlot(selectedDate, slot.id, subject.id, 'absent')}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        currentStatus === 'absent'
                          ? 'bg-danger text-white border-danger shadow-sm'
                          : 'bg-surface text-ink border-line hover:border-danger-border hover:bg-danger-soft hover:text-danger'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Absent
                    </button>

                    <button
                      type="button"
                      onClick={() => onMarkSlot(selectedDate, slot.id, subject.id, 'cancelled')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        currentStatus === 'cancelled'
                          ? 'bg-muted text-surface border-muted shadow-sm'
                          : 'bg-surface text-muted border-line hover:border-line-strong hover:bg-surface-soft hover:text-ink'
                      }`}
                      title="Cancelled (does not count toward total held classes)"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Cancelled</span>
                    </button>
                  </div>
                </div>

                {/* Live Impact Preview when unmarked */}
                {!currentStatus && stats.percentage !== null && (
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-faint font-mono">
                    <span>
                      Tap Present →{' '}
                      <strong className="text-safe">
                        {stats.projectedIfPresent.toFixed(1)}%
                      </strong>
                    </span>
                    <span>•</span>
                    <span>
                      Tap Absent →{' '}
                      <strong className="text-danger">
                        {stats.projectedIfAbsent.toFixed(1)}%
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Extra / Ad-Hoc Classes for selectedDate */}
      {extraLogs.length > 0 && (
        <div className="px-5 py-3 bg-surface-soft/50 border-t border-line space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-faint">
            Extra Classes Logged on {formatShortDate(selectedDate)}
          </p>
          {extraLogs.map((log) => {
            const sub = subjectMap[log.subjectId];
            if (!sub) return null;
            return (
              <div
                key={log.id}
                className="flex items-center justify-between gap-2 bg-surface px-3 py-2 rounded-xl border border-line text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: sub.color }}
                  />
                  <span className="font-bold text-ink truncate">
                    {sub.code} • {sub.name}
                  </span>
                  {log.note && (
                    <span className="text-faint truncate">({log.note})</span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold capitalize ${
                      log.status === 'present'
                        ? 'bg-safe-soft text-safe'
                        : log.status === 'absent'
                        ? 'bg-danger-soft text-danger'
                        : 'bg-surface-soft text-muted'
                    }`}
                  >
                    {log.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    className="p-1 text-faint hover:text-danger cursor-pointer"
                    title="Remove log"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer: Add Extra Class */}
      {subjects.length > 0 && (
        <div className="px-5 py-3 bg-surface-soft/70 border-t border-line">
          {!showExtraForm ? (
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted">
                Tip: Tap an active button again to undo.
              </span>
              <button
                type="button"
                onClick={() => {
                  setExtraSubjectId(subjects[0]?.id || '');
                  setShowExtraForm(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:text-accent-hover cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Log Extra / Makeup Class
              </button>
            </div>
          ) : (
            <form onSubmit={handleAddExtra} className="flex flex-wrap items-center gap-2">
              <select
                value={extraSubjectId}
                onChange={(e) => setExtraSubjectId(e.target.value)}
                className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border border-line bg-surface text-xs font-semibold text-ink"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>
              <select
                value={extraStatus}
                onChange={(e) => setExtraStatus(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-line bg-surface text-xs font-semibold text-ink"
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <input
                type="text"
                value={extraNote}
                onChange={(e) => setExtraNote(e.target.value)}
                placeholder="Note (e.g., Extra Lab)"
                className="px-3 py-1.5 rounded-xl border border-line bg-surface text-xs text-ink placeholder:text-faint w-36"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent-hover cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowExtraForm(false)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-muted hover:bg-surface-hover cursor-pointer"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
