import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttendanceStats,
  aggregateSubjectAttendance,
  simulateAttendance,
  countScheduledClassesBetween,
  analyzeExamReadiness,
} from './attendanceMath.js';

test('calculateAttendanceStats: exact 75% boundary has 0 safe skips and warning status', () => {
  const res = calculateAttendanceStats(15, 5, 2, 75);
  assert.equal(res.totalHeld, 20);
  assert.equal(res.totalScheduled, 22);
  assert.equal(res.percentage, 75);
  assert.equal(res.isMeetingTarget, true);
  assert.equal(res.safeSkips, 0);
  assert.equal(res.classesToRecover, 0);
  assert.equal(res.status, 'warning');
});

test('calculateAttendanceStats: avoids floating point bugs on 70% boundary (7/10)', () => {
  const res = calculateAttendanceStats(7, 3, 0, 70);
  assert.equal(res.isMeetingTarget, true);
  assert.equal(res.safeSkips, 0);
  assert.equal(res.classesToRecover, 0);
});

test('calculateAttendanceStats: safe skips math matches exact floor formula', () => {
  // 18 / 20 = 90%; skipping 4 => 18 / 24 = 75%; skipping 5 => 18 / 25 = 72%
  const res = calculateAttendanceStats(18, 2, 0, 75);
  assert.equal(res.safeSkips, 4);
  assert.equal(res.status, 'safe');

  // 16 / 20 = 80%; skipping 1 => 16 / 21 = 76.19%; skipping 2 => 16 / 22 = 72.7%
  const res2 = calculateAttendanceStats(16, 4, 0, 75);
  assert.equal(res2.safeSkips, 1);
  assert.equal(res2.status, 'safe');
});

test('calculateAttendanceStats: recovery classes math matches exact ceil formula', () => {
  // 14 / 20 = 70%; need 4 consecutive => 18 / 24 = 75%
  const res = calculateAttendanceStats(14, 6, 1, 75);
  assert.equal(res.isMeetingTarget, false);
  assert.equal(res.safeSkips, 0);
  assert.equal(res.classesToRecover, 4);
  assert.equal(res.status, 'danger');

  // 13 / 20 = 65%; need 8 consecutive => 21 / 28 = 75%
  const res2 = calculateAttendanceStats(13, 7, 0, 75);
  assert.equal(res2.classesToRecover, 8);
});

test('calculateAttendanceStats: handles zero held classes without NaN or false alarm', () => {
  const res = calculateAttendanceStats(0, 0, 3, 75);
  assert.equal(res.percentage, null);
  assert.equal(res.status, 'untracked');
  assert.equal(res.safeSkips, 0);
  assert.equal(res.classesToRecover, 0);
});

test('aggregateSubjectAttendance: combines baseline + logs and ignores cancelled in denominator', () => {
  const subject = { id: 's1', baselineAttended: 10, baselineAbsent: 4, baselineCancelled: 1 };
  const logs = [
    { subjectId: 's1', status: 'present' },
    { subjectId: 's1', status: 'present' },
    { subjectId: 's1', status: 'cancelled' },
    { subjectId: 's2', status: 'absent' },
  ];
  const stats = aggregateSubjectAttendance(subject, logs, 75);
  assert.equal(stats.attended, 12);
  assert.equal(stats.absent, 4);
  assert.equal(stats.cancelled, 2);
  assert.equal(stats.totalHeld, 16);
  assert.equal(stats.percentage, 75);
});

test('simulateAttendance: calculates accurate delta and new recovery status', () => {
  const sim = simulateAttendance(14, 6, 4, 0, 75);
  assert.equal(sim.current.percentage, 70);
  assert.equal(sim.simulated.percentage, 75);
  assert.equal(sim.simulated.isMeetingTarget, true);
  assert.equal(sim.delta, 5);
});

test('countScheduledClassesBetween & analyzeExamReadiness: flags 7-day alert and exam recoverability', () => {
  // 2026-12-17 is Thursday (4). Exam on 2026-12-21 is Monday (1) => 4 days away.
  // Days strictly between: Fri (5), Sat (6), Sun (0)
  const slots = [
    { id: 't1', subjectId: 'os', dayOfWeek: 5 },
    { id: 't2', subjectId: 'os', dayOfWeek: 1 },
  ];
  const remaining = countScheduledClassesBetween('os', slots, '2026-12-17', '2026-12-21');
  assert.equal(remaining, 1); // Only Friday falls strictly between Thu and Mon

  const subject = { id: 'os', name: 'Operating Systems' };
  const stats = calculateAttendanceStats(13, 7, 0, 75); // Needs 8 classes
  const exam = {
    id: 'e1',
    subjectId: 'os',
    title: 'End-Sem Exam',
    examDate: '2026-12-21',
    syllabus: [
      { id: 'u1', title: 'Scheduling', done: true },
      { id: 'u2', title: 'Deadlocks', done: false },
    ],
  };

  const readiness = analyzeExamReadiness(exam, subject, stats, slots, '2026-12-17');
  assert.equal(readiness.daysUntil, 4);
  assert.equal(readiness.isIn7DayWindow, true);
  assert.equal(readiness.remainingClassesBeforeExam, 1);
  assert.equal(readiness.canRecoverBeforeExam, false);
  assert.equal(readiness.eligibilityBadge, 'shortage-critical');
  assert.equal(readiness.urgencyLevel, 'critical');
  assert.equal(readiness.syllabusPercent, 50);
  assert.ok(readiness.dailyStudyPlan.length > 0);
});
