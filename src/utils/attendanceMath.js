import { addDaysToKey, diffCalendarDays, getDayOfWeekIndex } from './dateUtils.js';

/**
 * Core attendance calculation using scaled integer arithmetic
 * to eliminate IEEE-754 floating-point boundary bugs (e.g. 7 / 0.7).
 */
export function calculateAttendanceStats(attended, absent, cancelled = 0, threshold = 75) {
  const safeAttended = Math.max(0, Math.floor(Number(attended) || 0));
  const safeAbsent = Math.max(0, Math.floor(Number(absent) || 0));
  const safeCancelled = Math.max(0, Math.floor(Number(cancelled) || 0));
  const target = Math.min(100, Math.max(1, Number(threshold) || 75));

  const totalHeld = safeAttended + safeAbsent;
  const totalScheduled = totalHeld + safeCancelled;

  if (totalHeld === 0) {
    return {
      attended: 0,
      absent: 0,
      cancelled: safeCancelled,
      totalHeld: 0,
      totalScheduled,
      threshold: target,
      percentage: null,
      isMeetingTarget: true,
      safeSkips: 0,
      classesToRecover: 0,
      status: 'untracked',
      projectedIfPresent: 100,
      projectedIfAbsent: 0,
    };
  }

  const percentage = (safeAttended / totalHeld) * 100;

  // Scale by 100 to support up to 2 decimal places accurately if ever passed
  const scale = 100;
  const targetScaled = Math.round(target * scale);
  const fullScaled = 100 * scale;

  const lhs = safeAttended * fullScaled;
  const rhs = targetScaled * totalHeld;
  const isMeetingTarget = lhs >= rhs;

  let safeSkips = 0;
  let classesToRecover = 0;

  if (isMeetingTarget) {
    // Largest k >= 0 such that attended / (totalHeld + k) >= target / 100
    safeSkips = Math.max(0, Math.floor((lhs - rhs) / targetScaled));
  } else {
    // Smallest n >= 1 such that (attended + n) / (totalHeld + n) >= target / 100
    if (targetScaled >= fullScaled) {
      classesToRecover = Infinity;
    } else {
      classesToRecover = Math.ceil((rhs - lhs) / (fullScaled - targetScaled));
    }
  }

  let status = 'safe';
  if (!isMeetingTarget) {
    status = 'danger';
  } else if (safeSkips === 0 || percentage < target + 5) {
    status = 'warning';
  }

  const projectedIfPresent = ((safeAttended + 1) / (totalHeld + 1)) * 100;
  const projectedIfAbsent = (safeAttended / (totalHeld + 1)) * 100;

  return {
    attended: safeAttended,
    absent: safeAbsent,
    cancelled: safeCancelled,
    totalHeld,
    totalScheduled,
    threshold: target,
    percentage,
    isMeetingTarget,
    safeSkips,
    classesToRecover,
    status,
    projectedIfPresent,
    projectedIfAbsent,
  };
}

/**
 * Aggregates a subject's baseline counts plus all individual attendance log entries.
 */
export function aggregateSubjectAttendance(subject, logs, globalThreshold = 75) {
  let attended = Number(subject.baselineAttended) || 0;
  let absent = Number(subject.baselineAbsent) || 0;
  let cancelled = Number(subject.baselineCancelled) || 0;

  for (const log of logs) {
    if (log.subjectId !== subject.id) continue;
    if (log.status === 'present') attended += 1;
    else if (log.status === 'absent') absent += 1;
    else if (log.status === 'cancelled') cancelled += 1;
  }

  const threshold = subject.targetThreshold ?? globalThreshold;
  return calculateAttendanceStats(attended, absent, cancelled, threshold);
}

/**
 * Simulates attendance after attending `futurePresent` and skipping `futureAbsent` classes.
 */
export function simulateAttendance(
  attended,
  absent,
  futurePresent = 0,
  futureAbsent = 0,
  threshold = 75
) {
  const current = calculateAttendanceStats(attended, absent, 0, threshold);
  const nextAttended = Math.max(0, attended + Math.max(0, Math.floor(futurePresent)));
  const nextAbsent = Math.max(0, absent + Math.max(0, Math.floor(futureAbsent)));
  const simulated = calculateAttendanceStats(nextAttended, nextAbsent, 0, threshold);

  const delta =
    current.percentage === null || simulated.percentage === null
      ? 0
      : simulated.percentage - current.percentage;

  return {
    current,
    simulated,
    delta,
  };
}

/**
 * Counts scheduled weekly timetable classes for a subject strictly between
 * `fromDateKey` (exclusive) and `toDateKey` (exclusive).
 */
export function countScheduledClassesBetween(subjectId, timetableSlots, fromDateKey, toDateKey) {
  const days = diffCalendarDays(fromDateKey, toDateKey);
  if (days <= 1) return 0;

  const slotsByDay = new Map();
  for (const slot of timetableSlots) {
    if (slot.subjectId !== subjectId) continue;
    slotsByDay.set(slot.dayOfWeek, (slotsByDay.get(slot.dayOfWeek) || 0) + 1);
  }

  if (slotsByDay.size === 0) return 0;

  let count = 0;
  for (let offset = 1; offset < days; offset += 1) {
    const key = addDaysToKey(fromDateKey, offset);
    const dow = getDayOfWeekIndex(key);
    count += slotsByDay.get(dow) || 0;
  }
  return count;
}

