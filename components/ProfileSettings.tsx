'use client';

import React, { useState, useRef } from 'react';
import { useData } from '@/lib/DataContext';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import {
  UserCog,
  Download,
  Upload,
  Trash2,
  Sun,
  Moon,
  Laptop,
  HardDrive,
  ShieldCheck,
  Info,
  CheckCircle2,
  AlertTriangle,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

export const ProfileSettings: React.FC = () => {
  const {
    profile,
    updateProfile,
    theme,
    setTheme,
    exportBackup,
    importBackup,
    resetAll,
    loadSampleData,
    tasks,
    notes,
    subjects,
    assignments,
    exams,
    attendance,
    files,
    showToast,
  } = useData();

  const { isInstallable, install } = usePWAInstall();

  // Local form state
  const [studentName, setStudentName] = useState(profile.studentName || '');
  const [educationLevel, setEducationLevel] = useState(profile.educationLevel || 'College / Undergraduate');
  const [institution, setInstitution] = useState(profile.institution || '');
  const [course, setCourse] = useState(profile.course || '');
  const [semester, setSemester] = useState(profile.semester || 'Semester 1');
  const [targetAttendancePercent, setTargetAttendancePercent] = useState(profile.targetAttendancePercent || 75);

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      studentName: studentName.trim(),
      educationLevel,
      institution: institution.trim(),
      course: course.trim(),
      semester: semester.trim(),
      targetAttendancePercent: Number(targetAttendancePercent) || 75,
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const confirmed = window.confirm(
      'Importing a JSON backup will replace your current browser data with the backup contents. Do you want to proceed?'
    );
    if (!confirmed) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    await importBackup(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmReset = async () => {
    await resetAll();
    setIsResetConfirmOpen(false);
  };

  return (
    <div className="space-y-6 max-w-4xl pb-12">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <UserCog className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          <span>Profile & Workspace Settings</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Customize your student profile, theme preferences, and export or restore your local database.
        </p>
      </div>

      {/* Local Storage Privacy Banner */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/50 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
            <span className="font-bold text-slate-900 dark:text-white">
              No account or cloud login required
            </span>
            <p className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Student Nest stores 100% of your academic timetable, assignments, notes, exams, and grades directly in your browser&apos;s private IndexedDB storage. Your data never leaves your computer or phone.
            </p>
            <p className="text-[11px] text-slate-500">
              Tip: Export a JSON backup periodically so you can restore your data across browsers or after clearing browser history.
            </p>
          </div>
        </div>
      </div>

      {/* Student Profile Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
          Student Information
        </h3>

        <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Student Name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Alex Morgan"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Education Level
              </label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="High School">High School</option>
                <option value="College / Undergraduate">College / Undergraduate</option>
                <option value="Postgraduate / Master's">Postgraduate / Master&apos;s</option>
                <option value="Doctoral / PhD">Doctoral / PhD</option>
                <option value="Other">Other / Self-Learner</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Institution / University
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. State University"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Course / Degree / Major
              </label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="e.g. B.Tech Computer Science"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Current Semester / Grade
              </label>
              <input
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="e.g. Semester 5 or Year 2"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Target Attendance Requirement (%)
              </label>
              <input
                type="number"
                min="50"
                max="100"
                value={targetAttendancePercent}
                onChange={(e) => setTargetAttendancePercent(Number(e.target.value) || 75)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Appearance & Themes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
          Theme & Display
        </h3>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              theme === 'light'
                ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <Sun className="h-5 w-5 text-amber-500" />
            <div>
              <div className="text-xs font-bold">Light Theme</div>
              <div className="text-[11px] text-slate-500">Crisp daytime mode</div>
            </div>
          </button>

          <button
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              theme === 'dark'
                ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <Moon className="h-5 w-5 text-indigo-400" />
            <div>
              <div className="text-xs font-bold">Dark Theme</div>
              <div className="text-[11px] text-slate-500">Easy on the eyes</div>
            </div>
          </button>

          <button
            onClick={() => setTheme('system')}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              theme === 'system'
                ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <Laptop className="h-5 w-5 text-slate-500" />
            <div>
              <div className="text-xs font-bold">System Default</div>
              <div className="text-[11px] text-slate-500">Matches device settings</div>
            </div>
          </button>
        </div>
      </div>

      {/* Backup & Restore Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
          Data Backup & Portability
        </h3>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Export Academic Data (JSON)
              </h4>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Download a complete JSON snapshot containing all your {subjects.length} subjects, {tasks.length} tasks, timetable periods, attendance logs, notes, and goals.
              </p>
            </div>
            <button
              onClick={exportBackup}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-xs transition"
            >
              <Download className="h-4 w-4" />
              <span>Export JSON Backup</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Import JSON Backup
              </h4>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Restore your previous backup file into this browser. Existing records will be safely replaced with the backup.
              </p>
            </div>
            <label className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer transition">
              <Upload className="h-4 w-4 text-blue-600" />
              <span>Select Backup File</span>
              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Database Inventory Metrics */}
        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-800/60">
          <span className="font-bold text-slate-700 dark:text-slate-300">
            Stored Database Records:
          </span>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <div>• {subjects.length} Subjects</div>
            <div>• {tasks.length} Tasks</div>
            <div>• {notes.length} Notes</div>
            <div>• {assignments.length} Assignments</div>
            <div>• {exams.length} Exams</div>
            <div>• {attendance.length} Attendance entries</div>
            <div>• {files.length} Stored files</div>
          </div>
        </div>
      </div>

      {/* Danger Zone: Clear Data */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/30 p-6 dark:border-rose-900/50 dark:bg-rose-950/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
              Reset All Local Browser Data
            </h4>
            <p className="mt-1 text-xs text-rose-700/80 dark:text-rose-300/80">
              Permanently wipe all subjects, tasks, attendance records, notes, and timetable entries stored in this browser.
            </p>
          </div>

          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All Data</span>
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-rose-200 bg-white p-6 shadow-2xl dark:border-rose-900 dark:bg-slate-900">
            <AlertTriangle className="h-8 w-8 text-rose-600" />
            <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
              Are you sure you want to reset everything?
            </h3>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              This action cannot be undone. All your locally saved subjects, timetable, tasks, and notes will be permanently cleared from this device.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Yes, Wipe Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
