'use client';

import React, { useState } from 'react';
import { useData } from '@/lib/DataContext';
import { TimetableEntry, DayOfWeek } from '@/lib/types';
import {
  Clock,
  Plus,
  Printer,
  Download,
  Trash2,
  Coffee,
  X,
  Calendar,
} from 'lucide-react';

const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const TimetableCreator: React.FC = () => {
  const { timetable, subjects, saveTimetableEntry, deleteTimetableEntry, showToast } = useData();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [viewMode, setViewMode] = useState<'grid' | 'day'>('grid');
  const [includeWeekends, setIncludeWeekends] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [room, setRoom] = useState('');
  const [instructor, setInstructor] = useState('');
  const [isBreak, setIsBreak] = useState(false);

  const activeDays = includeWeekends
    ? DAYS_OF_WEEK
    : DAYS_OF_WEEK.slice(0, 5); // Monday to Friday

  const handleOpenAddModal = (defaultDay?: DayOfWeek) => {
    setTitle('');
    setSubjectId(subjects[0]?.id || '');
    setDayOfWeek(defaultDay || selectedDay);
    setStartTime('09:00');
    setEndTime('10:00');
    setRoom('');
    setInstructor('');
    setIsBreak(false);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = isBreak
      ? title.trim() || 'Break / Recess'
      : (subjects.find((s) => s.id === subjectId)?.name || title.trim());

    if (!finalTitle) return;

    const entry: TimetableEntry = {
      id: 'tt-' + Math.random().toString(36).substring(2, 9),
      dayOfWeek,
      subjectId: isBreak ? undefined : subjectId || undefined,
      title: finalTitle,
      startTime,
      endTime,
      room: room.trim() || undefined,
      instructor: instructor.trim() || undefined,
      isBreak,
      color: isBreak ? 'gray' : subjects.find((s) => s.id === subjectId)?.color || 'blue',
    };

    await saveTimetableEntry(entry);
    setIsModalOpen(false);
  };

  // Print timetable
  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  // Export Timetable as JSON or text schedule
  const handleDownloadSchedule = () => {
    let content = 'STUDENT NEST — WEEKLY CLASS TIMETABLE\n';
    content += '=======================================\n\n';

    DAYS_OF_WEEK.forEach((day) => {
      const dayEntries = timetable
        .filter((t) => t.dayOfWeek === day)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));

      if (dayEntries.length > 0) {
        content += `[ ${day.toUpperCase()} ]\n`;
        dayEntries.forEach((e) => {
          content += `  ${e.startTime} - ${e.endTime}: ${e.title}`;
          if (e.room) content += ` (Room: ${e.room})`;
          if (e.instructor) content += ` [Instructor: ${e.instructor}]`;
          content += '\n';
        });
        content += '\n';
      }
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `student-nest-timetable-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Timetable schedule downloaded', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span>Weekly Timetable Creator</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize lectures, lab sessions, and study periods with print & export readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 shadow-xs"
            title="Print or Save as PDF"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>

          <button
            onClick={handleDownloadSchedule}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 shadow-xs"
            title="Download text schedule"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Text</span>
          </button>

          <button
            onClick={() => handleOpenAddModal()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-xs transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Period</span>
          </button>
        </div>
      </div>

      {/* Control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Weekly Grid
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                viewMode === 'day'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Daily View
            </button>
          </div>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer ml-2">
            <input
              type="checkbox"
              checked={includeWeekends}
              onChange={(e) => setIncludeWeekends(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500 dark:border-slate-700"
            />
            <span>Include Weekends</span>
          </label>
        </div>

        {viewMode === 'day' && (
          <div className="flex flex-wrap items-center gap-1">
            {activeDays.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  selectedDay === day
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Printable Schedule Container */}
      <div id="printable-timetable" className="print:p-6 print:bg-white print:text-black">
        {viewMode === 'grid' ? (
          /* Weekly Grid View */
          <div className="grid grid-cols-1 md:grid-cols-5 lg:grid-cols-5 gap-3.5">
            {activeDays.map((day) => {
              const dayEntries = timetable
                .filter((t) => t.dayOfWeek === day)
                .sort((a, b) => a.startTime.localeCompare(b.startTime));

              return (
                <div
                  key={day}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-xs overflow-hidden"
                >
                  {/* Day Header */}
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {day}
                    </span>
                    <button
                      onClick={() => handleOpenAddModal(day)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700"
                      title={`Add period for ${day}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Day Periods */}
                  <div className="flex-1 p-2 space-y-2 min-h-[220px]">
                    {dayEntries.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-[11px] text-slate-400 py-8">
                        No classes
                      </div>
                    ) : (
                      dayEntries.map((period) => (
                        <div
                          key={period.id}
                          className={`group relative rounded-xl p-2.5 text-xs transition ${
                            period.isBreak
                              ? 'border border-dashed border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40'
                              : 'border border-blue-100 bg-blue-50/60 dark:border-blue-900/40 dark:bg-blue-950/30'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <span className="font-bold text-[10px] text-blue-700 dark:text-blue-300">
                              {period.startTime} - {period.endTime}
                            </span>
                            <button
                              onClick={() => deleteTimetableEntry(period.id)}
                              className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 transition"
                              title="Delete period"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="mt-1 font-bold text-slate-900 dark:text-white line-clamp-2">
                            {period.title}
                          </div>

                          {(period.room || period.instructor) && (
                            <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                              {period.room ? `Room ${period.room}` : ''}
                              {period.instructor ? ` • ${period.instructor}` : ''}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Single Day Detailed View */
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {selectedDay}&apos;s Class Schedule
              </h3>
              <button
                onClick={() => handleOpenAddModal(selectedDay)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Period</span>
              </button>
            </div>

            {timetable.filter((t) => t.dayOfWeek === selectedDay).length === 0 ? (
              <div className="py-12 text-center">
                <Coffee className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-xs text-slate-400">
                  No classes scheduled for {selectedDay}.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {timetable
                  .filter((t) => t.dayOfWeek === selectedDay)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map((period) => (
                    <div
                      key={period.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-xs font-bold text-blue-600 dark:text-blue-400 w-28">
                          {period.startTime} - {period.endTime}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {period.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {period.room ? `Location: ${period.room}` : ''}{' '}
                            {period.instructor ? `• ${period.instructor}` : ''}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => deleteTimetableEntry(period.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Period Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="fixed inset-0 -z-10" onClick={() => setIsModalOpen(false)} />
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Add Timetable Period
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isBreak}
                    onChange={(e) => setIsBreak(e.target.checked)}
                    className="rounded text-blue-600"
                  />
                  <span>Mark as Break / Recess Period</span>
                </label>
              </div>

              {!isBreak ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Subject Course
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code ? `${s.code} - ${s.name}` : s.name}
                      </option>
                    ))}
                    <option value="">Custom Course Name...</option>
                  </select>
                </div>
              ) : null}

              {(isBreak || !subjectId) && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isBreak ? 'Break Name' : 'Subject / Period Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={isBreak ? 'e.g. Lunch Break, Library Study' : 'e.g. Physics Lab'}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Day of Week
                </label>
                <select
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              {!isBreak && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Classroom / Hall
                    </label>
                    <input
                      type="text"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      placeholder="e.g. Hall 401"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Instructor / Prof
                    </label>
                    <input
                      type="text"
                      value={instructor}
                      onChange={(e) => setInstructor(e.target.value)}
                      placeholder="e.g. Dr. Vance"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              )}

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
                  Save Period
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
