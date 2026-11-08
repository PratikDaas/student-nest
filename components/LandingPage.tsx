'use client';

import React from 'react';
import { AppSection, ToolType } from '@/lib/types';
import { useData } from '@/lib/DataContext';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  WifiOff,
  Database,
  CheckCircle2,
  CalendarDays,
  Clock,
  Calculator,
  Timer,
  Award,
  FileText,
  BookmarkCheck,
  FolderOpen,
  BookOpen,
  CheckSquare,
  Users,
  Download,
  Flame,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (section: AppSection, tool?: ToolType) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { loadSampleData, subjects, tasks } = useData();
  const { isInstallable, install } = usePWAInstall();

  const featuredTools: { id: ToolType; title: string; desc: string; icon: React.FC<{ className?: string }>; tag: string }[] = [
    {
      id: 'timetable',
      title: 'Timetable Creator',
      desc: 'Visual weekly matrix with color-coded classes, break slots, and print / PDF support.',
      icon: Clock,
      tag: 'Schedule',
    },
    {
      id: 'attendance',
      title: 'Attendance Tracker',
      desc: 'Subject-wise percentage tracking with smart bunker / safe-bunk calculation.',
      icon: Award,
      tag: 'Academic Health',
    },
    {
      id: 'cgpa',
      title: 'CGPA / GPA Calculator',
      desc: 'Semester GPA & cumulative CGPA calculator with custom 4.0 or 10.0 grading scales.',
      icon: Calculator,
      tag: 'Grades',
    },
    {
      id: 'pomodoro',
      title: 'Pomodoro Focus Timer',
      desc: 'Customizable work/break intervals with audio chimes and daily focus session analytics.',
      icon: Timer,
      tag: 'Focus',
    },
    {
      id: 'exams',
      title: 'Exam Countdown',
      desc: 'Real-time live ticker countdowns for upcoming finals, midterms, and syllabus notes.',
      icon: CalendarDays,
      tag: 'Deadlines',
    },
    {
      id: 'notes',
      title: 'Notes Manager',
      desc: 'Organized notes with subject tagging, search, pin-to-top, and quick copy.',
      icon: FileText,
      tag: 'Study Notes',
    },
  ];

  const valueProps = [
    {
      icon: ShieldCheck,
      title: '100% Private & Account-Free',
      description: 'Zero registration, no email required, no cloud tracking. All your notes, grades, and records stay safely in your browser storage.',
    },
    {
      icon: WifiOff,
      title: 'Works Seamlessly Offline',
      description: 'Built as a high-performance Progressive Web App. Review your timetable, study notes, and assignments without internet connectivity.',
    },
    {
      icon: Zap,
      title: 'All 14 Student Tools in One Place',
      description: 'Replace fragmented spreadsheets, note apps, timers, and attendance counters with one unified, unified academic workstation.',
    },
    {
      icon: Database,
      title: 'JSON Backup & Portability',
      description: 'Easily export your entire academic dataset into a clean JSON file and import it anytime on another device or after a browser cleanup.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-slate-200/80 dark:border-slate-800">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-500/15 via-indigo-500/10 to-violet-500/15 blur-3xl -z-10 rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-blue-800 text-xs font-semibold shadow-xs dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300 mb-6">
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Academic Management & Productivity Hub</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Everything a student needs,{' '}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              in one place.
            </span>
          </h1>

          {/* Subheading */}
          <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
            The all-in-one productivity suite for school, college, and university students. Manage your timetable, attendance, assignments, CGPA, exams, notes, and study sessions—with zero login required and instant offline capability.
          </p>

          {/* CTAs */}
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700 active:scale-98 transition-all"
            >
              <span>Get Started Immediately</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => onNavigate('tools')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 transition-colors"
            >
              <span>Explore All 14 Tools</span>
            </button>

            {isInstallable && (
              <button
                onClick={install}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <Download className="h-4 w-4" />
                <span>Install PWA App</span>
              </button>
            )}
          </div>

          {/* Quick Demo Pre-population notice */}
          {subjects.length === 0 && (
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>First time here?</span>
              <button
                onClick={async () => {
                  await loadSampleData();
                  onNavigate('dashboard');
                }}
                className="text-blue-600 dark:text-blue-400 font-semibold underline underline-offset-2 hover:text-blue-700"
              >
                Load demo academic data
              </button>
              <span>to see the app in action!</span>
            </div>
          )}

          {/* Interactive Feature Highlights Strip */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6 border-t border-slate-200/60 dark:border-slate-800/60 text-left">
            <div className="p-3">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">14</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Integrated Tools</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Tasks, timetable, CGPA, exams & more</p>
            </div>
            <div className="p-3">
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">0s</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Zero Signup</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Open URL & start working directly</p>
            </div>
            <div className="p-3">
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">100%</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Browser Stored</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Private IndexedDB on your device</p>
            </div>
            <div className="p-3">
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">PWA</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Offline Capable</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Installable on desktop & mobile</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Tools Grid */}
      <section className="py-16 md:py-24 max-w-6xl mx-auto px-4 sm:px-6 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Student Productivity Suite
          </h2>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Built for Academic Excellence
          </p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            No bloated setups. Every tool is thoughtfully tuned for school and university workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.id}
                onClick={() => onNavigate('tools', tool.id)}
                className="group relative cursor-pointer rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-400 hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors dark:bg-slate-800 dark:text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tool.tag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {tool.title}
                </h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tool.desc}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  <span>Open Tool</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

        {/* View All 14 Tools CTA Card */}
        <div className="mt-8 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 dark:border-blue-900/50 dark:from-slate-900 dark:to-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Looking for To-Do Lists, Study Planner, Calendar, or File Storage?
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Student Nest includes all 14 tools ready to use without restrictions.
            </p>
          </div>
          <button
            onClick={() => onNavigate('tools')}
            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
          >
            <span>View All 14 Tools</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Why Student Nest Section */}
      <section className="py-16 bg-white dark:bg-slate-900 border-t border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Why Choose Student Nest
            </h2>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Designed for Privacy & Speed
            </p>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Traditional student apps force you to register, endure ads, or depend on continuous internet access. Student Nest is built differently.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {valueProps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/20">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950 py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 dark:text-white">Student Nest</span>
              <p className="text-[11px] text-slate-500">Everything a student needs, in one place.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 dark:text-slate-400">
            <button onClick={() => onNavigate('dashboard')} className="hover:text-blue-600 dark:hover:text-blue-400">
              Dashboard
            </button>
            <button onClick={() => onNavigate('tasks')} className="hover:text-blue-600 dark:hover:text-blue-400">
              Tasks
            </button>
            <button onClick={() => onNavigate('planner')} className="hover:text-blue-600 dark:hover:text-blue-400">
              Study Planner
            </button>
            <button onClick={() => onNavigate('tools')} className="hover:text-blue-600 dark:hover:text-blue-400">
              All Tools
            </button>
            <button onClick={() => onNavigate('about')} className="hover:text-blue-600 dark:hover:text-blue-400">
              About
            </button>
            <button onClick={() => onNavigate('feedback')} className="hover:text-blue-600 dark:hover:text-blue-400">
              Feedback
            </button>
            <button onClick={() => onNavigate('contact')} className="hover:text-blue-600 dark:hover:text-blue-400">
              Help & FAQ
            </button>
          </div>

          <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center md:text-right">
            Client-side offline storage • No cookies or ads
          </p>
        </div>
      </footer>
    </div>
  );
};
