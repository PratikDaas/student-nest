'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  Subject,
  Task,
  StudyPlan,
  TimetableEntry,
  Note,
  Assignment,
  Exam,
  AttendanceRecord,
  GpaRecord,
  PomodoroLog,
  CalendarEvent,
  PersonalGoal,
  AcademicFile,
  StudentProfile,
  FullBackupData,
  AssignmentStatus,
  AttendanceStatus,
} from './types';
import {
  getAllFromStore,
  saveToStore,
  deleteFromStore,
  exportAllData,
  importAllData,
  wipeAllData,
  seedSampleData,
} from './db';

interface ToastState {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface DataContextType {
  // Profile & Theme
  profile: StudentProfile;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  isDarkMode: boolean;

  // Collections
  subjects: Subject[];
  tasks: Task[];
  studyPlans: StudyPlan[];
  timetable: TimetableEntry[];
  notes: Note[];
  assignments: Assignment[];
  exams: Exam[];
  attendance: AttendanceRecord[];
  gpaRecords: GpaRecord[];
  pomodoroLogs: PomodoroLog[];
  calendarEvents: CalendarEvent[];
  goals: PersonalGoal[];
  files: AcademicFile[];

  // Loading state
  isLoading: boolean;

  // CRUD Actions
  saveSubject: (subject: Subject) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;

  saveTask: (task: Task) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  saveStudyPlan: (plan: StudyPlan) => Promise<void>;
  toggleStudyPlan: (id: string) => Promise<void>;
  deleteStudyPlan: (id: string) => Promise<void>;

  saveTimetableEntry: (entry: TimetableEntry) => Promise<void>;
  deleteTimetableEntry: (id: string) => Promise<void>;

