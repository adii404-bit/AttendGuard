import { useState, useEffect, useCallback } from 'react';
import { createDemoState, createEmptyState } from '../data/demoData';

const STORAGE_KEY = 'attendguard_state_v1';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.subjects) && Array.isArray(parsed.logs)) {
        return {
          studentName: parsed.studentName || 'Student',
          semester: parsed.semester || 'Current Semester',
          globalThreshold: Number(parsed.globalThreshold) || 75,
          notificationsEnabled: Boolean(parsed.notificationsEnabled),
          isDemoMode: Boolean(parsed.isDemoMode),
          subjects: parsed.subjects,
          timetable: Array.isArray(parsed.timetable) ? parsed.timetable : [],
          logs: parsed.logs,
          exams: Array.isArray(parsed.exams) ? parsed.exams : [],
        };
      }
    }
  } catch {
    // Fall back to fresh demo data if localStorage is unavailable or corrupt
  }
  return createDemoState();
}

export function useAttendGuardStore() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // One-tap mark attendance for a timetable slot on a given date
  // Tapping the same status toggles it off (undo) so accidental taps are effortless to fix.
  const markSlotAttendance = useCallback((date, slotId, subjectId, status, note = '') => {
    setState((prev) => {
      const existingIdx = prev.logs.findIndex(
        (l) => l.date === date && l.slotId === slotId
      );

      if (existingIdx !== -1) {
        const existing = prev.logs[existingIdx];
        if (existing.status === status) {
          // Toggle off (unmark)
          const nextLogs = [...prev.logs];
          nextLogs.splice(existingIdx, 1);
          return { ...prev, logs: nextLogs };
        }
        const nextLogs = [...prev.logs];
        nextLogs[existingIdx] = {
          ...existing,
          status,
          note: note || existing.note || '',
          timestamp: new Date().toISOString(),
        };
        return { ...prev, logs: nextLogs };
      }

      const newLog = {
        id: `log-${date}-${slotId}-${Date.now()}`,
        date,
        subjectId,
        slotId,
        status,
        note,
        timestamp: new Date().toISOString(),
      };
      return { ...prev, logs: [newLog, ...prev.logs] };
    });
  }, []);

  // Mark all scheduled slots for a given date with a single tap
  const markAllSlotsForDate = useCallback((date, daySlots, status = 'present') => {
    setState((prev) => {
      const nextLogs = [...prev.logs];
      const nowIso = new Date().toISOString();
      for (const slot of daySlots) {
        const idx = nextLogs.findIndex((l) => l.date === date && l.slotId === slot.id);
        if (idx !== -1) {
          nextLogs[idx] = { ...nextLogs[idx], status, timestamp: nowIso };
        } else {
          nextLogs.unshift({
            id: `log-${date}-${slot.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            date,
            subjectId: slot.subjectId,
            slotId: slot.id,
            status,
            note: '',
            timestamp: nowIso,
          });
        }
      }
      return { ...prev, logs: nextLogs };
    });
  }, []);

  // Log an extra/ad-hoc class outside the regular timetable
  const logExtraClass = useCallback((date, subjectId, status, note = 'Extra class') => {
    setState((prev) => {
      const newLog = {
        id: `extra-${date}-${subjectId}-${Date.now()}`,
        date,
        subjectId,
        slotId: null,
        isExtra: true,
        status,
        note,
        timestamp: new Date().toISOString(),
      };
      return { ...prev, logs: [newLog, ...prev.logs] };
    });
  }, []);

  const deleteLog = useCallback((logId) => {
    setState((prev) => ({
      ...prev,
      logs: prev.logs.filter((l) => l.id !== logId),
    }));
  }, []);

  // Subjects CRUD
  const addSubject = useCallback((subjectData) => {
    const newSubject = {
      id: `sub-${Date.now()}`,
      code: subjectData.code.trim().toUpperCase(),
      name: subjectData.name.trim(),
      instructor: (subjectData.instructor || '').trim(),
      credits: Number(subjectData.credits) || 3,
      color: subjectData.color || '#4F46E5',
      baselineAttended: Math.max(0, Number(subjectData.baselineAttended) || 0),
      baselineAbsent: Math.max(0, Number(subjectData.baselineAbsent) || 0),
      baselineCancelled: Math.max(0, Number(subjectData.baselineCancelled) || 0),
      targetThreshold: Number(subjectData.targetThreshold) || 75,
    };
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, newSubject],
    }));
    return newSubject;
  }, []);

  const updateSubject = useCallback((subjectId, updates) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId ? { ...s, ...updates } : s
      ),
    }));
  }, []);

  const deleteSubject = useCallback((subjectId) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== subjectId),
      timetable: prev.timetable.filter((t) => t.subjectId !== subjectId),
      logs: prev.logs.filter((l) => l.subjectId !== subjectId),
      exams: prev.exams.filter((e) => e.subjectId !== subjectId),
    }));
  }, []);

  // Timetable CRUD
  const addTimetableSlot = useCallback((slotData) => {
    const newSlot = {
      id: `tt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      subjectId: slotData.subjectId,
      dayOfWeek: Number(slotData.dayOfWeek),
      startTime: slotData.startTime,
      endTime: slotData.endTime,
      room: (slotData.room || '').trim(),
    };
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, newSlot].sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      ),
    }));
  }, []);

  const deleteTimetableSlot = useCallback((slotId) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((t) => t.id !== slotId),
    }));
  }, []);

  // Exams & Syllabus CRUD
  const addExam = useCallback((examData) => {
    const newExam = {
      id: `exam-${Date.now()}`,
      subjectId: examData.subjectId,
      title: examData.title.trim(),
      examDate: examData.examDate,
      examTime: examData.examTime || '09:30',
      venue: (examData.venue || '').trim(),
      syllabus: (examData.syllabus || []).map((title, idx) => ({
        id: `syl-${Date.now()}-${idx}`,
        title: typeof title === 'string' ? title : title.title,
        done: typeof title === 'string' ? false : Boolean(title.done),
      })),
    };
    setState((prev) => ({
      ...prev,
      exams: [...prev.exams, newExam],
    }));
  }, []);

  const updateExam = useCallback((examId, updates) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((exam) =>
        exam.id === examId ? { ...exam, ...updates } : exam
      ),
    }));
  }, []);

  const setAllSyllabusDone = useCallback((examId, done) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((exam) => {
        if (exam.id !== examId) return exam;
        return {
          ...exam,
          syllabus: (exam.syllabus || []).map((topic) => ({ ...topic, done })),
        };
      }),
    }));
  }, []);

  const deleteExam = useCallback((examId) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== examId),
    }));
  }, []);

  const toggleSyllabusItem = useCallback((examId, topicId) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((exam) => {
        if (exam.id !== examId) return exam;
        return {
          ...exam,
          syllabus: (exam.syllabus || []).map((topic) =>
            topic.id === topicId ? { ...topic, done: !topic.done } : topic
          ),
        };
      }),
    }));
  }, []);

  const addSyllabusItem = useCallback((examId, title) => {
    const clean = title.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((exam) => {
        if (exam.id !== examId) return exam;
        return {
          ...exam,
          syllabus: [
            ...(exam.syllabus || []),
            { id: `syl-${Date.now()}`, title: clean, done: false },
          ],
        };
      }),
    }));
  }, []);

  const deleteSyllabusItem = useCallback((examId, topicId) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((exam) => {
        if (exam.id !== examId) return exam;
        return {
          ...exam,
          syllabus: (exam.syllabus || []).filter((t) => t.id !== topicId),
        };
      }),
    }));
  }, []);

  // Global Settings & Demo Data controls
  const updateSettings = useCallback((updates) => {
    setState((prev) => {
      const next = { ...prev, ...updates };
      // If applyThresholdToAll is requested, update all subject thresholds too
      if (updates.applyThresholdToAll && updates.globalThreshold) {
        next.subjects = prev.subjects.map((s) => ({
          ...s,
          targetThreshold: Number(updates.globalThreshold),
        }));
        delete next.applyThresholdToAll;
      }
      return next;
    });
  }, []);

  const resetToDemoData = useCallback(() => {
    setState(createDemoState());
  }, []);

  const clearAllData = useCallback(() => {
    setState(createEmptyState());
  }, []);

  const importStateJson = useCallback((jsonText) => {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.subjects)) {
      throw new Error('Invalid AttendGuard backup file.');
    }
    setState({
      studentName: parsed.studentName || 'Student',
      semester: parsed.semester || 'Current Semester',
      globalThreshold: Number(parsed.globalThreshold) || 75,
      notificationsEnabled: Boolean(parsed.notificationsEnabled),
      isDemoMode: false,
      subjects: parsed.subjects,
      timetable: Array.isArray(parsed.timetable) ? parsed.timetable : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      exams: Array.isArray(parsed.exams) ? parsed.exams : [],
    });
  }, []);

  return {
    state,
    markSlotAttendance,
    markAllSlotsForDate,
    logExtraClass,
    deleteLog,
    addSubject,
    updateSubject,
    deleteSubject,
    addTimetableSlot,
    deleteTimetableSlot,
    addExam,
    updateExam,
    setAllSyllabusDone,
    deleteExam,
    toggleSyllabusItem,
    addSyllabusItem,
    deleteSyllabusItem,
    updateSettings,
    resetToDemoData,
    clearAllData,
    importStateJson,
  };
}
