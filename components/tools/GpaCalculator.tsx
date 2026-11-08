'use client';

import React, { useState, useMemo } from 'react';
import { useData } from '@/lib/DataContext';
import { GpaRecord, GpaCourse } from '@/lib/types';
import {
  Calculator,
  Plus,
  Trash2,
  TrendingUp,
  History,
  RotateCcw,
  Save,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';

const GRADE_POINTS_4_0: { [key: string]: number } = {
  'A+': 4.0,
  'A': 4.0,
  'A-': 3.7,
  'B+': 3.3,
  'B': 3.0,
  'B-': 2.7,
  'C+': 2.3,
  'C': 2.0,
  'C-': 1.7,
  'D': 1.0,
  'F': 0.0,
};

const GRADE_POINTS_10_0: { [key: string]: number } = {
  'O (Outstanding)': 10.0,
  'A+ (Excellent)': 9.0,
  'A (Very Good)': 8.0,
  'B+ (Good)': 7.0,
  'B (Above Average)': 6.0,
  'C (Average)': 5.0,
  'P (Pass)': 4.0,
  'F (Fail)': 0.0,
};

export const GpaCalculator: React.FC = () => {
  const { gpaRecords, saveGpaRecord, deleteGpaRecord, subjects, showToast } = useData();

  const [scale, setScale] = useState<'4.0' | '10.0'>('4.0');
  const [semesterName, setSemesterName] = useState('Current Semester');

  // Interactive course rows
  const [courses, setCourses] = useState<GpaCourse[]>([
    { id: '1', name: 'Course 1', credits: 4, grade: 'A', gradePoint: 4.0 },
    { id: '2', name: 'Course 2', credits: 4, grade: 'A-', gradePoint: 3.7 },
    { id: '3', name: 'Course 3', credits: 3, grade: 'B+', gradePoint: 3.3 },
    { id: '4', name: 'Course 4', credits: 3, grade: 'A', gradePoint: 4.0 },
  ]);

  const addCourseRow = () => {
    const newId = Math.random().toString(36).substring(2, 9);
    const defaultGrade = scale === '4.0' ? 'A' : 'A+ (Excellent)';
    const defaultPoint = scale === '4.0' ? 4.0 : 9.0;

    setCourses([
      ...courses,
      {
        id: newId,
        name: `Course ${courses.length + 1}`,
        credits: 3,
        grade: defaultGrade,
        gradePoint: defaultPoint,
      },
    ]);
  };

  const importFromSubjects = () => {
    if (subjects.length === 0) {
      showToast('No registered subjects in Subject Manager', 'info');
      return;
    }
    const mapped: GpaCourse[] = subjects.map((s, idx) => ({
      id: 'c-imp-' + idx,
      name: s.code ? `${s.code} - ${s.name}` : s.name,
      credits: s.credits || 3,
      grade: scale === '4.0' ? 'A' : 'A+ (Excellent)',
      gradePoint: scale === '4.0' ? 4.0 : 9.0,
    }));
    setCourses(mapped);
    showToast('Imported courses from your Subject Manager', 'success');
  };

  const updateCourse = (id: string, updates: Partial<GpaCourse>) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const updated = { ...c, ...updates };
          // If grade changed, update gradePoint automatically
          if (updates.grade) {
            if (scale === '4.0' && GRADE_POINTS_4_0[updates.grade] !== undefined) {
              updated.gradePoint = GRADE_POINTS_4_0[updates.grade];
            } else if (scale === '10.0' && GRADE_POINTS_10_0[updates.grade] !== undefined) {
              updated.gradePoint = GRADE_POINTS_10_0[updates.grade];
            }
          }
          return updated;
        }
        return c;
      })
    );
  };

  const removeCourse = (id: string) => {
    setCourses(courses.filter((c) => c.id !== id));
  };

  // Current Semester GPA Calculation
  const currentSemesterStats = useMemo(() => {
    let totalQualityPoints = 0;
    let totalCredits = 0;

    courses.forEach((c) => {
      const cr = Number(c.credits) || 0;
      const gp = Number(c.gradePoint) || 0;
      totalCredits += cr;
      totalQualityPoints += cr * gp;
    });

    const gpa = totalCredits > 0 ? totalQualityPoints / totalCredits : 0;
    return { gpa: Math.round(gpa * 100) / 100, totalCredits };
  }, [courses]);

  // Overall Cumulative CGPA Calculation from saved semesters + current
  const cumulativeStats = useMemo(() => {
    let sumQualityPoints = 0;
    let sumCredits = 0;

    gpaRecords.forEach((record) => {
      sumCredits += record.totalCredits;
      sumQualityPoints += record.semesterGpa * record.totalCredits;
    });

    const cgpa = sumCredits > 0 ? sumQualityPoints / sumCredits : currentSemesterStats.gpa;
    return {
      cgpa: Math.round(cgpa * 100) / 100,
      totalCredits: sumCredits,
      semestersCount: gpaRecords.length,
    };
  }, [gpaRecords, currentSemesterStats]);

  const handleSaveSemester = async () => {
    if (courses.length === 0) return;

    const record: GpaRecord = {
      id: 'gpa-' + Math.random().toString(36).substring(2, 9),
      semesterName,
      gradingScale: scale,
      courses,
      semesterGpa: currentSemesterStats.gpa,
      totalCredits: currentSemesterStats.totalCredits,
      createdAt: new Date().toISOString(),
    };

    await saveGpaRecord(record);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calculator className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span>CGPA & GPA Calculator</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Calculate single-semester GPA and cumulative credit-weighted CGPA with custom scales.
          </p>
        </div>

        {/* Grading Scale Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Grading Scale:</span>
          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              onClick={() => setScale('4.0')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                scale === '4.0'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              4.0 Scale (US)
            </button>
            <button
              onClick={() => setScale('10.0')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                scale === '10.0'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              10.0 Scale
            </button>
          </div>
        </div>
      </div>

      {/* Main Results Display Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Semester GPA */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Semester GPA
            </span>
            <div className="mt-2 text-4xl font-extrabold text-slate-900 dark:text-white">
              {currentSemesterStats.gpa.toFixed(2)}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Based on {currentSemesterStats.totalCredits} credit hours
            </div>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400">
            <Calculator className="h-7 w-7" />
          </div>
        </div>

        {/* Overall CGPA */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Overall Cumulative CGPA
            </span>
            <div className="mt-2 text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {cumulativeStats.cgpa.toFixed(2)}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Weighted across {cumulativeStats.semestersCount} saved semester records
            </div>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
            <TrendingUp className="h-7 w-7" />
          </div>
        </div>
      </div>

      {/* Course Entry Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={semesterName}
              onChange={(e) => setSemesterName(e.target.value)}
              className="font-bold text-sm text-slate-900 border-b border-dashed border-slate-300 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            {subjects.length > 0 && (
              <button
                onClick={importFromSubjects}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Import from Subjects</span>
              </button>
            )}

            <button
              onClick={addCourseRow}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Course</span>
            </button>

            <button
              onClick={handleSaveSemester}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Semester</span>
            </button>
          </div>
        </div>

        {/* Courses List */}
        <div className="mt-4 space-y-3">
          {courses.map((course, idx) => (
            <div
              key={course.id}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800/80 dark:bg-slate-800/40"
            >
              <div className="flex items-center gap-3 flex-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-200/80 text-[11px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={course.name}
                  onChange={(e) => updateCourse(course.id, { name: e.target.value })}
                  placeholder="Course title"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-slate-500">Credits:</span>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={course.credits}
                    onChange={(e) => updateCourse(course.id, { credits: Number(e.target.value) || 1 })}
                    className="w-14 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-slate-500">Grade:</span>
                  <select
                    value={course.grade}
                    onChange={(e) => updateCourse(course.id, { grade: e.target.value })}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white font-semibold"
                  >
                    {scale === '4.0'
                      ? Object.keys(GRADE_POINTS_4_0).map((g) => (
                          <option key={g} value={g}>
                            {g} ({GRADE_POINTS_4_0[g]})
                          </option>
                        ))
                      : Object.keys(GRADE_POINTS_10_0).map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                  </select>
                </div>

                <button
                  onClick={() => removeCourse(course.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  title="Remove course"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saved Semesters History */}
      {gpaRecords.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <History className="h-4 w-4 text-slate-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Calculation History & Past Semesters
            </h3>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gpaRecords.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                      {rec.semesterName}
                    </h4>
                    <button
                      onClick={() => deleteGpaRecord(rec.id)}
                      className="text-slate-400 hover:text-rose-600"
                      title="Delete record"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                    {rec.semesterGpa.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {rec.totalCredits} credits • {rec.courses.length} courses
                  </div>
                </div>

                <div className="mt-3 border-t border-slate-200/80 pt-2 text-[10px] text-slate-400">
                  Saved on {new Date(rec.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