  saveNote: (note: Note) => Promise<void>;
  togglePinNote: (id: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;

  saveAssignment: (assignment: Assignment) => Promise<void>;
  updateAssignmentStatus: (id: string, status: AssignmentStatus) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;

  saveExam: (exam: Exam) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;

  saveAttendance: (record: AttendanceRecord) => Promise<void>;
  deleteAttendance: (id: string) => Promise<void>;
  quickMarkAttendance: (subjectId: string, status: AttendanceStatus) => Promise<void>;

  saveGpaRecord: (record: GpaRecord) => Promise<void>;
  deleteGpaRecord: (id: string) => Promise<void>;

  savePomodoroLog: (log: PomodoroLog) => Promise<void>;

  saveCalendarEvent: (event: CalendarEvent) => Promise<void>;
  deleteCalendarEvent: (id: string) => Promise<void>;

  saveGoal: (goal: PersonalGoal) => Promise<void>;
  toggleGoalMilestone: (goalId: string, milestoneId: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  saveFile: (file: AcademicFile) => Promise<void>;
  deleteFile: (id: string) => Promise<void>;

  // System actions
  loadSampleData: () => Promise<void>;
  exportBackup: () => Promise<void>;
  importBackup: (file: File) => Promise<boolean>;
  resetAll: () => Promise<void>;

  // Toasts
  toasts: ToastState[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const defaultProfile: StudentProfile = {
  studentName: '',
  educationLevel: 'College / Undergraduate',
  institution: '',
  course: 'Computer Science & Engineering',
  semester: 'Semester 5',
  targetAttendancePercent: 75,
};

const DataContext = createContext<DataContextType | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<StudentProfile>(defaultProfile);
  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>('system');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastState[]>([]);

  // Collections state
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [gpaRecords, setGpaRecords] = useState<GpaRecord[]>([]);
  const [pomodoroLogs, setPomodoroLogs] = useState<PomodoroLog[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [goals, setGoals] = useState<PersonalGoal[]>([]);
  const [files, setFiles] = useState<AcademicFile[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Theme application
  const applyTheme = useCallback((currentTheme: 'light' | 'dark' | 'system') => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    let dark = false;
    if (currentTheme === 'dark') {
      dark = true;
    } else if (currentTheme === 'light') {
      dark = false;
    } else {
      dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    setIsDarkMode(dark);
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  const setTheme = useCallback(
    (newTheme: 'light' | 'dark' | 'system') => {
      setThemeState(newTheme);
      if (typeof window !== 'undefined') {
        localStorage.setItem('student_nest_theme', newTheme);
      }
      applyTheme(newTheme);
    },
    [applyTheme]
  );

  // Initialize theme, profile & database
  const loadAllDatabaseData = useCallback(async () => {
    try {
      const [
        s,
        t,
        sp,
        tt,
        n,
        a,
        e,
        att,
        gp,
        pm,
        ce,
        g,
        f,
      ] = await Promise.all([
        getAllFromStore<Subject>('subjects'),
        getAllFromStore<Task>('tasks'),
        getAllFromStore<StudyPlan>('studyPlans'),
        getAllFromStore<TimetableEntry>('timetable'),
        getAllFromStore<Note>('notes'),
        getAllFromStore<Assignment>('assignments'),
        getAllFromStore<Exam>('exams'),
        getAllFromStore<AttendanceRecord>('attendance'),
        getAllFromStore<GpaRecord>('gpaRecords'),
        getAllFromStore<PomodoroLog>('pomodoroLogs'),
        getAllFromStore<CalendarEvent>('calendarEvents'),
        getAllFromStore<PersonalGoal>('goals'),
        getAllFromStore<AcademicFile>('files'),
      ]);

      setSubjects(s);
      setTasks(t);
      setStudyPlans(sp);
      setTimetable(tt);
      setNotes(n);
      setAssignments(a);
      setExams(e);
      setAttendance(att);
      setGpaRecords(gp);
      setPomodoroLogs(pm);
      setCalendarEvents(ce);
      setGoals(g);
      setFiles(f);
    } catch (err) {
      console.error('Failed to load initial data from IndexedDB:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Load theme
    const savedTheme = (localStorage.getItem('student_nest_theme') as 'light' | 'dark' | 'system') || 'system';
    setThemeState(savedTheme);
    applyTheme(savedTheme);

    // Watch system color scheme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = () => {
      const current = (localStorage.getItem('student_nest_theme') as 'light' | 'dark' | 'system') || 'system';
      if (current === 'system') {
        applyTheme('system');
      }
    };
    mediaQuery.addEventListener('change', handleMediaChange);

    // Load profile
    try {
      const savedProfile = localStorage.getItem('student_nest_profile');
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
    } catch (e) {
      console.error('Error reading profile from localStorage:', e);
    }

    loadAllDatabaseData();

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, [applyTheme, loadAllDatabaseData]);

  const updateProfile = useCallback(
    (updates: Partial<StudentProfile>) => {
      setProfile((prev) => {
        const updated = { ...prev, ...updates };
        if (typeof window !== 'undefined') {
          localStorage.setItem('student_nest_profile', JSON.stringify(updated));
        }
        return updated;
      });
      showToast('Profile updated', 'success');
    },
    [showToast]
  );

  // CRUD - Subjects
  const saveSubject = useCallback(
    async (subject: Subject) => {
      await saveToStore('subjects', subject);
      setSubjects((prev) => {
        const index = prev.findIndex((s) => s.id === subject.id);
        if (index >= 0) {
          const next = [...prev];
          next[index] = subject;
          return next;
        }
        return [...prev, subject];
      });
      showToast(`Subject "${subject.name}" saved`, 'success');
    },
    [showToast]
  );

  const deleteSubject = useCallback(
    async (id: string) => {
      await deleteFromStore('subjects', id);
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      showToast('Subject deleted', 'info');
    },
    [showToast]
  );

  // CRUD - Tasks
  const saveTask = useCallback(
    async (task: Task) => {
      await saveToStore('tasks', task);
      setTasks((prev) => {
        const index = prev.findIndex((t) => t.id === task.id);
        if (index >= 0) {
          const next = [...prev];
          next[index] = task;
          return next;
        }
        return [...prev, task];
      });
      showToast(`Task "${task.title}" saved`, 'success');
    },
    [showToast]
  );

  const toggleTask = useCallback(async (id: string) => {
    setTasks((prev) => {
      const next = prev.map((t) => {
        if (t.id === id) {
          const completed = !t.completed;
          const updated = {
            ...t,
            completed,
            completedAt: completed ? new Date().toISOString() : undefined,
          };
          saveToStore('tasks', updated);
          return updated;
        }
        return t;
      });
      return next;
    });
  }, []);

  const deleteTask = useCallback(
    async (id: string) => {
      await deleteFromStore('tasks', id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast('Task removed', 'info');
    },
    [showToast]
  );

  // CRUD - Study Plans
  const saveStudyPlan = useCallback(
    async (plan: StudyPlan) => {
      await saveToStore('studyPlans', plan);
      setStudyPlans((prev) => {
        const idx = prev.findIndex((p) => p.id === plan.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = plan;
          return next;
        }
        return [...prev, plan];
      });
      showToast('Study session planned', 'success');
    },
    [showToast]
  );

  const toggleStudyPlan = useCallback(async (id: string) => {
    setStudyPlans((prev) => {
      const next = prev.map((p) => {
        if (p.id === id) {
          const completed = !p.completed;
          const updated = {
            ...p,
            completed,
            actualMinutes: completed ? p.durationMinutes : undefined,
          };
          saveToStore('studyPlans', updated);
          return updated;
        }
        return p;
      });
      return next;
    });
  }, []);

  const deleteStudyPlan = useCallback(
    async (id: string) => {
      await deleteFromStore('studyPlans', id);
      setStudyPlans((prev) => prev.filter((p) => p.id !== id));
      showToast('Study plan deleted', 'info');
    },
    [showToast]
  );

  // CRUD - Timetable
  const saveTimetableEntry = useCallback(
    async (entry: TimetableEntry) => {
      await saveToStore('timetable', entry);
      setTimetable((prev) => {
        const idx = prev.findIndex((e) => e.id === entry.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = entry;
          return next;
        }
        return [...prev, entry];
      });
      showToast('Class schedule entry saved', 'success');
    },
    [showToast]
  );

  const deleteTimetableEntry = useCallback(
    async (id: string) => {
      await deleteFromStore('timetable', id);
      setTimetable((prev) => prev.filter((e) => e.id !== id));
      showToast('Timetable period removed', 'info');
    },
    [showToast]
  );

  // CRUD - Notes
  const saveNote = useCallback(
    async (note: Note) => {
      await saveToStore('notes', note);
      setNotes((prev) => {
        const idx = prev.findIndex((n) => n.id === note.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = note;
          return next;
        }
        return [note, ...prev];
      });
      showToast('Note saved', 'success');
    },
    [showToast]
  );

  const togglePinNote = useCallback(async (id: string) => {
    setNotes((prev) => {
      const next = prev.map((n) => {
        if (n.id === id) {
          const updated = { ...n, isPinned: !n.isPinned, updatedAt: new Date().toISOString() };
          saveToStore('notes', updated);
          return updated;
        }
        return n;
      });
      return next;
    });
  }, []);

  const deleteNote = useCallback(
    async (id: string) => {
      await deleteFromStore('notes', id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Note deleted', 'info');
    },
    [showToast]
  );

  // CRUD - Assignments
  const saveAssignment = useCallback(
    async (assignment: Assignment) => {
      await saveToStore('assignments', assignment);
      setAssignments((prev) => {
        const idx = prev.findIndex((a) => a.id === assignment.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = assignment;
          return next;
        }
        return [...prev, assignment];
      });
      showToast('Assignment saved', 'success');
    },
    [showToast]
  );

  const updateAssignmentStatus = useCallback(async (id: string, status: AssignmentStatus) => {
    setAssignments((prev) => {
      const next = prev.map((a) => {
        if (a.id === id) {
          const updated = { ...a, status };
          saveToStore('assignments', updated);
          return updated;
        }
        return a;
      });
      return next;
    });
  }, []);

  const deleteAssignment = useCallback(
    async (id: string) => {
      await deleteFromStore('assignments', id);
      setAssignments((prev) => prev.filter((a) => a.id !== id));
      showToast('Assignment deleted', 'info');
    },
    [showToast]
  );

  // CRUD - Exams
  const saveExam = useCallback(
    async (exam: Exam) => {
      await saveToStore('exams', exam);
      setExams((prev) => {
        const idx = prev.findIndex((e) => e.id === exam.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = exam;
          return next;
        }
        return [...prev, exam];
      });
      showToast(`Exam "${exam.title}" saved`, 'success');
    },
    [showToast]
  );

  const deleteExam = useCallback(
    async (id: string) => {
      await deleteFromStore('exams', id);
      setExams((prev) => prev.filter((e) => e.id !== id));
      showToast('Exam removed', 'info');
    },
    [showToast]
  );

  // CRUD - Attendance
  const saveAttendance = useCallback(
    async (record: AttendanceRecord) => {
      await saveToStore('attendance', record);
      setAttendance((prev) => {
        const idx = prev.findIndex((a) => a.id === record.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = record;
          return next;
        }
        return [record, ...prev];
      });
      showToast(`Marked ${record.status}`, 'success');
    },
    [showToast]
  );

  const deleteAttendance = useCallback(
    async (id: string) => {
      await deleteFromStore('attendance', id);
      setAttendance((prev) => prev.filter((a) => a.id !== id));
      showToast('Attendance entry deleted', 'info');
    },
    [showToast]
  );

  const quickMarkAttendance = useCallback(
    async (subjectId: string, status: AttendanceStatus) => {
      const record: AttendanceRecord = {
        id: 'att-' + Math.random().toString(36).substring(2, 9),
        subjectId,
        date: new Date().toISOString().split('T')[0],
        status,
        createdAt: new Date().toISOString(),
      };
      await saveAttendance(record);
    },
    [saveAttendance]
  );

  // CRUD - GPA
  const saveGpaRecord = useCallback(
    async (record: GpaRecord) => {
      await saveToStore('gpaRecords', record);
      setGpaRecords((prev) => {
        const idx = prev.findIndex((g) => g.id === record.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = record;
          return next;
        }
        return [...prev, record];
      });
      showToast(`Semester GPA calculation saved (${record.semesterGpa.toFixed(2)})`, 'success');
    },
    [showToast]
  );

  const deleteGpaRecord = useCallback(
    async (id: string) => {
      await deleteFromStore('gpaRecords', id);
      setGpaRecords((prev) => prev.filter((g) => g.id !== id));
      showToast('GPA record deleted', 'info');
    },
    [showToast]
  );

  // CRUD - Pomodoro Log
  const savePomodoroLog = useCallback(
    async (log: PomodoroLog) => {
      await saveToStore('pomodoroLogs', log);
      setPomodoroLogs((prev) => [log, ...prev]);
      showToast(`Focus session logged (${log.durationMinutes} min)`, 'success');
    },
    [showToast]
  );

  // CRUD - Calendar Events
  const saveCalendarEvent = useCallback(
    async (event: CalendarEvent) => {
      await saveToStore('calendarEvents', event);
      setCalendarEvents((prev) => {
        const idx = prev.findIndex((e) => e.id === event.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = event;
          return next;
        }
        return [...prev, event];
      });
      showToast('Calendar event saved', 'success');
    },
    [showToast]
  );

  const deleteCalendarEvent = useCallback(
    async (id: string) => {
      await deleteFromStore('calendarEvents', id);
      setCalendarEvents((prev) => prev.filter((e) => e.id !== id));
      showToast('Event removed', 'info');
    },
    [showToast]
  );

  // CRUD - Goals
  const saveGoal = useCallback(
    async (goal: PersonalGoal) => {
      await saveToStore('goals', goal);
      setGoals((prev) => {
        const idx = prev.findIndex((g) => g.id === goal.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = goal;
          return next;
        }
        return [...prev, goal];
      });
      showToast(`Goal "${goal.title}" saved`, 'success');
    },
    [showToast]
  );

  const toggleGoalMilestone = useCallback(async (goalId: string, milestoneId: string) => {
    setGoals((prev) => {
      const next = prev.map((g) => {
        if (g.id === goalId) {
          const updatedMilestones = g.milestones.map((m) =>
            m.id === milestoneId ? { ...m, done: !m.done } : m
          );
          const doneCount = updatedMilestones.filter((m) => m.done).length;
          const calculatedProgress =
            updatedMilestones.length > 0
              ? Math.round((doneCount / updatedMilestones.length) * 100)
              : g.progress;
          const updated: PersonalGoal = {
            ...g,
            milestones: updatedMilestones,
            progress: calculatedProgress,
            status: calculatedProgress === 100 ? 'completed' : g.status,
          };
          saveToStore('goals', updated);
          return updated;
        }
        return g;
      });
      return next;
    });
  }, []);

  const deleteGoal = useCallback(
    async (id: string) => {
      await deleteFromStore('goals', id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
      showToast('Goal deleted', 'info');
    },
    [showToast]
  );

  // CRUD - Files
  const saveFile = useCallback(
    async (file: AcademicFile) => {
      await saveToStore('files', file);
      setFiles((prev) => [file, ...prev]);
      showToast(`File "${file.name}" saved locally`, 'success');
    },
    [showToast]
  );

  const deleteFile = useCallback(
    async (id: string) => {
      await deleteFromStore('files', id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
      showToast('File deleted', 'info');
    },
    [showToast]
  );

  // Actions
  const loadSampleData = useCallback(async () => {
    setIsLoading(true);
    try {
      await seedSampleData();
      await loadAllDatabaseData();
      showToast('Sample academic data loaded successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to load sample data', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [loadAllDatabaseData, showToast]);

  const exportBackup = useCallback(async () => {
    try {
      const backup = await exportAllData(profile);
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute(
        'download',
        `student-nest-backup-${new Date().toISOString().slice(0, 10)}.json`
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('Academic data backup downloaded as JSON', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to export backup data', 'error');
    }
  }, [profile, showToast]);

  const importBackup = useCallback(
    async (file: File): Promise<boolean> => {
      try {
        const text = await file.text();
        const data = JSON.parse(text) as FullBackupData;
        if (!data || typeof data !== 'object') {
          showToast('Invalid JSON backup file structure', 'error');
          return false;
        }

        await importAllData(data);
        if (data.profile) {
          setProfile(data.profile);
          localStorage.setItem('student_nest_profile', JSON.stringify(data.profile));
        }
        await loadAllDatabaseData();
        showToast('All academic data restored successfully!', 'success');
        return true;
      } catch (err) {
        console.error(err);
        showToast('Error importing backup: file may be corrupt or invalid', 'error');
        return false;
      }
    },
    [loadAllDatabaseData, showToast]
  );

  const resetAll = useCallback(async () => {
    try {
      await wipeAllData();
      if (typeof window !== 'undefined') {
        localStorage.removeItem('student_nest_profile');
      }
      setProfile(defaultProfile);
      setSubjects([]);
      setTasks([]);
      setStudyPlans([]);
      setTimetable([]);
      setNotes([]);
      setAssignments([]);
      setExams([]);
      setAttendance([]);
      setGpaRecords([]);
      setPomodoroLogs([]);
      setCalendarEvents([]);
      setGoals([]);
      setFiles([]);
      showToast('All local student data has been reset', 'info');
    } catch (err) {
      console.error(err);
      showToast('Failed to reset local data', 'error');
    }
  }, [showToast]);

  const value = useMemo(
    () => ({
      profile,
      updateProfile,
      theme,
      setTheme,
      isDarkMode,
      subjects,
      tasks,
      studyPlans,
      timetable,
      notes,
      assignments,
      exams,
      attendance,
      gpaRecords,
      pomodoroLogs,
      calendarEvents,
      goals,
      files,
      isLoading,
      saveSubject,
      deleteSubject,
      saveTask,
      toggleTask,
      deleteTask,
      saveStudyPlan,
      toggleStudyPlan,
      deleteStudyPlan,
      saveTimetableEntry,
      deleteTimetableEntry,
      saveNote,
      togglePinNote,
      deleteNote,
      saveAssignment,
      updateAssignmentStatus,
      deleteAssignment,
      saveExam,
      deleteExam,
      saveAttendance,
      deleteAttendance,
      quickMarkAttendance,
      saveGpaRecord,
      deleteGpaRecord,
      savePomodoroLog,
      saveCalendarEvent,
      deleteCalendarEvent,
      saveGoal,
      toggleGoalMilestone,
      deleteGoal,
      saveFile,
      deleteFile,
      loadSampleData,
      exportBackup,
      importBackup,
      resetAll,
      toasts,
      showToast,
      removeToast,
    }),
    [
      profile,
      updateProfile,
      theme,
      setTheme,
      isDarkMode,
      subjects,
      tasks,
      studyPlans,
      timetable,
      notes,
      assignments,
      exams,
      attendance,
      gpaRecords,
      pomodoroLogs,
      calendarEvents,
      goals,
      files,
      isLoading,
      saveSubject,
      deleteSubject,
      saveTask,
      toggleTask,
      deleteTask,
      saveStudyPlan,
      toggleStudyPlan,
      deleteStudyPlan,
      saveTimetableEntry,
      deleteTimetableEntry,
      saveNote,
      togglePinNote,
      deleteNote,
      saveAssignment,
      updateAssignmentStatus,
      deleteAssignment,
      saveExam,
      deleteExam,
      saveAttendance,
      deleteAttendance,
      quickMarkAttendance,
      saveGpaRecord,
      deleteGpaRecord,
      savePomodoroLog,
      saveCalendarEvent,
      deleteCalendarEvent,
      saveGoal,
      toggleGoalMilestone,
      deleteGoal,
      saveFile,
      deleteFile,
      loadSampleData,
      exportBackup,
      importBackup,
      resetAll,
      toasts,
      showToast,
      removeToast,
    ]
  );

  return (
    <DataContext.Provider value={value}>
      {children}

      {/* Floating Toast Notification Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all transform duration-200 translate-y-0 ${
              toast.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-100 dark:border-emerald-800'
                : toast.type === 'error'
                ? 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950 dark:text-rose-100 dark:border-rose-800'
                : 'bg-blue-50 text-blue-900 border-blue-200 dark:bg-slate-900 dark:text-blue-100 dark:border-blue-800'
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-xs opacity-60 hover:opacity-100 cursor-pointer ml-2"
              aria-label="Dismiss toast"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </DataContext.Provider>
  );
};

export function useData(): DataContextType {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
