'use client';

import React, { useState } from 'react';
import { ToolType } from '@/lib/types';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarCheck,
  Clock,
  FileText,
  BookmarkCheck,
  CalendarDays,
  Award,
  Calculator,
  Timer,
  Target,
  BookOpen,
  FolderOpen,
  ArrowRight,
  Search,
  Sparkles,
} from 'lucide-react';

interface ToolsDirectoryProps {
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
}

export const ToolsDirectory: React.FC<ToolsDirectoryProps> = ({
  activeTool,
  onSelectTool,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const toolsList: {
    id: ToolType;
    number: number;
    title: string;
    description: string;
    category: 'schedule' | 'tasks' | 'performance' | 'knowledge';
    icon: React.FC<{ className?: string }>;
    badge: string;
  }[] = [
    {
      id: 'dashboard',
      number: 1,
      title: 'Academic Dashboard',
      description: 'Overall student overview, real calculated metrics, today’s classes, and upcoming deadlines.',
      category: 'schedule',
      icon: LayoutDashboard,
      badge: 'Hub',
    },
    {
      id: 'tasks',
      number: 2,
      title: 'To-do List / Task Manager',
      description: 'Track daily homework, reading assignments, priority levels, categories, and due dates.',
      category: 'tasks',
      icon: CheckSquare,
      badge: 'Daily',
    },
    {
      id: 'planner',
      number: 3,
      title: 'Study Planner',
      description: 'Schedule focused study sessions, subjects, durations, and track completed revision hours.',
      category: 'schedule',
      icon: CalendarCheck,
      badge: 'Planning',
    },
    {
      id: 'timetable',
      number: 4,
      title: 'Timetable Creator',
      description: 'Weekly class schedule matrix with breaks, teacher details, and printable PDF export.',
      category: 'schedule',
      icon: Clock,
      badge: 'Schedule',
    },
    {
      id: 'notes',
      number: 5,
      title: 'Notes Manager',
      description: 'Subject-categorized text notes with tags, pinned cheat sheets, and quick copy.',
      category: 'knowledge',
      icon: FileText,
      badge: 'Study',
    },
    {
      id: 'assignments',
      number: 6,
      title: 'Assignment Tracker',
      description: 'Deliverables with submission statuses (Pending, In Progress, Submitted) and overdue warnings.',
      category: 'tasks',
      icon: BookmarkCheck,
      badge: 'Submissions',
    },
    {
      id: 'exams',
      number: 7,
      title: 'Exam Countdown',
      description: 'Real-time live tickers counting down days, hours, and seconds to finals and midterms.',
      category: 'tasks',
      icon: CalendarDays,
      badge: 'Deadlines',
    },
    {
      id: 'attendance',
      number: 8,
      title: 'Attendance Tracker',
      description: 'Subject-wise percentage tracking with smart bunker and safe-bunk formula calculator.',
      category: 'performance',
      icon: Award,
      badge: 'Calculator',
    },
    {
      id: 'cgpa',
      number: 9,
      title: 'CGPA / GPA Calculator',
      description: 'Semester GPA & cumulative credit-weighted CGPA with 4.0 US and 10.0 grading scales.',
      category: 'performance',
      icon: Calculator,
      badge: 'Grades',
    },
    {
      id: 'pomodoro',
      number: 10,
      title: 'Pomodoro Timer',
      description: 'Focus timer intervals (25/50m), break chimes, audio synthesis, and daily study statistics.',
      category: 'performance',
      icon: Timer,
      badge: 'Focus',
    },
    {
      id: 'calendar',
      number: 11,
      title: 'Academic Calendar',
      description: 'Monthly and agenda views aggregating exams, assignment deadlines, classes, and study blocks.',
      category: 'schedule',
      icon: CalendarDays,
      badge: 'Events',
    },
    {
      id: 'goals',
      number: 12,
      title: 'Personal Goals Tracker',
      description: 'Define semester academic goals, sub-milestones checklist, and progress indicators.',
      category: 'tasks',
      icon: Target,
      badge: 'Milestones',
    },
    {
      id: 'subjects',
      number: 13,
      title: 'Subject Manager',
      description: 'Central hub for enrolled courses, course codes, professors, credits, and classroom tags.',
      category: 'knowledge',
      icon: BookOpen,
      badge: 'Core',
    },
    {
      id: 'files',
      number: 14,
      title: 'File Manager',
      description: 'Store and organize academic files, past papers, slides, and PDFs locally (up to 5 MB).',
      category: 'knowledge',
      icon: FolderOpen,
      badge: 'Storage',
    },
  ];

  const filteredTools = toolsList.filter((tool) => {
    if (categoryFilter !== 'all' && tool.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTitle = tool.title.toLowerCase().includes(q);
      const matchesDesc = tool.description.toLowerCase().includes(q);
      if (!matchesTitle && !matchesDesc) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span>All 14 Student Productivity Tools</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete suite of academic management tools—click any tool to launch its interactive workstation.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              categoryFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            All 14 Tools
          </button>
          <button
            onClick={() => setCategoryFilter('schedule')}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              categoryFilter === 'schedule'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            Schedule & Planning
          </button>
          <button
            onClick={() => setCategoryFilter('tasks')}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              categoryFilter === 'tasks'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            Tasks & Deadlines
          </button>
          <button
            onClick={() => setCategoryFilter('performance')}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              categoryFilter === 'performance'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            Grades & Focus
          </button>
          <button
            onClick={() => setCategoryFilter('knowledge')}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              categoryFilter === 'knowledge'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            Notes & Storage
          </button>
        </div>

        <div className="relative w-full md:w-56">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tools..."
            className="w-full rounded-xl bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTools.map((tool) => {
          const Icon = tool.icon;
          const isCurrentActive = activeTool === tool.id;

          return (
            <div
              key={tool.id}
              onClick={() => onSelectTool(tool.id)}
              className={`group flex flex-col justify-between rounded-2xl border p-5 shadow-xs cursor-pointer transition-all ${
                isCurrentActive
                  ? 'border-blue-600 bg-blue-50/20 ring-2 ring-blue-600/20 dark:border-blue-500 dark:bg-blue-950/20'
                  : 'border-slate-200 bg-white hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors dark:bg-slate-800 dark:text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-400">
                      #{tool.number}
                    </span>
                  </div>

                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tool.badge}
                  </span>
                </div>

                <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {tool.title}
                </h3>

                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tool.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span>{isCurrentActive ? 'Currently Active' : 'Launch Tool'}</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
