'use client';

import React, { useState } from 'react';
import {
  HelpCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
  Download,
  Award,
  Clock,
  Sparkles,
} from 'lucide-react';

export const ContactView: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Where is my data stored? Does Student Nest use a cloud server?',
      a: 'No. Student Nest is 100% client-side and offline-first. All your subjects, timetable periods, assignment deadlines, exam dates, attendance logs, and notes are stored strictly inside your browser’s private IndexedDB and localStorage engines. Your academic information never leaves your personal device.',
    },
    {
      q: 'How does the Attendance "Safe Bunk" and "Required Classes" formula work?',
      a: 'If your current subject attendance is above your target (e.g. 75%), the calculator computes: floor((Present - Target * Total) / Target), telling you the exact number of classes you can miss without dropping below the threshold. If your attendance is below target, it solves: ceil((Target * Total - Present) / (1 - Target)), telling you how many consecutive lectures you must attend to recover.',
    },
    {
      q: 'How do I download or print my Timetable as a PDF?',
      a: 'Open the Timetable Creator tool and click the "Print / PDF" button. In your browser’s print dialog, choose "Save as PDF" as the destination printer. Student Nest includes dedicated print styles to produce a crisp, formatted schedule sheet.',
    },
    {
      q: 'Can I transfer my data to another computer or browser?',
      a: 'Yes! Go to "Profile & Settings" and click "Export JSON Backup". A file named "student-nest-backup-[date].json" will download. On your new device or browser, simply select "Import JSON Backup" to instantly restore all 14 tools.',
    },
    {
      q: 'Can I install Student Nest on my phone or laptop as an app?',
      a: 'Yes. Student Nest is built as a Progressive Web App (PWA). In Chrome or Edge, click the "Install App" button in the top navigation bar or address bar. On iPhone / iPad Safari, tap the Share icon and select "Add to Home Screen".',
    },
    {
      q: 'What is the maximum file size for uploaded documents in File Manager?',
      a: 'Each uploaded document has a 5 MB maximum file limit to ensure high performance and prevent browser storage exhaustion.',
    },
  ];

  const studyTips = [
    {
      title: 'The 25/5 Pomodoro Cadence',
      desc: 'Focus deeply for 25 minutes without notifications, then rest for 5 minutes. After 4 intervals, take a 15-30 minute long break to maintain cognitive stamina.',
    },
    {
      title: 'Active Recall Over Passive Re-reading',
      desc: 'Test yourself using the Flashcards and Notes Manager instead of just highlighting textbooks. Formulating answers from memory strengthens synaptic pathways.',
    },
    {
      title: 'Spaced Repetition Schedule',
      desc: 'Review notes on day 1, day 3, day 7, and day 14 prior to your exam. Use the Exam Countdown ticker to plan spaced revision blocks in the Study Planner.',
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          <span>Help Center & Academic Resources</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Everything you need to know about navigating Student Nest and maximizing your academic productivity.
        </p>
      </div>

      {/* Academic Productivity Guides */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs text-blue-600 dark:text-blue-400 mb-3">
          Science-Backed Study Strategies
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {studyTips.map((tip, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {tip.title}
              </h4>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {tip.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
          Frequently Asked Questions
        </h3>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-3.5">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between text-left text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-400 ml-2" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 ml-2" />
                  )}
                </button>

                {isOpen && (
                  <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-1 animate-in fade-in duration-150">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Support & Community Contact */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 p-6 dark:border-slate-800 dark:from-slate-900 dark:to-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Have questions or want custom features?
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Student Nest is free and open to all students globally. Check out our Feedback section to request new tools.
          </p>
        </div>

        <a
          href="mailto:support@studentnest.local?subject=Student%20Nest%20Inquiry"
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-xs transition"
        >
          <span>Email Support</span>
        </a>
      </div>
    </div>
  );
};
