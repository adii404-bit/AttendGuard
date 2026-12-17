import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { BellRing, CheckCircle2 } from 'lucide-react';
import { useAttendGuardStore } from './store/useAttendGuardStore';
import { useTheme } from './hooks/useTheme';
import {
  aggregateSubjectAttendance,
  analyzeExamReadiness,
} from './utils/attendanceMath';
import { toLocalDateKey, getCountdownLabel } from './utils/dateUtils';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { SubjectsView } from './components/SubjectsView';
import { CalculatorView } from './components/CalculatorView';
import { ExamCountdownView } from './components/ExamCountdownView';
import { TimetableView } from './components/TimetableView';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const store = useAttendGuardStore();
  const { state } = store;
  const { themePreference, setThemePreference, isDark, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Cross-view deep-link state so clicking any card/row opens the exact target context
  const [calcSubjectId, setCalcSubjectId] = useState(null);
  const [focusedExamId, setFocusedExamId] = useState(null);
  const [subjectsInitialFilter, setSubjectsInitialFilter] = useState('all');

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && curr.message === message ? null : curr));
    }, 3000);
  }, []);

  // Global Escape key closes settings modal
  useEffect(() => {
    if (!settingsOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen]);

  const todayKey = toLocalDateKey();

  const subjectStatsMap = useMemo(() => {
    const map = {};
    for (const subject of state.subjects) {
      map[subject.id] = aggregateSubjectAttendance(
        subject,
        state.logs,
        state.globalThreshold
      );
    }
    return map;
  }, [state.subjects, state.logs, state.globalThreshold]);

  const examAnalyses = useMemo(() => {
    const subjectMap = Object.fromEntries(state.subjects.map((s) => [s.id, s]));
    return state.exams
      .map((exam) => {
        const subject = subjectMap[exam.subjectId];
        if (!subject) return null;
        return analyzeExamReadiness(
          exam,
          subject,
          subjectStatsMap[subject.id],
          state.timetable,
          todayKey
        );
      })
      .filter(Boolean)
      .sort((a, b) => a.daysUntil - b.daysUntil);
  }, [state.exams, state.subjects, subjectStatsMap, state.timetable, todayKey]);

  const atRiskCount = useMemo(
    () =>
      state.subjects.filter((s) => subjectStatsMap[s.id]?.status === 'danger').length,
    [state.subjects, subjectStatsMap]
  );

  const activeExamAlerts = useMemo(
    () => examAnalyses.filter((e) => e.isIn7DayWindow),
    [examAnalyses]
  );

  // Navigation helpers
  const openCalculatorForSubject = useCallback((subjectId) => {
    setCalcSubjectId(subjectId);
    setActiveTab('calculator');
  }, []);

  const openExamWithFocus = useCallback((examId = null) => {
    setFocusedExamId(examId);
    setActiveTab('exams');
  }, []);

  const openSubjectsWithFilter = useCallback((filter = 'all') => {
    setSubjectsInitialFilter(filter);
    setActiveTab('subjects');
  }, []);

  const handleMarkSlot = useCallback(
    (date, slotId, subjectId, status) => {
      store.markSlotAttendance(date, slotId, subjectId, status);
      const sub = state.subjects.find((s) => s.id === subjectId);
      if (sub) {
        showToast(`${sub.code} updated → ${status.toUpperCase()}`, 'success');
      }
    },
    [store, state.subjects, showToast]
  );

  const handleMarkAllDayPresent = useCallback(
    (date, daySlots) => {
      store.markAllSlotsForDate(date, daySlots, 'present');
      showToast(`Marked all ${daySlots.length} classes as PRESENT`, 'success');
    },
    [store, showToast]
  );

  const handleLogExtra = useCallback(
    (date, subjectId, status, note) => {
      store.logExtraClass(date, subjectId, status, note);
      const sub = state.subjects.find((s) => s.id === subjectId);
      if (sub) {
        showToast(`Logged +1 ${status} for ${sub.code}`, 'success');
      }
    },
    [store, state.subjects, showToast]
  );

  const handleSendBrowserAlert = useCallback(async () => {
    const nextAlert = activeExamAlerts[0];
    const summaryText = nextAlert
      ? `${nextAlert.subject.code} ${nextAlert.exam.title} is ${getCountdownLabel(
          nextAlert.daysUntil
        )}! Attendance: ${
          nextAlert.stats.percentage === null
            ? 'New'
            : `${nextAlert.stats.percentage.toFixed(1)}%`
        } (${nextAlert.isEligibleNow ? 'Eligible' : 'Shortage Warning'}).`
      : 'AttendGuard alerts are active! You will be notified 7 days before each exam.';

    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        let perm = Notification.permission;
        if (perm === 'default') {
          perm = await Notification.requestPermission();
        }
        if (perm === 'granted') {
          new Notification('AttendGuard • 7-Day Exam Reminder', {
            body: summaryText,
          });
          showToast('7-day exam notification dispatched!', 'alert');
          return;
        }
      } catch {
        // Fallback to in-app toast
      }
    }
    showToast(summaryText, 'alert');
  }, [activeExamAlerts, showToast]);

  return (
    <div className="min-h-screen bg-canvas text-ink transition-colors duration-300">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'subjects') setSubjectsInitialFilter('all');
          setActiveTab(tab);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        atRiskCount={atRiskCount}
        activeExamAlertsCount={activeExamAlerts.length}
        studentName={state.studentName}
        semester={state.semester}
        isDemoMode={state.isDemoMode}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Area */}
      <main className="lg:pl-64 pb-24 lg:pb-12">
        <div key={activeTab} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-soft-in">
          {activeTab === 'dashboard' && (
            <DashboardView
              state={state}
              subjectStatsMap={subjectStatsMap}
              examAnalyses={examAnalyses}
              onMarkSlot={handleMarkSlot}
              onMarkAllDayPresent={handleMarkAllDayPresent}
              onLogExtra={handleLogExtra}
              onDeleteLog={store.deleteLog}
              onNavigate={setActiveTab}
              onOpenSubjects={openSubjectsWithFilter}
              onSimulateSubject={openCalculatorForSubject}
              onOpenExam={openExamWithFocus}
              onSendBrowserAlert={handleSendBrowserAlert}
              onResetDemo={() => {
                store.resetToDemoData();
                showToast('Loaded sample semester demo data!', 'success');
              }}
            />
          )}

          {activeTab === 'subjects' && (
            <SubjectsView
              subjects={state.subjects}
              subjectStatsMap={subjectStatsMap}
              logs={state.logs}
              globalThreshold={state.globalThreshold}
              initialFilter={subjectsInitialFilter}
              onSimulateSubject={openCalculatorForSubject}
              onAddSubject={(data) => {
                const sub = store.addSubject(data);
                showToast(`Added ${sub.code} — ${sub.name}`, 'success');
              }}
              onUpdateSubject={(id, updates) => {
                store.updateSubject(id, updates);
                showToast('Subject updated', 'success');
              }}
              onDeleteSubject={(id) => {
                store.deleteSubject(id);
                showToast('Subject deleted', 'info');
              }}
              onLogExtra={handleLogExtra}
              onDeleteLog={store.deleteLog}
            />
          )}

          {activeTab === 'calculator' && (
            <CalculatorView
              subjects={state.subjects}
              subjectStatsMap={subjectStatsMap}
              examAnalyses={examAnalyses}
              globalThreshold={state.globalThreshold}
              initialSubjectId={calcSubjectId}
              onOpenExam={openExamWithFocus}
              onNotify={showToast}
            />
          )}

          {activeTab === 'exams' && (
            <ExamCountdownView
              subjects={state.subjects}
              examAnalyses={examAnalyses}
              focusedExamId={focusedExamId}
              onAddExam={(data) => {
                store.addExam(data);
                showToast('Exam scheduled with 7-day countdown alert', 'success');
              }}
              onUpdateExam={(id, updates) => {
                store.updateExam(id, updates);
                showToast('Exam schedule updated', 'success');
              }}
              onSetAllSyllabusDone={(id, done) => {
                store.setAllSyllabusDone(id, done);
                showToast(done ? 'All syllabus topics marked done!' : 'Checklist reset', 'success');
              }}
              onDeleteExam={(id) => {
                store.deleteExam(id);
                showToast('Exam removed', 'info');
              }}
              onToggleSyllabus={store.toggleSyllabusItem}
              onAddSyllabus={store.addSyllabusItem}
              onDeleteSyllabus={store.deleteSyllabusItem}
              onSendBrowserAlert={handleSendBrowserAlert}
              onSimulateSubject={openCalculatorForSubject}
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableView
              subjects={state.subjects}
              subjectStatsMap={subjectStatsMap}
              timetable={state.timetable}
              logs={state.logs}
              onAddSlot={(data) => {
                store.addTimetableSlot(data);
                showToast('Timetable slot added', 'success');
              }}
              onDeleteSlot={(id) => {
                store.deleteTimetableSlot(id);
                showToast('Timetable slot removed', 'info');
              }}
              onMarkSlot={handleMarkSlot}
              onSimulateSubject={openCalculatorForSubject}
            />
          )}
        </div>
      </main>

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          state={state}
          themePreference={themePreference}
          onChangeTheme={setThemePreference}
          onClose={() => setSettingsOpen(false)}
          onUpdateSettings={(updates) => {
            store.updateSettings(updates);
            showToast('Settings saved', 'success');
          }}
          onResetDemo={() => {
            store.resetToDemoData();
            showToast('Sample semester restored!', 'success');
          }}
          onClearAll={() => {
            store.clearAllData();
            showToast('Workspace cleared — ready for your semester!', 'info');
          }}
          onImportJson={(json) => {
            store.importStateJson(json);
            showToast('Backup restored successfully!', 'success');
          }}
          onSendBrowserAlert={handleSendBrowserAlert}
        />
      )}

      {/* Subtle Floating Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm animate-soft-in">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-xs font-bold ${
              toast.tone === 'alert'
                ? 'bg-warn-soft text-warn border-warn-border'
                : 'bg-surface text-ink border-line-strong'
            }`}
          >
            {toast.tone === 'alert' ? (
              <BellRing className="w-4 h-4 text-warn shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-safe shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
