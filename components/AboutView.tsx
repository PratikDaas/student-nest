'use client';

import React from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Zap,
  WifiOff,
  Database,
  Code,
  CheckCircle2,
  HardDrive,
  Cpu,
} from 'lucide-react';

export const AboutView: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              About Student Nest
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Everything a student needs, in one place.
            </p>
          </div>
        </div>
      </div>

      {/* Mission Statement */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Our Architectural Philosophy: Offline-First & Privacy By Design
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Student Nest was created with a fundamental realization: students should not have to register accounts, sacrifice their privacy, or face paid paywalls just to track their college timetable, calculate their semester GPA, or count down to their final exams.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Unlike traditional software that locks student notes and data behind proprietary cloud servers and forced logins, Student Nest operates entirely on your device using client-side <strong>IndexedDB</strong> and <strong>Local Storage</strong>. You have 100% control over your academic data, with one-click JSON export and restore functionality.
        </p>
      </div>

      {/* Core Principles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 font-bold text-sm text-slate-900 dark:text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>Zero Tracking & No Accounts</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            No signup forms, passwords, email verification, or tracking scripts. Open the website on any device and start working immediately.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 font-bold text-sm text-slate-900 dark:text-white">
            <WifiOff className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <span>Full Offline Availability</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Compliant Progressive Web App (PWA) with service worker caching. Whether in an underground lecture hall or travelling without WiFi, your records remain instantly accessible.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 font-bold text-sm text-slate-900 dark:text-white">
            <Database className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>JSON Portability</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Easily export your entire academic dataset into an open JSON file at any time. Move between browsers, upgrade your laptop, or keep personal offline backups without vendor lock-in.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 font-bold text-sm text-slate-900 dark:text-white">
            <Zap className="h-5 w-5 text-amber-500" />
            <span>All 14 Tools Integrated</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            From the Pomodoro timer to the smart attendance safe-bunk formula, every single tool shares your enrolled subjects without requiring duplicate data entry.
          </p>
        </div>
      </div>

      {/* Tech Specifications */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <Cpu className="h-4 w-4 text-blue-600" />
          <span>System & Technology Specifications</span>
        </h3>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-slate-400 text-[11px]">Runtime:</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200">React 19 & Next.js App Router</div>
          </div>
          <div>
            <span className="text-slate-400 text-[11px]">Type System:</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200">Strict TypeScript</div>
          </div>
          <div>
            <span className="text-slate-400 text-[11px]">Storage Engine:</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200">IndexedDB & localStorage</div>
          </div>
          <div>
            <span className="text-slate-400 text-[11px]">App Delivery:</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200">Progressive Web App (PWA)</div>
          </div>
          <div>
            <span className="text-slate-400 text-[11px]">Styling:</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200">Tailwind CSS (V4)</div>
          </div>
          <div>
            <span className="text-slate-400 text-[11px]">Deployment:</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200">Vercel & Modern Edge Hosts</div>
          </div>
        </div>
      </div>
    </div>
  );
};
