'use client';

import React, { useState, useMemo } from 'react';
import { useData } from '@/lib/DataContext';
import { StudyPlan } from '@/lib/types';
import {
  CalendarCheck,
  Plus,
  Clock,
  BookOpen,
  CheckCircle2,
  Circle,
  Trash2,
  TrendingUp,
  X,
  Sparkles,
} from 'lucide-react';

export const StudyPlanner: React.FC = () => {
  const { studyPlans, subjects, saveStudyPlan, toggleStudyPlan, deleteStudyPlan } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('16:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [topics, setTopics] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newPlan: StudyPlan = {
      id: 'sp-' + Math.random().toString(36).substring(2, 9),
      title: title.trim(),
      subjectId: subjectId || undefined,
      date,
      startTime: startTime || undefined,
      durationMinutes: Number(durationMinutes) || 60,
      topics: topics.trim() || undefined,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    await saveStudyPlan(newPlan);
    setIsModalOpen(false);
    setTitle('');
    setTopics('');
  };

  // Stats calculation
  const totalPlannedMinutes = useMemo(() => {
    return studyPlans.reduce((acc, p) => acc + p.durationMinutes, 0);
  }, [studyPlans]);

  const totalCompletedMinutes = useMemo(() => {
    return studyPlans
      .filter((p) => p.completed)
      .reduce((acc, p) => acc + (p.actualMinutes || p.durationMinutes), 0);
  }, [studyPlans]);

  const completionPercentage =
    totalPlannedMinutes > 0
      ? Math.round((totalCompletedMinutes / totalPlannedMinutes) * 100)
      : 0;

  // Grouped by Date (Upcoming, Today, Past)
  const sortedPlans = useMemo(() => {
    return [...studyPlans].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.startTime || '').localeCompare(b.startTime || '');
    });
  }, [studyPlans]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span>Study Planner & Revision Sessions</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Schedule dedicated revision sessions, syllabus topics, and track completed study hours.
          </p>
        </div>

        <button
          onClick={() => {
            setSubjectId(subjects[0]?.id || '');
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-98 transition"
        >
          <Plus className="h-4 w-4" />
          <span>Plan Study Session</span>
        </button>
      </div>

      {/* Progress & Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-semibold text-slate-500">Total Planned</span>
          <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {(totalPlannedMinutes / 60).toFixed(1)} <span className="text-xs font-medium text-slate-400">hours</span>
          </div>
          <span className="text-[11px] text-slate-400">{studyPlans.length} study sessions</span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-semibold text-slate-500">Completed Study</span>
          <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {(totalCompletedMinutes / 60).toFixed(1)} <span className="text-xs font-medium text-slate-400">hours</span>
          </div>
          <span className="text-[11px] text-slate-400">
            {studyPlans.filter((p) => p.completed).length} sessions accomplished
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-semibold text-slate-500">Revision Adherence</span>
          <div className="mt-1 text-2xl font-extrabold text-blue-600 dark:text-blue-400">
            {completionPercentage}%
          </div>
          <div className="mt-1.5 w-full bg-slate-100 rounded-full h-1.5 dark:bg-slate-800">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(completionPercentage, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Study Plan List */}
      {sortedPlans.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <CalendarCheck className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
            No study sessions planned
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            Break down your upcoming exams and courses into focused 45-90 minute revision sessions.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Schedule First Session</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedPlans.map((plan) => {
            const subject = subjects.find((s) => s.id === plan.subjectId);
            const isToday = plan.date === todayStr;

            return (
              <div
                key={plan.id}
                className={`flex items-start sm:items-center justify-between gap-4 rounded-2xl border p-4 transition-all ${
                  plan.completed
                    ? 'border-slate-200 bg-slate-50/60 opacity-60 dark:border-slate-800/60 dark:bg-slate-900/40'
                    : isToday
                    ? 'border-blue-300 bg-blue-50/30 dark:border-blue-900/60 dark:bg-slate-900 shadow-xs'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-xs'
                }`}
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <button
                    onClick={() => toggleStudyPlan(plan.id)}
                    className="mt-0.5 sm:mt-0 text-slate-400 hover:text-blue-600 dark:text-slate-500 dark:hover:text-blue-400 shrink-0"
                  >
                    {plan.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-semibold text-slate-900 dark:text-white ${
                          plan.completed ? 'line-through text-slate-500' : ''
                        }`}
                      >
                        {plan.title}
                      </span>
                      {isToday && (
                        <span className="rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          Today
                        </span>
                      )}
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {plan.durationMinutes} mins
                      </span>
                    </div>

                    {plan.topics && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Topics: {plan.topics}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      {subject && (
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {subject.code || subject.name}
                        </span>
                      )}
                      <span>Date: {plan.date}</span>
                      {plan.startTime && <span>Time: {plan.startTime}</span>}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deleteStudyPlan(plan.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 shrink-0"
                  title="Delete Session"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Plan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="fixed inset-0 -z-10" onClick={() => setIsModalOpen(false)} />
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Schedule Study Session
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Session Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Master Binary Search Trees"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">General Study</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code ? `${s.code} - ${s.name}` : s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Planned Duration (Minutes)
                </label>
                <div className="flex gap-2">
                  {[30, 45, 60, 90, 120].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMinutes(mins)}
                      className={`flex-1 rounded-lg py-1.5 text-xs font-semibold border transition ${
                        durationMinutes === mins
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Topics / Notes to Revise
                </label>
                <textarea
                  rows={2}
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  placeholder="e.g. Chapter 6 problems, practice questions 1-10"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
                >
                  Add Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
