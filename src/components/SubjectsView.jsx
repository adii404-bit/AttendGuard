import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  History,
  CheckCircle2,
  XCircle,
  Ban,
  AlertTriangle,
  ShieldCheck,
  X,
  BookOpen,
  Search,
  Calculator,
} from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import { SUBJECT_COLORS } from '../data/demoData';
import { formatShortDate, toLocalDateKey } from '../utils/dateUtils';

const EMPTY_FORM = {
  code: '',
  name: '',
  instructor: '',
  credits: 4,
  color: SUBJECT_COLORS[0].value,
  baselineAttended: 0,
  baselineAbsent: 0,
  baselineCancelled: 0,
  targetThreshold: 75,
};

export function SubjectsView({
  subjects,
  subjectStatsMap,
  logs,
  globalThreshold,
  initialFilter = 'all',
  onSimulateSubject,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
  onLogExtra,
  onDeleteLog,
}) {
  const [filter, setFilter] = useState(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM, targetThreshold: globalThreshold });
  const [historySubjectId, setHistorySubjectId] = useState(null);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    if (!modalOpen && !historySubjectId) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setHistorySubjectId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, historySubjectId]);

  const openAddModal = () => {
    setEditingSubject(null);
    setForm({
      ...EMPTY_FORM,
      color: SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length].value,
      targetThreshold: globalThreshold,
    });
    setModalOpen(true);
  };

  const openEditModal = (subject) => {
    setEditingSubject(subject);
    setForm({
      code: subject.code,
      name: subject.name,
      instructor: subject.instructor || '',
      credits: subject.credits || 3,
      color: subject.color || SUBJECT_COLORS[0].value,
      baselineAttended: subject.baselineAttended || 0,
      baselineAbsent: subject.baselineAbsent || 0,
      baselineCancelled: subject.baselineCancelled || 0,
      targetThreshold: subject.targetThreshold ?? globalThreshold,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim()) return;
    if (editingSubject) {
      onUpdateSubject(editingSubject.id, {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        instructor: form.instructor.trim(),
        credits: Number(form.credits) || 3,
        color: form.color,
        baselineAttended: Math.max(0, Number(form.baselineAttended) || 0),
        baselineAbsent: Math.max(0, Number(form.baselineAbsent) || 0),
        baselineCancelled: Math.max(0, Number(form.baselineCancelled) || 0),
        targetThreshold: Math.min(100, Math.max(1, Number(form.targetThreshold) || 75)),
      });
    } else {
      onAddSubject(form);
    }
    setModalOpen(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSubjects = subjects.filter((s) => {
    const stats = subjectStatsMap[s.id];
    const matchesFilter = filter === 'all' || stats?.status === filter;
    const matchesSearch =
      !normalizedQuery ||
      s.code.toLowerCase().includes(normalizedQuery) ||
      s.name.toLowerCase().includes(normalizedQuery) ||
      (s.instructor || '').toLowerCase().includes(normalizedQuery);
    return matchesFilter && matchesSearch;
  });

  const historySubject = subjects.find((s) => s.id === historySubjectId);
  const historyLogs = historySubjectId
    ? logs
        .filter((l) => l.subjectId === historySubjectId)
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            Subjects &amp; Attendance Tracker
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Track subject-wise percentages, safe-leave buffers, and recovery requirements.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent-hover shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Subject
        </button>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All (${subjects.length})` },
            {
              id: 'danger',
              label: `At-Risk (${subjects.filter((s) => subjectStatsMap[s.id]?.status === 'danger').length})`,
            },
            {
              id: 'warning',
              label: `Borderline (${subjects.filter((s) => subjectStatsMap[s.id]?.status === 'warning').length})`,
            },
            {
              id: 'safe',
              label: `Safe (${subjects.filter((s) => subjectStatsMap[s.id]?.status === 'safe').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                filter === tab.id
                  ? 'bg-accent text-white border-accent shadow-xs'
                  : 'bg-surface text-muted border-line hover:text-ink hover:border-line-strong'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search course or faculty..."
            className="w-full pl-8 pr-8 py-2 rounded-xl border border-line bg-surface text-xs text-ink placeholder:text-faint"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-ink cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Subject Grid */}
      {filteredSubjects.length === 0 ? (
        <div className="card-calm rounded-2xl p-12 text-center">
          <BookOpen className="w-10 h-10 text-faint mx-auto mb-3" />
          <p className="text-sm font-bold text-ink">No subjects match this view</p>
          <p className="text-xs text-muted mt-1">
            {searchQuery || filter !== 'all'
              ? 'Try clearing your filter or search query.'
              : 'Add a course to start tracking its attendance threshold and exam countdown.'}
          </p>
          {(searchQuery || filter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-accent-soft text-accent text-xs font-bold hover:brightness-95 cursor-pointer"
            >
              Show All Subjects
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSubjects.map((subject) => {
            const stats = subjectStatsMap[subject.id];
            const todayKey = toLocalDateKey();

            return (
              <div
                key={subject.id}
                className="card-calm card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                {/* Top row: Subject info + ProgressRing */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: subject.color }}
                      />
                      <span className="text-xs font-mono font-bold text-muted">
                        {subject.code}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-soft text-muted">
                        Target {stats.threshold}%
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-ink mt-1.5 leading-snug">
                      {subject.name}
                    </h3>
                    {subject.instructor && (
                      <p className="text-xs text-muted mt-0.5">
                        {subject.instructor} • {subject.credits} Credits
                      </p>
                    )}
                  </div>

                  <ProgressRing
                    percentage={stats.percentage}
                    status={stats.status}
                    size={72}
                    strokeWidth={6}
                  />
                </div>

                {/* Counts Strip */}
                <div className="grid grid-cols-3 gap-2 bg-surface-soft rounded-xl p-2.5 text-center border border-line">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-faint">
                      Present
                    </p>
                    <p className="text-sm font-mono font-bold text-safe mt-0.5">
                      {stats.attended}
                    </p>
                  </div>
                  <div className="border-x border-line">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-faint">
                      Absent
                    </p>
                    <p className="text-sm font-mono font-bold text-danger mt-0.5">
                      {stats.absent}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-faint">
                      Cancelled
                    </p>
                    <p className="text-sm font-mono font-bold text-muted mt-0.5">
                      {stats.cancelled}
                    </p>
                  </div>
                </div>

                {/* Safe-Skip / Recovery Insight Pill (clickable -> opens Calculator) */}
                <button
                  type="button"
                  onClick={() => onSimulateSubject && onSimulateSubject(subject.id)}
                  className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 border cursor-pointer hover:brightness-95 dark:hover:brightness-110 ${
                    stats.status === 'danger'
                      ? 'bg-danger-soft border-danger-border text-danger'
                      : stats.status === 'warning'
                      ? 'bg-warn-soft border-warn-border text-warn'
                      : stats.status === 'safe'
                      ? 'bg-safe-soft border-safe-border text-safe'
                      : 'bg-surface-soft border-line text-muted'
                  }`}
                  title="Tap to simulate what-if scenarios"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {stats.status === 'danger' ? (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    ) : stats.status === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    ) : stats.status === 'safe' ? (
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                    ) : null}
                    <span>
                      {stats.status === 'danger' ? (
                        <>
                          Below {stats.threshold}% — Attend next{' '}
                          <strong className="font-mono">
                            {stats.classesToRecover === Infinity ? '∞' : stats.classesToRecover}
                          </strong>{' '}
                          consecutive to recover.
                        </>
                      ) : stats.status === 'warning' ? (
                        <>
                          Borderline ({stats.percentage.toFixed(1)}%) —{' '}
                          <strong>
                            {stats.safeSkips === 0
                              ? '0 safe skips remaining.'
                              : `Only ${stats.safeSkips} safe skip left.`}
                          </strong>
                        </>
                      ) : stats.status === 'safe' ? (
                        <>
                          Safe zone — Skip up to{' '}
                          <strong className="font-mono">{stats.safeSkips}</strong> class
                          {stats.safeSkips === 1 ? '' : 'es'} and stay ≥ {stats.threshold}%.
                        </>
                      ) : (
                        'No classes held yet. Log your first lecture below!'
                      )}
                    </span>
                  </span>
                  <Calculator className="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>

                {/* Quick Actions Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLogExtra(todayKey, subject.id, 'present', 'Quick log')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-safe-soft text-safe border border-safe-border hover:brightness-95 dark:hover:brightness-110 cursor-pointer"
                      title="Quick log +1 Present today"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      +1 Present
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogExtra(todayKey, subject.id, 'absent', 'Quick log')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-danger-soft text-danger border border-danger-border hover:brightness-95 dark:hover:brightness-110 cursor-pointer"
                      title="Quick log +1 Absent today"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      +1 Absent
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogExtra(todayKey, subject.id, 'cancelled', 'Quick log')}
                      className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-bold bg-surface-soft text-muted border border-line hover:text-ink cursor-pointer"
                      title="Quick log +1 Cancelled today"
                    >
                      <Ban className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSimulateSubject && onSimulateSubject(subject.id)}
                      className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent-soft cursor-pointer"
                      title="Simulate in Safe-Skip Calculator"
                    >
                      <Calculator className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHistorySubjectId(subject.id)}
                      className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent-soft cursor-pointer"
                      title="Attendance Log History"
                    >
                      <History className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(subject)}
                      className="p-2 rounded-lg text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
                      title="Edit Subject"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete ${subject.code} (${subject.name}) and its logs/exams?`
                          )
                        ) {
                          onDeleteSubject(subject.id);
                        }
                      }}
                      className="p-2 rounded-lg text-muted hover:text-danger hover:bg-danger-soft cursor-pointer"
                      title="Delete Subject"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 animate-soft-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-calm rounded-2xl shadow-xl w-full max-w-lg overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">
                {editingSubject ? `Edit ${editingSubject.code}` : 'Add New Subject'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Course Code *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="CS301"
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-sm font-mono uppercase"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-ink mb-1">
                    Subject Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Data Structures & Algorithms"
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-ink mb-1">
                    Instructor
                  </label>
                  <input
                    type="text"
                    value={form.instructor}
                    onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                    placeholder="Dr. Meera Nair"
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Target (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={form.targetThreshold}
                    onChange={(e) => setForm({ ...form, targetThreshold: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-sm font-mono"
                  />
                </div>
              </div>

              <div className="bg-surface-soft rounded-xl p-3.5 border border-line space-y-2.5">
                <p className="text-xs font-bold text-ink">
                  Prior / Baseline Classes (if starting mid-semester)
                </p>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-muted mb-1">
                      Prior Present
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.baselineAttended}
                      onChange={(e) => setForm({ ...form, baselineAttended: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-line bg-surface text-ink text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted mb-1">
                      Prior Absent
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.baselineAbsent}
                      onChange={(e) => setForm({ ...form, baselineAbsent: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-line bg-surface text-ink text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted mb-1">
                      Credits
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={form.credits}
                      onChange={(e) => setForm({ ...form, credits: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-line bg-surface text-ink text-sm font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-2">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {SUBJECT_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setForm({ ...form, color: c.value })}
                      className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                        form.color === c.value
                          ? 'ring-2 ring-offset-2 ring-accent ring-offset-surface scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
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
                  {editingSubject ? 'Save Changes' : 'Add Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendance Log History Modal */}
      {historySubject && (
        <div
          onClick={() => setHistorySubjectId(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 animate-soft-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-calm rounded-2xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">
                  {historySubject.code} — Attendance Log
                </h3>
                <p className="text-xs text-muted">
                  Baseline: {historySubject.baselineAttended} present,{' '}
                  {historySubject.baselineAbsent} absent
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistorySubjectId(null)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-line p-2">
              {historyLogs.length === 0 ? (
                <p className="text-xs text-muted text-center py-8">
                  No daily entries logged yet for this subject.
                </p>
              ) : (
                historyLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-surface-hover text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      {log.status === 'present' ? (
                        <CheckCircle2 className="w-4 h-4 text-safe shrink-0" />
                      ) : log.status === 'absent' ? (
                        <XCircle className="w-4 h-4 text-danger shrink-0" />
                      ) : (
                        <Ban className="w-4 h-4 text-faint shrink-0" />
                      )}
                      <div>
                        <p className="font-bold text-ink">
                          {formatShortDate(log.date)}{' '}
                          <span className="capitalize font-semibold text-muted">
                            • {log.status}
                          </span>
                        </p>
                        {log.note && (
                          <p className="text-[11px] text-faint">{log.note}</p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(log.id)}
                      className="p-1.5 text-faint hover:text-danger rounded-lg cursor-pointer"
                      title="Delete log entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
