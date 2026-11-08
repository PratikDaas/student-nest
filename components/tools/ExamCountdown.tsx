'use client';

import React, { useState, useEffect } from 'react';
import { useData } from '@/lib/DataContext';
import { Exam } from '@/lib/types';
import {
  CalendarDays,
  Plus,
  Clock,
  MapPin,
  FileText,
  Trash2,
  Edit2,
  AlertTriangle,
  Award,
  X,
} from 'lucide-react';

export const ExamCountdown: React.FC = () => {
  const { exams, subjects, saveExam, deleteExam } = useData();

  // Current tick for live timer
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [examDate, setExamDate] = useState('');
  const [examTime, setExamTime] = useState('09:00');
  const [location, setLocation] = useState('');
  const [syllabus, setSyllabus] = useState('');
  const [targetScore, setTargetScore] = useState('');

  const openAddModal = () => {
    setEditingExam(null);
    setTitle('');
    setSubjectId(subjects[0]?.id || '');
    const nextWeek = new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0];
    setExamDate(nextWeek);
    setExamTime('09:30');
    setLocation('');
    setSyllabus('');
    setTargetScore('85%');
    setIsModalOpen(true);
  };

  const openEditModal = (exam: Exam) => {
    setEditingExam(exam);
    setTitle(exam.title);
    setSubjectId(exam.subjectId || '');
    setExamDate(exam.examDate);
    setExamTime(exam.examTime || '09:00');
    setLocation(exam.location || '');
    setSyllabus(exam.syllabus || '');
    setTargetScore(exam.targetScore || '');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !examDate) return;

    const examToSave: Exam = {
      id: editingExam ? editingExam.id : 'exm-' + Math.random().toString(36).substring(2, 9),
      title: title.trim(),
      subjectId: subjectId || undefined,
      examDate,
      examTime: examTime || undefined,
      location: location.trim() || undefined,
      syllabus: syllabus.trim() || undefined,
      targetScore: targetScore.trim() || undefined,
      createdAt: editingExam ? editingExam.createdAt : new Date().toISOString(),
    };

    await saveExam(examToSave);
    setIsModalOpen(false);
  };

  // Helper to compute countdown
  const getCountdownParts = (dateStr: string, timeStr?: string) => {
    const targetTimestamp = new Date(`${dateStr}T${timeStr || '09:00'}`).getTime();
    const diff = targetTimestamp - now;

    if (diff <= 0) {
      return { isPast: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    const seconds = Math.floor((diff / 1000) % 60);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    return { isPast: false, days, hours, minutes, seconds };
  };

  const sortedExams = [...exams].sort((a, b) => {
    return a.examDate.localeCompare(b.examDate);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-rose-500" />
            <span>Exam Countdown & Timers</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time live tickers counting down days, hours, minutes, and seconds to each final or midterm.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-98 transition"
        >
          <Plus className="h-4 w-4" />
          <span>Add Examination</span>
        </button>
      </div>

      {/* Exam Cards Grid */}
      {sortedExams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <CalendarDays className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
            No upcoming exams scheduled
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            Add midterms, finals, lab tests, or quizzes to keep your revision schedule on target.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add First Exam</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sortedExams.map((exam) => {
            const subject = subjects.find((s) => s.id === exam.subjectId);
            const countdown = getCountdownParts(exam.examDate, exam.examTime);
            const isVeryClose = !countdown.isPast && countdown.days < 3;
            const isUpcomingWeek = !countdown.isPast && countdown.days < 7;

            return (
              <div
                key={exam.id}
                className={`relative overflow-hidden rounded-2xl border p-5 transition-all shadow-xs ${
                  countdown.isPast
                    ? 'border-slate-200 bg-slate-50/60 opacity-60 dark:border-slate-800 dark:bg-slate-900/40'
                    : isVeryClose
                    ? 'border-rose-300 bg-gradient-to-br from-rose-50/40 to-white dark:border-rose-900/60 dark:from-slate-900 dark:to-slate-900'
                    : isUpcomingWeek
                    ? 'border-amber-300 bg-gradient-to-br from-amber-50/30 to-white dark:border-amber-900/60 dark:from-slate-900 dark:to-slate-900'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                {/* Header info */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {exam.title}
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      {subject && (
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {subject.code || subject.name}
                        </span>
                      )}
                      <span>•</span>
                      <span>{exam.examDate}</span>
                      {exam.examTime && <span>at {exam.examTime}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(exam)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteExam(exam.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Countdown Display Blocks */}
                <div className="my-5">
                  {countdown.isPast ? (
                    <div className="rounded-xl bg-slate-100 p-3 text-center text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      Exam completed or past scheduled date
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-700 dark:bg-slate-800">
                        <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                          {countdown.days}
                        </div>
                        <div className="text-[10px] font-semibold uppercase text-slate-400">Days</div>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-700 dark:bg-slate-800">
                        <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                          {String(countdown.hours).padStart(2, '0')}
                        </div>
                        <div className="text-[10px] font-semibold uppercase text-slate-400">Hours</div>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-700 dark:bg-slate-800">
                        <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                          {String(countdown.minutes).padStart(2, '0')}
                        </div>
                        <div className="text-[10px] font-semibold uppercase text-slate-400">Mins</div>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-700 dark:bg-slate-800">
                        <div className="text-xl sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                          {String(countdown.seconds).padStart(2, '0')}
                        </div>
                        <div className="text-[10px] font-semibold uppercase text-slate-400">Secs</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Additional Info / Syllabus */}
                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {exam.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>Venue: {exam.location}</span>
                    </div>
                  )}
                  {exam.targetScore && (
                    <div className="flex items-center gap-2">
                      <Award className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                      <span>Target Score: {exam.targetScore}</span>
                    </div>
                  )}
                  {exam.syllabus && (
                    <div className="mt-1 flex items-start gap-2 text-[11px] bg-slate-50 p-2 rounded-lg dark:bg-slate-800/60">
                      <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">Syllabus: {exam.syllabus}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Exam Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="fixed inset-0 -z-10" onClick={() => setIsModalOpen(false)} />
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingExam ? 'Edit Exam' : 'Schedule New Exam'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Examination Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Final Examination: Algorithms & Data Structures"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">General Examination</option>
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
                    Exam Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Exam Time
                  </label>
                  <input
                    type="time"
                    value={examTime}
                    onChange={(e) => setExamTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Exam Hall / Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Auditorium Hall 2"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Score / Grade
                  </label>
                  <input
                    type="text"
                    value={targetScore}
                    onChange={(e) => setTargetScore(e.target.value)}
                    placeholder="e.g. 90% or Grade A"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Syllabus Coverage / Key Topics
                </label>
                <textarea
                  rows={2}
                  value={syllabus}
                  onChange={(e) => setSyllabus(e.target.value)}
                  placeholder="e.g. Chapters 1 through 8, formula cheat sheets permitted..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                  {editingExam ? 'Save Changes' : 'Start Countdown'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
