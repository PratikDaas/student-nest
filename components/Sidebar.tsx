'use client';

import React from 'react';
import { AppSection, ToolType } from '@/lib/types';
import {
  Home,
  LayoutDashboard,
  CalendarCheck,
  CheckSquare,
  Wrench,
  UserCog,
  Info,
  MessageSquare,
  HelpCircle,
  Clock,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Calculator,
  Timer,
  Award,
  FolderOpen,
  FileText,
  BookmarkCheck,
  X,
  HardDrive,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  currentSection: AppSection;
  setCurrentSection: (section: AppSection) => void;
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  setCurrentSection,
  activeTool,
  setActiveTool,
  isMobileOpen,
  onCloseMobile,
}) => {
  const mainNavItems: { id: AppSection; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'landing', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'planner', label: 'Study Planner', icon: CalendarCheck },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'tools', label: 'All 14 Tools', icon: Wrench },
    { id: 'profile', label: 'Profile & Settings', icon: UserCog },
  ];

  const secondaryNavItems: { id: AppSection; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'about', label: 'About', icon: Info },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
    { id: 'contact', label: 'Help & Contact', icon: HelpCircle },
  ];

  const quickToolLinks: { id: ToolType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'notes', label: 'Notes Manager', icon: FileText },
    { id: 'assignments', label: 'Assignments', icon: BookmarkCheck },
    { id: 'exams', label: 'Exam Countdown', icon: CalendarDays },
    { id: 'attendance', label: 'Attendance', icon: Award },
    { id: 'cgpa', label: 'CGPA Calculator', icon: Calculator },
    { id: 'pomodoro', label: 'Pomodoro Timer', icon: Timer },
    { id: 'calendar', label: 'Academic Calendar', icon: CalendarDays },
    { id: 'goals', label: 'Goals Tracker', icon: Award },
    { id: 'subjects', label: 'Subject Manager', icon: BookOpen },
    { id: 'files', label: 'File Manager', icon: FolderOpen },
  ];

  const handleNavigateSection = (section: AppSection) => {
    setCurrentSection(section);
    onCloseMobile();
  };

  const handleNavigateTool = (tool: ToolType) => {
    setCurrentSection('tools');
    setActiveTool(tool);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5 dark:border-slate-800">
          <button
            onClick={() => handleNavigateSection('landing')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Student<span className="text-blue-600 dark:text-blue-400">Nest</span>
              </div>
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 -mt-0.5">
                Everything in one place
              </p>
            </div>
          </button>

          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Main Sections */}
          <div>
            <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Workspace
            </div>
            <nav className="space-y-1">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigateSection(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20 dark:bg-blue-600 dark:text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick Tool Access */}
          <div>
            <div className="flex items-center justify-between px-3 pb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                14 Tools Jump
              </span>
              <button
                onClick={() => handleNavigateSection('tools')}
                className="text-[10px] font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Catalog
              </button>
            </div>
            <div className="space-y-0.5">
              {quickToolLinks.map((tool) => {
                const Icon = tool.icon;
                const isToolActive = currentSection === 'tools' && activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    onClick={() => handleNavigateTool(tool.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      isToolActive
                        ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/60 dark:text-blue-300'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isToolActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                    <span className="truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Info Links */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Information
            </div>
            <div className="space-y-1">
              {secondaryNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigateSection(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-slate-100 text-slate-900 font-semibold dark:bg-slate-800 dark:text-white'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4 text-slate-400" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Local Storage & Offline Status Card at Footer */}
        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-indigo-50/50 p-3 text-xs dark:border-blue-900/40 dark:from-slate-800/80 dark:to-slate-800/40">
            <div className="flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-300">
              <HardDrive className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>100% Local Storage</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              No account or cloud sync needed. Your records stay securely in this browser.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