/**
 * Generates a structured pre-exam study plan over the remaining days (capped at 7 days)
 * distributing incomplete syllabus topics cleanly across days leading up to the exam.
 */
export function buildPreExamStudyPlan(syllabus = [], daysUntil = 0, todayKey) {
  const pendingTopics = syllabus.filter((item) => !item.done);
  if (daysUntil < 0) return [];
  if (daysUntil === 0) {
    return [
      {
        dayLabel: 'Exam Day',
        dateKey: todayKey,
        focus:
          pendingTopics.length > 0
            ? `Final rapid review: ${pendingTopics.map((t) => t.title).join(', ')}`
            : 'Quick formula & key concepts refresh before exam',
        topics: pendingTopics,
      },
    ];
  }

  const windowDays = Math.min(daysUntil, 7);
  const plan = [];

  if (pendingTopics.length === 0) {
    for (let i = 0; i < Math.min(windowDays, 3); i += 1) {
      const dateKey = addDaysToKey(todayKey, i);
      plan.push({
        dayLabel: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `Day ${i + 1}`,
        dateKey,
        focus:
          i === Math.min(windowDays, 3) - 1
            ? 'Full mock test & past year question papers'
            : 'Active recall revision & weak-spot drill',
        topics: [],
      });
    }
    return plan;
  }

  // Reserve the last day before exam for revision if more than 1 day remains
  const studyDays = windowDays > 1 ? windowDays - 1 : 1;
  const buckets = Array.from({ length: studyDays }, () => []);
  pendingTopics.forEach((topic, idx) => {
    buckets[idx % studyDays].push(topic);
  });

  for (let i = 0; i < studyDays; i += 1) {
    const dateKey = addDaysToKey(todayKey, i);
    const items = buckets[i];
    plan.push({
      dayLabel: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `Day ${i + 1}`,
      dateKey,
      focus:
        items.length > 0
          ? `Cover ${items.length} topic${items.length > 1 ? 's' : ''}`
          : 'Practice problems & formula sheet review',
      topics: items,
    });
  }

  if (windowDays > 1) {
    const revisionDateKey = addDaysToKey(todayKey, windowDays - 1);
    plan.push({
      dayLabel: 'Pre-Exam Day',
      dateKey: revisionDateKey,
      focus: 'Full syllabus revision, past papers & exam-day checklist',
      topics: [],
    });
  }

  return plan;
}

/**
 * Evaluates an exam's 7-day alert status, syllabus progress, and attendance eligibility projection.
 */
export function analyzeExamReadiness(exam, subject, subjectStats, timetableSlots, todayKey) {
  const daysUntil = diffCalendarDays(todayKey, exam.examDate);
  const isPast = daysUntil < 0;
  const isIn7DayWindow = daysUntil >= 0 && daysUntil <= 7;

  const syllabus = exam.syllabus || [];
  const syllabusTotal = syllabus.length;
  const syllabusCompleted = syllabus.filter((t) => t.done).length;
  const syllabusPercent =
    syllabusTotal === 0 ? 100 : Math.round((syllabusCompleted / syllabusTotal) * 100);

  const remainingClassesBeforeExam =
    daysUntil > 0
      ? countScheduledClassesBetween(subject.id, timetableSlots, todayKey, exam.examDate)
      : 0;

  const maxAttended = subjectStats.attended + remainingClassesBeforeExam;
  const maxHeld = subjectStats.totalHeld + remainingClassesBeforeExam;
  const maxReachablePct = maxHeld === 0 ? 100 : (maxAttended / maxHeld) * 100;

  const isEligibleNow = subjectStats.isMeetingTarget;
  const canRecoverBeforeExam =
    isEligibleNow || subjectStats.classesToRecover <= remainingClassesBeforeExam;

  let eligibilityBadge = 'eligible';
  if (!isEligibleNow && !canRecoverBeforeExam) {
    eligibilityBadge = 'shortage-critical';
  } else if (!isEligibleNow && canRecoverBeforeExam) {
    eligibilityBadge = 'shortage-recoverable';
  } else if (subjectStats.status === 'warning') {
    eligibilityBadge = 'borderline';
  }

  let urgencyLevel = 'upcoming';
  if (isPast) {
    urgencyLevel = 'past';
  } else if (isIn7DayWindow && (!isEligibleNow || daysUntil <= 2)) {
    urgencyLevel = 'critical';
  } else if (isIn7DayWindow) {
    urgencyLevel = 'active';
  }

  const dailyStudyPlan = buildPreExamStudyPlan(syllabus, daysUntil, todayKey);

  return {
    exam,
    subject,
    stats: subjectStats,
    daysUntil,
    isPast,
    isIn7DayWindow,
    syllabusTotal,
    syllabusCompleted,
    syllabusPercent,
    remainingClassesBeforeExam,
    maxReachablePct,
    isEligibleNow,
    canRecoverBeforeExam,
    eligibilityBadge,
    urgencyLevel,
    dailyStudyPlan,
  };
}
