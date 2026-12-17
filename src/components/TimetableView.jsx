import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Clock,
  MapPin,
  CalendarDays,
  X,
  CheckCircle2,
  XCircle,
  Ban,
} from 'lucide-react';
import {
  DAY_NAMES_FULL,
  formatTime12h,
  getDayOfWeekIndex,
  toLocalDateKey,
} from '../utils/dateUtils';

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0]; // Monday -> Sunday

export function TimetableView({
  subjects,
  subjectStatsMap,
  timetable,
  logs = [],
  onAddSlot,
  onDeleteSlot,
  onMarkSlot,
  onSimulateSubject,
}) {
  const todayKey = toLocalDateKey();
  const todayDow = getDayOfWeekIndex(todayKey);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    subjectId: subjects[0]?.id || '',
    dayOfWeek: todayDow === 0 ? 1 : todayDow,
    startTime: '09:00',
    endTime: '10:00',
    room: '',
  });

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const subjectMap = Object.fromEntries(subjects.map((s) => [s.id, s]));
  const todayLogs = logs.filter((l) => l.date === todayKey);

  const openModalForDay = (dayIdx) => {
    setForm((prev) => ({
      ...prev,
      subjectId: prev.subjectId || subjects[0]?.id || '',
      dayOfWeek: dayIdx,
    }));
    setModalOpen(true);
  };

  const handleCreateSlot = (e) => {
    e.preventDefault();
    const subjectId = form.subjectId || subjects[0]?.id;
    if (!subjectId) return;
    onAddSlot(form);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            Weekly Timetable
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Powers your daily one-tap attendance logger and pre-exam class count projections.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModalForDay(todayDow === 0 ? 1 : todayDow)}
          disabled={subjects.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent-hover disabled:opacity-40 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Class Slot
        </button>
      </div>

      {/* Day Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {WEEKDAYS.map((dayIdx) => {
          const slots = timetable
            .filter((s) => s.dayOfWeek === dayIdx)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isToday = dayIdx === todayDow;

          if (dayIdx === 0 && slots.length === 0) return null;

          return (
            <div
              key={dayIdx}
              className={`card-calm rounded-2xl overflow-hidden flex flex-col ${
                isToday ? 'border-accent ring-1 ring-accent/30' : ''
              }`}
            >
              <div
                className={`px-4 py-3 border-b border-line flex items-center justify-between ${
                  isToday ? 'bg-accent-soft/75' : 'bg-surface-soft/65'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CalendarDays
                    className={`w-4 h-4 ${isToday ? 'text-accent' : 'text-faint'}`}
                  />
                  <h3 className="text-sm font-extrabold text-ink">
                    {DAY_NAMES_FULL[dayIdx]}
                  </h3>
                  {isToday && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent text-white">
                      Today
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-semibold text-faint">
                    {slots.length}
                  </span>
                  {subjects.length > 0 && (
                    <button
                      type="button"
                      onClick={() => openModalForDay(dayIdx)}
                      className="p-1 rounded-lg bg-surface border border-line text-muted hover:text-accent hover:border-accent cursor-pointer"
                      title={`Add class on ${DAY_NAMES_FULL[dayIdx]}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 space-y-2.5 flex-1">
                {slots.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => openModalForDay(dayIdx)}
                    disabled={subjects.length === 0}
                    className="w-full py-6 rounded-xl border border-dashed border-line text-xs text-faint hover:text-accent hover:border-accent transition-colors cursor-pointer disabled:opacity-40"
                  >
                    + Add class on {DAY_NAMES_FULL[dayIdx]}
                  </button>
                ) : (
                  slots.map((slot) => {
                    const sub = subjectMap[slot.subjectId];
                    if (!sub) return null;
                    const stats = subjectStatsMap[sub.id];
                    const todayStatus = isToday
                      ? todayLogs.find((l) => l.slotId === slot.id)?.status || null
                      : null;

                    return (
                      <div
                        key={slot.id}
                        className="group relative rounded-xl border border-line p-3 hover:border-line-strong transition-colors bg-surface-soft/45"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: sub.color }}
                            />
                            <span className="text-xs font-mono font-bold text-muted">
                              {sub.code}
                            </span>
                            {stats && stats.percentage !== null && (
                              <span
                                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                                  stats.status === 'danger'
                                    ? 'bg-danger-soft text-danger'
                                    : stats.status === 'warning'
                                    ? 'bg-warn-soft text-warn'
                                    : 'bg-safe-soft text-safe'
                                }`}
                              >
                                {stats.percentage.toFixed(0)}%
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onDeleteSlot(slot.id)}
                            className="opacity-60 sm:opacity-0 group-hover:opacity-100 p-1 rounded-lg text-faint hover:text-danger hover:bg-danger-soft transition-all cursor-pointer"
                            title="Remove slot"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSimulateSubject && onSimulateSubject(sub.id)}
                          className="text-left text-xs font-bold text-ink hover:text-accent mt-1 leading-snug block cursor-pointer"
                          title="Open in Safe-Skip Calculator"
                        >
                          {sub.name}
                        </button>

                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-faint" />
                            {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                          </span>
                          {slot.room && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-faint" />
                              {slot.room}
                            </span>
                          )}
                        </div>

                        {/* Quick 1-Tap P/A/C directly on Today's timetable cards */}
                        {isToday && onMarkSlot && (
                          <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-line">
                            <button
                              type="button"
                              onClick={() => onMarkSlot(todayKey, slot.id, sub.id, 'present')}
                              className={`flex-1 inline-flex items-center justify-center gap-1 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                todayStatus === 'present'
                                  ? 'bg-safe text-white border-safe'
                                  : 'bg-surface text-muted border-line hover:text-safe hover:border-safe-border'
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              P
                            </button>
                            <button
                              type="button"
                              onClick={() => onMarkSlot(todayKey, slot.id, sub.id, 'absent')}
                              className={`flex-1 inline-flex items-center justify-center gap-1 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                todayStatus === 'absent'
                                  ? 'bg-danger text-white border-danger'
                                  : 'bg-surface text-muted border-line hover:text-danger hover:border-danger-border'
                              }`}
                            >
                              <XCircle className="w-3 h-3" />
                              A
                            </button>
                            <button
                              type="button"
                              onClick={() => onMarkSlot(todayKey, slot.id, sub.id, 'cancelled')}
                              className={`flex-1 inline-flex items-center justify-center gap-1 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                todayStatus === 'cancelled'
                                  ? 'bg-muted text-surface border-muted'
                                  : 'bg-surface text-muted border-line hover:text-ink'
                              }`}
                            >
                              <Ban className="w-3 h-3" />
                              C
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Timetable Slot Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 animate-soft-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-calm rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">Add Weekly Class Slot</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSlot} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Subject *
                </label>
                <select
                  required
                  value={form.subjectId}
                  onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-line text-sm bg-surface-soft text-ink"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Day of Week *
                </label>
                <select
                  value={form.dayOfWeek}
                  onChange={(e) => setForm({ ...form, dayOfWeek: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-line text-sm bg-surface-soft text-ink"
                >
                  {WEEKDAYS.map((d) => (
                    <option key={d} value={d}>
                      {DAY_NAMES_FULL[d]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Start Time
                  </label>
                  <input
                    required
                    type="time"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    End Time
                  </label>
                  <input
                    required
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Room / Lab
                </label>
                <input
                  type="text"
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  placeholder="LH-201"
                  className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-accent text-white hover:bg-accent-hover cursor-pointer"
                >
                  Add Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
