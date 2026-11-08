'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useData } from '@/lib/DataContext';
import { PomodoroLog } from '@/lib/types';
import { playChime } from '@/lib/audio';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  CheckCircle2,
  Sparkles,
  Volume2,
  TrendingUp,
  Flame,
} from 'lucide-react';

type Mode = 'work' | 'short_break' | 'long_break';

export const PomodoroTimer: React.FC = () => {
  const { pomodoroLogs, savePomodoroLog, subjects, tasks } = useData();

  // Settings
  const [workDuration, setWorkDuration] = useState(25);
  const [shortBreakDuration, setShortBreakDuration] = useState(5);
  const [longBreakDuration, setLongBreakDuration] = useState(15);

  const [mode, setMode] = useState<Mode>('work');
  const [timeLeft, setTimeLeft] = useState(workDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [taskTitle, setTaskTitle] = useState('');

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Switch mode helper
  const handleSwitchMode = (newMode: Mode) => {
    setIsActive(false);
    setMode(newMode);
    if (newMode === 'work') {
      setTimeLeft(workDuration * 60);
    } else if (newMode === 'short_break') {
      setTimeLeft(shortBreakDuration * 60);
    } else {
      setTimeLeft(longBreakDuration * 60);
    }
  };

  // Timer tick
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      if (mode === 'work') {
        playChime('complete');
        // Log completed session
        const log: PomodoroLog = {
          id: 'pom-' + Math.random().toString(36).substring(2, 9),
          subjectId: selectedSubjectId || undefined,
          durationMinutes: workDuration,
          completedAt: new Date().toISOString(),
          type: 'work',
          taskTitle: taskTitle.trim() || undefined,
        };
        savePomodoroLog(log);
        // Prompt break
        setMode('short_break');
        setTimeLeft(shortBreakDuration * 60);
      } else {
        playChime('break');
        setMode('work');
        setTimeLeft(workDuration * 60);
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isActive, timeLeft, mode, workDuration, shortBreakDuration, selectedSubjectId, taskTitle, savePomodoroLog]);

  const handleReset = () => {
    setIsActive(false);
    if (mode === 'work') setTimeLeft(workDuration * 60);
    else if (mode === 'short_break') setTimeLeft(shortBreakDuration * 60);
    else setTimeLeft(longBreakDuration * 60);
  };

  // Format mm:ss
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const currentTotalSeconds =
    mode === 'work'
      ? workDuration * 60
      : mode === 'short_break'
      ? shortBreakDuration * 60
      : longBreakDuration * 60;
  const progressPercent = Math.round(((currentTotalSeconds - timeLeft) / currentTotalSeconds) * 100);

  // Today's Stats
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysLogs = useMemo(() => {
    return pomodoroLogs.filter((p) => p.completedAt.startsWith(todayStr) && p.type === 'work');
  }, [pomodoroLogs, todayStr]);

  const totalMinutesFocusedToday = todaysLogs.reduce((sum, l) => sum + l.durationMinutes, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Timer className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            <span>Pomodoro Focus Timer</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Eliminate distractions with interval study blocks, built-in chimes, and productivity analytics.
          </p>
        </div>

        {/* Test Chime button */}
        <button
          onClick={() => playChime('complete')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          title="Test audio chime"
        >
          <Volume2 className="h-3.5 w-3.5 text-indigo-500" />
          <span>Test Sound</span>
        </button>
      </div>

      {/* Main Timer Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Timer & Controls */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col items-center justify-center text-center">
          {/* Mode Switcher Tabs */}
          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800 mb-8">
            <button
              onClick={() => handleSwitchMode('work')}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                mode === 'work'
                  ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Study Focus ({workDuration}m)
            </button>
            <button
              onClick={() => handleSwitchMode('short_break')}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                mode === 'short_break'
                  ? 'bg-white text-emerald-600 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Short Break ({shortBreakDuration}m)
            </button>
            <button
              onClick={() => handleSwitchMode('long_break')}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                mode === 'long_break'
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Long Break ({longBreakDuration}m)
            </button>
          </div>

          {/* Time Display */}
          <div className="relative flex flex-col items-center justify-center my-4">
            <div className="text-6xl sm:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white font-mono">
              {timeFormatted}
            </div>
            <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {mode === 'work' ? 'Deep Work Interval' : 'Rest & Recharge'}
            </div>

            {/* Linear Progress Indicator */}
            <div className="mt-6 w-64 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  mode === 'work' ? 'bg-indigo-600' : 'bg-emerald-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Play / Pause / Reset Buttons */}
          <div className="mt-8 flex items-center gap-4">
            <button
              onClick={() => setIsActive(!isActive)}
              className={`inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-bold text-white shadow-lg transition active:scale-95 ${
                isActive
                  ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/25'
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="h-5 w-5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-5 w-5" />
                  <span>Start Focus</span>
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition"
              title="Reset Timer"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>

          {/* Optional Session Focus Details */}
          <div className="mt-8 w-full max-w-md grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 text-left">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Link to Course
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="">General Study</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code || s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Current Task Label
              </label>
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g. Chapter 4 problem set"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
        </div>

        {/* Right 1 Col: Statistics & History */}
        <div className="space-y-5">
          {/* Daily Metric Cards */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Today&apos;s Focus Metrics
            </span>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {totalMinutesFocusedToday}
              </span>
              <span className="text-xs text-slate-500">minutes of deep work</span>
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {todaysLogs.length} Pomodoro interval{todaysLogs.length !== 1 ? 's' : ''} completed today
            </div>
          </div>

          {/* Session Interval Settings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Preset Intervals
            </h4>
            <div className="space-y-3 text-xs">
              <div>
                <label className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Work Duration:</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">{workDuration}m</span>
                </label>
                <div className="mt-1.5 flex gap-1.5">
                  {[20, 25, 45, 50].map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setWorkDuration(m);
                        if (mode === 'work') setTimeLeft(m * 60);
                      }}
                      className={`flex-1 rounded-lg py-1 border font-semibold ${
                        workDuration === m
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Short Break:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">{shortBreakDuration}m</span>
                </label>
                <div className="mt-1.5 flex gap-1.5">
                  {[3, 5, 10].map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setShortBreakDuration(m);
                        if (mode === 'short_break') setTimeLeft(m * 60);
                      }}
                      className={`flex-1 rounded-lg py-1 border font-semibold ${
                        shortBreakDuration === m
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Session History Log */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Recent Focus Log
            </h4>
            {pomodoroLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                Complete a 25m session to log your focus.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {pomodoroLogs.slice(0, 8).map((log) => {
                  const sub = subjects.find((s) => s.id === log.subjectId);
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 p-2 text-xs dark:bg-slate-800"
                    >
                      <div className="truncate">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {log.taskTitle || (sub?.name ? sub.name : 'Focus Session')}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(log.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {log.durationMinutes} min
                        </div>
                      </div>
                      <span className="shrink-0 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        Done
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
