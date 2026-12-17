import React, { useState, useEffect } from 'react';
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3,
  MapPin,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  X,
  ShieldCheck,
  Check,
  CheckCheck,
  Calculator,
} from 'lucide-react';
import {
  addDaysToKey,
  formatShortDate,
  formatTime12h,
  getCountdownLabel,
  toLocalDateKey,
} from '../utils/dateUtils';

export function ExamCountdownView({
  subjects,
  examAnalyses,
  focusedExamId = null,
  onAddExam,
  onUpdateExam,
  onSetAllSyllabusDone,
  onDeleteExam,
  onToggleSyllabus,
  onAddSyllabus,
  onDeleteSyllabus,
  onSendBrowserAlert,
  onSimulateSubject,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [alertSent, setAlertSent] = useState(false);

  const [expandedPlanIds, setExpandedPlanIds] = useState(() => {
    const targetId =
      focusedExamId || examAnalyses.find((e) => e.isIn7DayWindow)?.exam.id;
    return targetId ? { [targetId]: true } : {};
  });
  const [newTopicText, setNewTopicText] = useState({});

  const [form, setForm] = useState({
    subjectId: subjects[0]?.id || '',
    title: '',
    examDate: addDaysToKey(toLocalDateKey(), 5),
    examTime: '09:30',
    venue: '',
    syllabusRaw: '',
  });

  useEffect(() => {
    if (focusedExamId) {
      setExpandedPlanIds((prev) => ({ ...prev, [focusedExamId]: true }));
    }
  }, [focusedExamId]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const activeAlerts = examAnalyses.filter((e) => e.isIn7DayWindow);
  const laterExams = examAnalyses.filter((e) => !e.isIn7DayWindow && !e.isPast);
  const pastExams = examAnalyses.filter((e) => e.isPast);

  const togglePlan = (examId) => {
    setExpandedPlanIds((prev) => ({ ...prev, [examId]: !prev[examId] }));
  };

  const openAddModal = () => {
    setEditingExam(null);
    setForm({
      subjectId: subjects[0]?.id || '',
      title: '',
      examDate: addDaysToKey(toLocalDateKey(), 5),
      examTime: '09:30',
      venue: '',
      syllabusRaw: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (exam) => {
    setEditingExam(exam);
    setForm({
      subjectId: exam.subjectId,
      title: exam.title,
      examDate: exam.examDate,
      examTime: exam.examTime || '09:30',
      venue: exam.venue || '',
      syllabusRaw: '',
    });
    setModalOpen(true);
  };

  const handleSaveExam = (e) => {
    e.preventDefault();
    const subjectId = form.subjectId || subjects[0]?.id;
    if (!subjectId || !form.title.trim() || !form.examDate) return;

    if (editingExam) {
      onUpdateExam(editingExam.id, {
        subjectId,
        title: form.title.trim(),
        examDate: form.examDate,
        examTime: form.examTime,
        venue: form.venue.trim(),
      });
    } else {
      const syllabus = form.syllabusRaw
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      onAddExam({
        subjectId,
        title: form.title,
        examDate: form.examDate,
        examTime: form.examTime,
        venue: form.venue,
        syllabus,
      });
    }
    setModalOpen(false);
  };

  const handleTestAlert = async () => {
    if (onSendBrowserAlert) {
      await onSendBrowserAlert();
      setAlertSent(true);
      setTimeout(() => setAlertSent(false), 2200);
    }
  };

  const renderExamCard = (item, isHighlighted) => {
    const {
      exam,
      subject,
      stats,
      daysUntil,
      syllabusTotal,
      syllabusCompleted,
      syllabusPercent,
      remainingClassesBeforeExam,
      maxReachablePct,
      eligibilityBadge,
      dailyStudyPlan,
    } = item;

    const isPlanOpen = Boolean(expandedPlanIds[exam.id]);
    const isFocused = focusedExamId === exam.id;
    const allTopicsDone = syllabusTotal > 0 && syllabusCompleted === syllabusTotal;

    return (
      <div
        key={exam.id}
        className={`card-calm rounded-2xl overflow-hidden transition-all ${
          isFocused
            ? 'ring-2 ring-accent/50 border-accent'
            : isHighlighted
            ? eligibilityBadge.startsWith('shortage')
              ? 'border-danger-border ring-1 ring-danger-border/60'
              : 'border-warn-border ring-1 ring-warn-border/60'
            : ''
        }`}
      >
        {/* Top Header Strip */}
        <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            {/* Countdown Tile */}
            <div
              className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center shrink-0 border ${
                daysUntil < 0
                  ? 'bg-surface-soft border-line text-muted'
                  : daysUntil <= 2
                  ? 'bg-danger border-danger text-white'
                  : isHighlighted
                  ? 'bg-warn border-warn text-white'
                  : 'bg-accent-soft border-line text-accent'
              }`}
            >
              <span className="text-xl font-mono font-extrabold leading-none">
                {daysUntil < 0 ? '✓' : daysUntil === 0 ? '0' : daysUntil}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider mt-1">
                {daysUntil < 0 ? 'Done' : daysUntil === 1 ? 'Day' : 'Days'}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: subject.color }}
                />
                <span className="text-xs font-mono font-bold text-muted">
                  {subject.code}
                </span>
                {isHighlighted ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-warn-soft text-warn border border-warn-border">
                    <BellRing className="w-3 h-3" />
                    7-Day Alert Active
                  </span>
                ) : daysUntil > 7 ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-surface-soft text-muted">
                    Alert starts in {daysUntil - 7}d
                  </span>
                ) : null}
              </div>

              <h3 className="text-base font-extrabold text-ink mt-1">
                {subject.name} — {exam.title}
              </h3>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-muted">
                <span className="inline-flex items-center gap-1 font-semibold text-ink">
                  <CalendarClock className="w-3.5 h-3.5 text-accent" />
                  {formatShortDate(exam.examDate)} ({getCountdownLabel(daysUntil)})
                </span>
                {exam.examTime && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-faint" />
                    {formatTime12h(exam.examTime)}
                  </span>
                )}
                {exam.venue && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-faint" />
                    {exam.venue}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 self-end sm:self-start">
            <button
              type="button"
              onClick={() => openEditModal(exam)}
              className="p-2 rounded-xl text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
              title="Edit Exam Details"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Remove "${exam.title}" for ${subject.code}?`)) {
                  onDeleteExam(exam.id);
                }
              }}
              className="p-2 rounded-xl text-muted hover:text-danger hover:bg-danger-soft cursor-pointer"
              title="Delete Exam"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clickable Attendance Eligibility Strip -> Opens Calculator */}
        <button
          type="button"
          onClick={() => onSimulateSubject && onSimulateSubject(subject.id)}
          className={`w-[calc(100%-2.5rem)] mx-5 mb-4 text-left rounded-xl px-4 py-3 border text-xs flex items-start sm:items-center justify-between gap-3 cursor-pointer hover:brightness-95 dark:hover:brightness-110 ${
            eligibilityBadge === 'shortage-critical'
              ? 'bg-danger-soft border-danger-border text-danger'
              : eligibilityBadge === 'shortage-recoverable' ||
                eligibilityBadge === 'borderline'
              ? 'bg-warn-soft border-warn-border text-warn'
              : 'bg-safe-soft border-safe-border text-safe'
          }`}
          title="Tap to simulate attendance recovery in Calculator"
        >
          <div className="flex items-start sm:items-center gap-2.5">
            {eligibilityBadge === 'eligible' ? (
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            )}
            <div>
              {eligibilityBadge === 'shortage-critical' ? (
                <>
                  <strong className="font-bold">
                    Critical Attendance Shortage ({stats.percentage?.toFixed(1)}% vs {stats.threshold}%)
                  </strong>
                  <p className="text-[11px] text-ink/85 mt-0.5">
                    Needs {stats.classesToRecover} classes, but only{' '}
                    <strong>{remainingClassesBeforeExam}</strong> scheduled before exam (max reachable:{' '}
                    <span className="font-mono font-bold">{maxReachablePct.toFixed(1)}%</span>). Contact faculty or submit medical/condonation docs early.
                  </p>
                </>
              ) : eligibilityBadge === 'shortage-recoverable' ? (
                <>
                  <strong className="font-bold">
                    Ineligible Right Now ({stats.percentage?.toFixed(1)}%) — Recoverable Before Exam!
                  </strong>
                  <p className="text-[11px] text-ink/85 mt-0.5">
                    Attend the next <strong>{stats.classesToRecover}</strong> of{' '}
                    <strong>{remainingClassesBeforeExam}</strong> remaining classes to cross {stats.threshold}% before exam day.
                  </p>
                </>
              ) : eligibilityBadge === 'borderline' ? (
                <>
                  <strong className="font-bold">
                    Eligible but Borderline ({stats.percentage?.toFixed(1)}%)
                  </strong>
                  <p className="text-[11px] text-ink/85 mt-0.5">
                    Do not skip any lectures before the exam — {stats.safeSkips} safe skip
                    {stats.safeSkips === 1 ? '' : 's'} remaining.
                  </p>
                </>
              ) : (
                <>
                  <strong className="font-bold">
                    Exam Eligible ({stats.percentage === null ? 'New' : `${stats.percentage.toFixed(1)}%`})
                  </strong>
                  <span className="ml-1.5 text-ink/80">
                    • {stats.safeSkips} safe skip{stats.safeSkips === 1 ? '' : 's'} buffer above {stats.threshold}%
                  </span>
                </>
              )}
            </div>
          </div>
          <Calculator className="w-4 h-4 shrink-0 opacity-75" />
        </button>

        {/* Syllabus Check-In Section */}
        <div className="px-5 pb-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-ink">Syllabus Check-In</span>
            <div className="flex items-center gap-3">
              {syllabusTotal > 0 && onSetAllSyllabusDone && (
                <button
                  type="button"
                  onClick={() => onSetAllSyllabusDone(exam.id, !allTopicsDone)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-accent hover:text-accent-hover cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  {allTopicsDone ? 'Reset' : 'Check All'}
                </button>
              )}
              <span className="font-mono font-bold text-accent">
                {syllabusCompleted}/{syllabusTotal} ({syllabusPercent}%)
              </span>
            </div>
          </div>

          <div className="h-2 bg-surface-soft rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                syllabusPercent === 100 ? 'bg-safe' : 'bg-accent'
              }`}
              style={{ width: `${syllabusPercent}%` }}
            />
          </div>

          <div className="space-y-1 pt-1">
            {(exam.syllabus || []).map((topic) => (
              <div
                key={topic.id}
                className="group flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-surface-hover border border-transparent hover:border-line transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onToggleSyllabus(exam.id, topic.id)}
                  className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                >
                  {topic.done ? (
                    <CheckCircle2 className="w-4 h-4 text-safe shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-faint shrink-0" />
                  )}
                  <span
                    className={`text-xs font-medium ${
                      topic.done ? 'line-through text-faint' : 'text-ink'
                    }`}
                  >
                    {topic.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSyllabus(exam.id, topic.id)}
                  className="opacity-60 sm:opacity-0 group-hover:opacity-100 p-1 text-faint hover:text-danger transition-opacity cursor-pointer"
                  title="Remove topic"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Inline Add Topic */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = (newTopicText[exam.id] || '').trim();
              if (!val) return;
              onAddSyllabus(exam.id, val);
              setNewTopicText((prev) => ({ ...prev, [exam.id]: '' }));
            }}
            className="flex items-center gap-2 pt-1"
          >
            <input
              type="text"
              value={newTopicText[exam.id] || ''}
              onChange={(e) =>
                setNewTopicText((prev) => ({ ...prev, [exam.id]: e.target.value }))
              }
              placeholder="Add syllabus topic or chapter..."
              className="flex-1 px-3 py-1.5 rounded-xl border border-line text-xs bg-surface-soft text-ink placeholder:text-faint"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent-hover cursor-pointer"
            >
              Add
            </button>
          </form>
        </div>

        {/* Auto-Generated 7-Day Study Sprint Drawer */}
        {dailyStudyPlan.length > 0 && (
          <div className="border-t border-line bg-surface-soft/50">
            <button
              type="button"
              onClick={() => togglePlan(exam.id)}
              className="w-full px-5 py-3 flex items-center justify-between text-xs font-bold text-accent hover:bg-accent-soft/50 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                Structured {Math.min(daysUntil || 1, 7)}-Day Study Sprint Plan
              </span>
              {isPlanOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {isPlanOpen && (
              <div className="px-5 pb-4 space-y-2 animate-soft-in">
                {dailyStudyPlan.map((step, idx) => (
                  <div
                    key={idx}
                    className="bg-surface rounded-xl border border-line p-3 flex items-start gap-3"
                  >
                    <div className="px-2 py-1 rounded-lg bg-accent-soft text-accent text-[11px] font-mono font-bold shrink-0">
                      {step.dayLabel}
                    </div>
                    <div className="min-w-0 text-xs flex-1">
                      <p className="font-bold text-ink">
                        {formatShortDate(step.dateKey)} — {step.focus}
                      </p>
                      {step.topics.length > 0 && (
                        <div className="mt-1.5 space-y-1">
                          {step.topics.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => onToggleSyllabus(exam.id, t.id)}
                              className="flex items-center gap-2 text-left text-muted hover:text-safe transition-colors cursor-pointer"
                              title="Tap to mark this topic done"
                            >
                              <Circle className="w-3.5 h-3.5 shrink-0 text-faint" />
                              <span>{t.title}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            7-Day Exam &amp; Study Countdown
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Automated alerts trigger 7 days before each exam, uniting syllabus check-ins with attendance eligibility.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {activeAlerts.length > 0 && onSendBrowserAlert && (
            <button
              type="button"
              onClick={handleTestAlert}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-surface border border-line text-ink text-xs font-bold hover:border-line-strong cursor-pointer"
            >
              {alertSent ? (
                <>
                  <Check className="w-3.5 h-3.5 text-safe" />
                  Alert Sent
                </>
              ) : (
                <>
                  <BellRing className="w-3.5 h-3.5 text-warn" />
                  Test Alert
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={openAddModal}
            disabled={subjects.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent-hover disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Exam
          </button>
        </div>
      </div>

      {/* Active 7-Day Window Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-warn animate-pulse" />
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink">
            Active 7-Day Countdown Window ({activeAlerts.length})
          </h3>
        </div>

        {activeAlerts.length === 0 ? (
          <div className="card-calm rounded-2xl p-8 text-center">
            <ShieldCheck className="w-9 h-9 text-safe mx-auto mb-2" />
            <p className="text-sm font-bold text-ink">
              No exams within the next 7 days
            </p>
            <p className="text-xs text-muted mt-1">
              AttendGuard will automatically trigger pre-exam study alerts as soon as any scheduled exam enters the 7-day window.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeAlerts.map((item) => renderExamCard(item, true))}
          </div>
        )}
      </section>

      {/* Upcoming > 7 Days */}
      {laterExams.length > 0 && (
        <section className="space-y-3 pt-2">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted">
            Upcoming Later ({laterExams.length})
          </h3>
          <div className="space-y-4">
            {laterExams.map((item) => renderExamCard(item, false))}
          </div>
        </section>
      )}

      {/* Past Exams */}
      {pastExams.length > 0 && (
        <section className="space-y-3 pt-2">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-faint">
            Completed Exams ({pastExams.length})
          </h3>
          <div className="space-y-4 opacity-75">
            {pastExams.map((item) => renderExamCard(item, false))}
          </div>
        </section>
      )}

      {/* Add / Edit Exam Modal */}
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
                {editingExam ? 'Edit Exam Details' : 'Schedule Exam & Study Alert'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-soft cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExam} className="p-5 space-y-4">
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
                  Exam Title *
                </label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Mid-Term Examination / Unit Test 2"
                  className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-sm"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Exam Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.examDate}
                    onChange={(e) => setForm({ ...form, examDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={form.examTime}
                    onChange={(e) => setForm({ ...form, examTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-xs font-semibold"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-ink mb-1">
                    Venue
                  </label>
                  <input
                    type="text"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    placeholder="Hall B"
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-xs"
                  />
                </div>
              </div>

              {!editingExam && (
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Syllabus Topics (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.syllabusRaw}
                    onChange={(e) => setForm({ ...form, syllabusRaw: e.target.value })}
                    placeholder={'Unit 1: Process Scheduling\nUnit 2: Deadlocks\nUnit 3: Virtual Memory'}
                    className="w-full px-3 py-2 rounded-xl border border-line bg-surface-soft text-ink text-xs"
                  />
                </div>
              )}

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
                  {editingExam ? 'Save Changes' : 'Save Exam'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
