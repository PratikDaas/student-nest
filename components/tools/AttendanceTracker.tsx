'use client';

import React, { useState, useMemo } from 'react';
import { useData } from '@/lib/DataContext';
import { AttendanceRecord, AttendanceStatus } from '@/lib/types';
import {
  Award,
  CheckCircle,
  XCircle,
  MinusCircle,
  Trash2,
  Calendar,
  AlertTriangle,
  TrendingUp,
  HelpCircle,
  ShieldCheck,
  Plus,
} from 'lucide-react';

export const AttendanceTracker: React.FC = () => {
  const {
    attendance,
    subjects,
    profile,
    updateProfile,
    saveAttendance,
    deleteAttendance,
    showToast,
  } = useData();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const targetThreshold = profile.targetAttendancePercent || 75;

  // Manual Attendance Logging Modal
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualSubjectId, setManualSubjectId] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualStatus, setManualStatus] = useState<AttendanceStatus>('present');
  const [manualNotes, setManualNotes] = useState('');

  // Quick mark helper
  const handleQuickMark = async (subjectId: string, status: AttendanceStatus) => {
    const record: AttendanceRecord = {
      id: 'att-' + Math.random().toString(36).substring(2, 9),
      subjectId,
      date: new Date().toISOString().split('T')[0],
      status,
      createdAt: new Date().toISOString(),
    };
    await saveAttendance(record);
  };

  const handleManualSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualSubjectId) return;

    const record: AttendanceRecord = {
      id: 'att-' + Math.random().toString(36).substring(2, 9),
      subjectId: manualSubjectId,
      date: manualDate,
      status: manualStatus,
      notes: manualNotes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    await saveAttendance(record);
    setIsManualModalOpen(false);
    setManualNotes('');
  };

  // Subject statistics calculation
  const subjectStats = useMemo(() => {
    return subjects.map((sub) => {
      const records = attendance.filter((a) => a.subjectId === sub.id && a.status !== 'cancelled');
      const present = records.filter((a) => a.status === 'present').length;
      const absent = records.filter((a) => a.status === 'absent').length;
      const total = records.length;
      const percent = total > 0 ? Math.round((present / total) * 100) : 100;

      // Smart Attendance Calculator logic:
      // Target T = targetThreshold / 100
      // 1. If percent < targetThreshold: classes needed to attend:
      // (present + x) / (total + x) >= T => present + x >= T*total + T*x => x*(1 - T) >= T*total - present
      // x = ceil((T*total - present) / (1 - T))
      // 2. If percent >= targetThreshold: classes safe to miss:
      // present / (total + y) >= T => present >= T*total + T*y => T*y <= present - T*total
      // y = floor((present - T*total) / T)

      const T = targetThreshold / 100;
      let classesNeeded = 0;
      let safeBunks = 0;

      if (total > 0) {
        if (percent < targetThreshold) {
          const numerator = T * total - present;
          const denominator = 1 - T;
          classesNeeded = denominator > 0 ? Math.ceil(numerator / denominator) : 0;
          if (classesNeeded < 0) classesNeeded = 0;
        } else {
          const numerator = present - T * total;
          safeBunks = Math.floor(numerator / T);
          if (safeBunks < 0) safeBunks = 0;
        }
      }

      return {
        subject: sub,
        total,
        present,
        absent,
        percent,
        classesNeeded,
        safeBunks,
        isSafe: percent >= targetThreshold,
      };
    });
  }, [subjects, attendance, targetThreshold]);

  // Overall calculations
  const totalClasses = subjectStats.reduce((sum, s) => sum + s.total, 0);
  const totalPresent = subjectStats.reduce((sum, s) => sum + s.present, 0);
  const overallPercent = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 100;

  // Filtered History
  const filteredHistory = useMemo(() => {
    return attendance
      .filter((a) => selectedSubjectId === 'all' || a.subjectId === selectedSubjectId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, selectedSubjectId]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            <span>Attendance Tracker & Safe Bunk Calculator</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Subject-wise attendance percentages with smart calculations for required classes and safe leaves.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Target adjustment */}
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-slate-900 text-xs">
            <span className="text-slate-500">Target:</span>
            <input
              type="number"
              min="50"
              max="100"
              value={targetThreshold}
              onChange={(e) => updateProfile({ targetAttendancePercent: Number(e.target.value) || 75 })}
              className="w-12 font-bold text-blue-600 dark:text-blue-400 focus:outline-none"
            />
            <span className="text-slate-400">%</span>
          </div>

          <button
            onClick={() => {
              setManualSubjectId(subjects[0]?.id || '');
              setIsManualModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-xs transition"
          >
            <Plus className="h-4 w-4" />
            <span>Log Class</span>
          </button>
        </div>
      </div>

      {/* Top Banner Stat */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-semibold text-slate-500">Overall Attendance Status</span>
          <div className="mt-1 flex items-baseline gap-3">
            <div className={`text-3xl font-extrabold ${overallPercent >= targetThreshold ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {totalClasses > 0 ? `${overallPercent}%` : '100%'}
            </div>
            <span className="text-xs text-slate-500">
              ({totalPresent} attended of {totalClasses} conducted classes)
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            {overallPercent >= targetThreshold ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Good standing — above minimum {targetThreshold}% requirement
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-300">
                <AlertTriangle className="h-4 w-4" />
                Warning — attendance has fallen below required {targetThreshold}%
              </span>
            )}
          </div>
        </div>

        <div className="w-full md:w-64 space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-500">
            <span>Progress to Target</span>
            <span>{totalClasses > 0 ? `${overallPercent}%` : 'No logs yet'}</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                overallPercent >= targetThreshold ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(overallPercent, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Subject Wise Cards with Smart Calculator */}
      {subjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <Award className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
            No subjects added yet
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            Please add your subjects or courses in the Subject Manager to track course-by-course attendance.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjectStats.map((stat) => (
            <div
              key={stat.subject.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {stat.subject.name}
                    </h3>
                    <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                      {stat.subject.code} • {stat.subject.instructor || 'Prof. Unspecified'}
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`text-2xl font-extrabold ${
                        stat.total === 0
                          ? 'text-slate-400'
                          : stat.isSafe
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {stat.total === 0 ? 'N/A' : `${stat.percent}%`}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {stat.present} / {stat.total} classes
                    </div>
                  </div>
                </div>

                {/* Smart Bunker / Attendance Formula Result */}
                <div className="mt-4 rounded-xl border p-3 text-xs leading-relaxed transition-colors">
                  {stat.total === 0 ? (
                    <p className="text-slate-500 text-[11.5px]">
                      No classes marked yet. Use the buttons below to log your first lecture.
                    </p>
                  ) : stat.isSafe ? (
                    <div className="flex items-start gap-2 text-emerald-800 dark:text-emerald-300">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                      <div>
                        <span className="font-bold">Safe zone: </span>
                        {stat.safeBunks > 0 ? (
                          <span>
                            You can safely miss <strong className="underline">{stat.safeBunks} more class{stat.safeBunks > 1 ? 'es' : ''}</strong> without falling below {targetThreshold}%.
                          </span>
                        ) : (
                          <span>You are right on the edge of {targetThreshold}%. Do not miss the next lecture!</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 text-rose-800 dark:text-rose-300">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                      <div>
                        <span className="font-bold">Shortage alert: </span>
                        <span>
                          You must attend the next <strong className="underline">{stat.classesNeeded} consecutive class{stat.classesNeeded > 1 ? 'es' : ''}</strong> to restore your attendance to {targetThreshold}%.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Mark Action Buttons */}
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-500">Mark Today:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleQuickMark(stat.subject.id, 'present')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 transition"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    <span>Present</span>
                  </button>
                  <button
                    onClick={() => handleQuickMark(stat.subject.id, 'absent')}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 transition"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Absent</span>
                  </button>
                  <button
                    onClick={() => handleQuickMark(stat.subject.id, 'cancelled')}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 transition"
                    title="Cancelled lecture / Holiday"
                  >
                    <MinusCircle className="h-3.5 w-3.5" />
                    <span>Holiday</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Attendance History Log */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Attendance Record Log
          </h3>

          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="all">All Course Logs</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code || s.name}
              </option>
            ))}
          </select>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No attendance entries logged for this selection.
          </div>
        ) : (
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {filteredHistory.slice(0, 15).map((rec) => {
              const sub = subjects.find((s) => s.id === rec.subjectId);
              return (
                <div key={rec.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        rec.status === 'present'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : rec.status === 'absent'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {rec.status === 'present' ? 'P' : rec.status === 'absent' ? 'A' : 'C'}
                    </span>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {sub?.name || 'Class'}
                      </span>
                      <span className="text-[11px] text-slate-400 ml-2">
                        {rec.date} {rec.notes ? `• ${rec.notes}` : ''}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteAttendance(rec.id)}
                    className="p-1 text-slate-400 hover:text-rose-600"
                    title="Delete log entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Manual Add Modal */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="fixed inset-0 -z-10" onClick={() => setIsManualModalOpen(false)} />
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              Log Attendance Entry
            </h3>

            <form onSubmit={handleManualSave} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject *
                </label>
                <select
                  required
                  value={manualSubjectId}
                  onChange={(e) => setManualSubjectId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code ? `${s.code} - ${s.name}` : s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Class Date
                </label>
                <input
                  type="date"
                  required
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setManualStatus('present')}
                    className={`rounded-xl py-2 text-xs font-semibold border ${
                      manualStatus === 'present'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualStatus('absent')}
                    className={`rounded-xl py-2 text-xs font-semibold border ${
                      manualStatus === 'absent'
                        ? 'border-rose-600 bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Absent
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualStatus('cancelled')}
                    className={`rounded-xl py-2 text-xs font-semibold border ${
                      manualStatus === 'cancelled'
                        ? 'border-slate-600 bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Holiday
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notes / Reason (Optional)
                </label>
                <input
                  type="text"
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder="e.g. Medical leave, college fest"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
