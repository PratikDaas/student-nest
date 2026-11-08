'use client';

import React, { useMemo } from 'react';
import { useData } from '@/lib/DataContext';
import { AppSection, ToolType, DayOfWeek } from '@/lib/types';
import {
  CheckSquare,
  BookOpen,
  CalendarDays,
  Award,
  Clock,
  Timer,
  AlertCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  FileText,
  BookmarkCheck,
  CheckCircle2,
  CalendarCheck,
  Sparkles,
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (section: AppSection, tool?: ToolType) => void;
  onOpenQuickTaskModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenQuickTaskModal,
}) => {
  const {
    profile,
    subjects,
    tasks,
    assignments,
    exams,
    attendance,
    timetable,
    studyPlans,
    pomodoroLogs,
    toggleTask,
    quickMarkAttendance,
    loadSampleData,
  } = useData();

  // Current Day & Date formatted
  const todayDateObj = new Date();
  const daysOfWeekMap: DayOfWeek[] = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const currentDayName = daysOfWeekMap[todayDateObj.getDay()];
  const todayDateStr = todayDateObj.toISOString().split('T')[0];

  const formattedDate = todayDateObj.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Dynamic Greeting based on hour
  const currentHour = todayDateObj.getHours();
  const greeting =
    currentHour < 12
      ? 'Good morning'
      : currentHour < 18
      ? 'Good afternoon'
      : 'Good evening';

  // Statistics Calculation
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const pendingTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);

  const upcomingExams = useMemo(() => {
    return [...exams]
      .filter((e) => e.examDate >= todayDateStr)
      .sort((a, b) => a.examDate.localeCompare(b.examDate))
      .slice(0, 3);
  }, [exams, todayDateStr]);

  const activeAssignments = useMemo(() => {
    return assignments
      .filter((a) => a.status !== 'submitted')
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 3);
  }, [assignments]);

  // Today's Timetable classes
  const todaysClasses = useMemo(() => {
    return timetable
      .filter((t) => t.dayOfWeek === currentDayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [timetable, currentDayName]);

  // Today's Study Plans
  const todaysStudyPlans = useMemo(() => {
    return studyPlans.filter((p) => p.date === todayDateStr);
  }, [studyPlans, todayDateStr]);

  // Attendance Overview Calculation
  const attendanceStats = useMemo(() => {
    if (attendance.length === 0) return { overallPercent: 0, totalClasses: 0, presentCount: 0, atRiskSubjects: [] };
    const valid = attendance.filter((a) => a.status !== 'cancelled');
    if (valid.length === 0) return { overallPercent: 0, totalClasses: 0, presentCount: 0, atRiskSubjects: [] };

    const present = valid.filter((a) => a.status === 'present').length;
    const overallPercent = Math.round((present / valid.length) * 100);

    // Subject breakdown
    const subjectWise: { [subId: string]: { total: number; present: number } } = {};
    valid.forEach((rec) => {
      if (!subjectWise[rec.subjectId]) {
        subjectWise[rec.subjectId] = { total: 0, present: 0 };
      }
      subjectWise[rec.subjectId].total += 1;
      if (rec.status === 'present') {
        subjectWise[rec.subjectId].present += 1;
      }
    });

    const atRiskSubjects: { subject: (typeof subjects)[0]; percent: number }[] = [];
    Object.entries(subjectWise).forEach(([subId, stats]) => {
      const pct = Math.round((stats.present / stats.total) * 100);
      const sub = subjects.find((s) => s.id === subId);
      if (sub && pct < profile.targetAttendancePercent) {
        atRiskSubjects.push({ subject: sub, percent: pct });
      }
    });

    return {
      overallPercent,
      totalClasses: valid.length,
      presentCount: present,
      atRiskSubjects,
    };
  }, [attendance, subjects, profile.targetAttendancePercent]);

  // Today's Pomodoro Focus Minutes
  const todayPomodoroMinutes = useMemo(() => {
    return pomodoroLogs
      .filter((p) => p.completedAt.startsWith(todayDateStr) && p.type === 'work')
      .reduce((sum, p) => sum + p.durationMinutes, 0);
  }, [pomodoroLogs, todayDateStr]);

  const isEmptyState =
    subjects.length === 0 &&
    tasks.length === 0 &&
    assignments.length === 0 &&
    exams.length === 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <span>{formattedDate}</span>
            <span>•</span>
            <span>{profile.semester || 'Semester 1'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {greeting}, {profile.studentName || 'Student'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {profile.institution
              ? `${profile.course} at ${profile.institution}`
              : 'Here is your academic overview for today.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenQuickTaskModal}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-98 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
          <button
            onClick={() => onNavigate('tools', 'pomodoro')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
          >
            <Timer className="h-4 w-4 text-indigo-500" />
            <span>Focus Timer</span>
          </button>
        </div>
      </div>

      {/* Empty State Banner if completely empty */}
      {isEmptyState && (
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 dark:border-blue-900/60 dark:from-slate-900 dark:to-slate-800">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-blue-300">
                <Sparkles className="h-4 w-4" />
                <span>Welcome to Student Nest!</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Start fresh or load realistic demo academic data
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl">
                You can create your subjects, classes, and tasks manually, or preload sample college courses, timetable, exams, and attendance to immediately explore how the platform works.
              </p>
            </div>
            <button
              onClick={loadSampleData}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>Load Demo Academic Data</span>
            </button>
          </div>
        </div>
      )}

      {/* Primary 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Tasks */}
        <div
          onClick={() => onNavigate('tasks')}
          className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Pending Tasks</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400">
              <CheckSquare className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {pendingTasks.length}
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>{completedTasksCount} completed</span>
            <span className="text-blue-600 dark:text-blue-400 font-medium">View →</span>
          </div>
        </div>

        {/* Total Subjects */}
        <div
          onClick={() => onNavigate('tools', 'subjects')}
          className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Subjects</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {subjects.length}
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>Enrolled courses</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-medium">Manage →</span>
          </div>
        </div>

        {/* Overall Attendance */}
        <div
          onClick={() => onNavigate('tools', 'attendance')}
          className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Attendance</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-slate-800 dark:text-emerald-400">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {attendance.length > 0 ? `${attendanceStats.overallPercent}%` : 'N/A'}
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>Target: {profile.targetAttendancePercent}%</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Log →</span>
          </div>
        </div>

        {/* Today's Focus Time */}
        <div
          onClick={() => onNavigate('tools', 'pomodoro')}
          className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Today&apos;s Focus</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-slate-800 dark:text-amber-400">
              <Timer className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {todayPomodoroMinutes} <span className="text-sm font-normal text-slate-500">min</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>Pomodoro log</span>
            <span className="text-amber-600 dark:text-amber-400 font-medium">Timer →</span>
          </div>
        </div>
      </div>

      {/* Attendance Alert if any subject below target */}
      {attendanceStats.atRiskSubjects.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/50 dark:bg-amber-950/40 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs text-amber-900 dark:text-amber-200">
            <span className="font-bold">Attendance Warning:</span>{' '}
            {attendanceStats.atRiskSubjects.map((item, idx) => (
              <span key={item.subject.id}>
                {item.subject.name} ({item.percent}%)
                {idx < attendanceStats.atRiskSubjects.length - 1 ? ', ' : ''}
              </span>
            ))}{' '}
            is currently below your target of {profile.targetAttendancePercent}%.
          </div>
          <button
            onClick={() => onNavigate('tools', 'attendance')}
            className="text-xs font-semibold text-amber-800 underline dark:text-amber-300"
          >
            Calculate
          </button>
        </div>
      )}

      {/* Main Two-Column Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Today's Schedule & Urgent Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Timetable Schedule */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Today&apos;s Class Schedule ({currentDayName})
                </h3>
              </div>
              <button
                onClick={() => onNavigate('tools', 'timetable')}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Full Week →
              </button>
            </div>

            {todaysClasses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
                <p className="text-xs text-slate-400">No scheduled classes for {currentDayName}.</p>
                <button
                  onClick={() => onNavigate('tools', 'timetable')}
                  className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-400"
                >
                  Configure Timetable
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {todaysClasses.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between rounded-xl p-3 border transition-colors ${
                      item.isBreak
                        ? 'border-dashed border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40'
                        : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-xs font-bold text-blue-600 dark:text-blue-400 w-24">
                        {item.startTime} - {item.endTime}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.room ? `Room: ${item.room}` : ''}{' '}
                          {item.instructor ? `• ${item.instructor}` : ''}
                        </div>
                      </div>
                    </div>

                    {!item.isBreak && item.subjectId && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => quickMarkAttendance(item.subjectId!, 'present')}
                          className="rounded-lg bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950 dark:text-emerald-300"
                          title="Mark Present"
                        >
                          Present
                        </button>
                        <button
                          onClick={() => quickMarkAttendance(item.subjectId!, 'absent')}
                          className="rounded-lg bg-rose-100 px-2 py-1 text-[10px] font-semibold text-rose-800 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-300"
                          title="Mark Absent"
                        >
                          Absent
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Tasks Quick List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Pending Tasks ({pendingTasks.length})
                </h3>
              </div>
              <button
                onClick={() => onNavigate('tasks')}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                All Tasks →
              </button>
            </div>

            {pendingTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
                <p className="text-xs text-slate-400">All caught up! No pending tasks.</p>
                <button
                  onClick={onOpenQuickTaskModal}
                  className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-400"
                >
                  + Add a new task
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {pendingTasks.slice(0, 5).map((task) => {
                  const subject = subjects.find((s) => s.id === task.subjectId);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/40 p-3 hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-800/30 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleTask(task.id)}
                          className="flex h-5 w-5 items-center justify-center rounded-md border border-slate-300 bg-white text-transparent hover:border-blue-500 dark:border-slate-600 dark:bg-slate-800"
                          aria-label="Mark task completed"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 opacity-0 hover:opacity-100" />
                        </button>
                        <div>
                          <div className="text-xs font-medium text-slate-900 dark:text-white">
                            {task.title}
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-2">
                            {subject && (
                              <span className="font-medium text-blue-600 dark:text-blue-400">
                                {subject.code}
                              </span>
                            )}
                            {task.dueDate && <span>Due: {task.dueDate}</span>}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                          task.priority === 'high'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : task.priority === 'medium'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 col): Exams Countdown & Assignments */}
        <div className="space-y-6">
          {/* Upcoming Exams Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-rose-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Upcoming Exams
                </h3>
              </div>
              <button
                onClick={() => onNavigate('tools', 'exams')}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Countdown →
              </button>
            </div>

            {upcomingExams.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-5 text-center dark:border-slate-800">
                <p className="text-xs text-slate-400">No scheduled exams yet.</p>
                <button
                  onClick={() => onNavigate('tools', 'exams')}
                  className="mt-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400"
                >
                  + Add exam date
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingExams.map((exam) => {
                  const sub = subjects.find((s) => s.id === exam.subjectId);
                  const examDate = new Date(`${exam.examDate}T${exam.examTime || '09:00'}`);
                  const diffTime = examDate.getTime() - todayDateObj.getTime();
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                  return (
                    <div
                      key={exam.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            {exam.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {sub?.code || 'General'} • {exam.examDate} {exam.examTime ? `@ ${exam.examTime}` : ''}
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <span
                            className={`rounded-lg px-2 py-1 text-xs font-bold ${
                              diffDays <= 3
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                            }`}
                          >
                            {diffDays <= 0 ? 'Today' : `${diffDays}d left`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Assignments */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookmarkCheck className="h-4 w-4 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Active Assignments
                </h3>
              </div>
              <button
                onClick={() => onNavigate('tools', 'assignments')}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Tracker →
              </button>
            </div>

            {activeAssignments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-5 text-center dark:border-slate-800">
                <p className="text-xs text-slate-400">No active assignments.</p>
                <button
                  onClick={() => onNavigate('tools', 'assignments')}
                  className="mt-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400"
                >
                  + Add assignment
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeAssignments.map((asg) => (
                  <div
                    key={asg.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {asg.title}
                      </div>
                      <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-700 capitalize dark:bg-slate-700 dark:text-slate-300">
                        {asg.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Due: {asg.dueDate}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Tools Jump Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Quick Academic Tools
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigate('tools', 'cgpa')}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>CGPA Calc</span>
              </button>
              <button
                onClick={() => onNavigate('tools', 'calendar')}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>Calendar</span>
              </button>
              <button
                onClick={() => onNavigate('tools', 'notes')}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>Notes</span>
              </button>
              <button
                onClick={() => onNavigate('tools', 'files')}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>Files</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
