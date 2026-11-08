'use client';

import React, { useState } from 'react';
import { useData } from '@/lib/DataContext';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { AppSection, ToolType } from '@/lib/types';
import {
  Search,
  Sun,
  Moon,
  Laptop,
  Download,
  Menu,
  X,
  GraduationCap,
  Sparkles,
  BookOpen,
} from 'lucide-react';

interface NavbarProps {
  currentSection: AppSection;
  setCurrentSection: (section: AppSection) => void;
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  onOpenSearch: () => void;
  onOpenMobileSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentSection,
  setCurrentSection,
  onOpenSearch,
  onOpenMobileSidebar,
}) => {
  const { theme, setTheme, profile, isDarkMode } = useData();
  const { isInstallable, install } = usePWAInstall();
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);

  const getSectionTitle = () => {
    switch (currentSection) {
      case 'landing':
        return 'Home';
      case 'dashboard':
        return 'Academic Dashboard';
      case 'planner':
        return 'Study Planner';
      case 'tasks':
        return 'Task Manager';
      case 'tools':
        return 'All 14 Student Tools';
      case 'profile':
        return 'Profile & Settings';
      case 'about':
        return 'About Student Nest';
      case 'feedback':
        return 'Feedback';
      case 'contact':
        return 'Help & Resources';
      default:
        return 'Student Nest';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
      {/* Left: Mobile hamburger & Logo / Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Logo (clickable to Landing or Dashboard) */}
        <button
          onClick={() => setCurrentSection('landing')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/20">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Student<span className="text-blue-600 dark:text-blue-400">Nest</span>
            </span>
          </div>
        </button>

        {/* Desktop Breadcrumb */}
        <div className="hidden items-center gap-2 border-l border-slate-200 pl-4 ml-2 dark:border-slate-800 md:flex">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Current
          </span>
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {getSectionTitle()}
          </span>
        </div>
      </div>

      {/* Middle/Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Search Button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700/80 sm:w-56 justify-between transition-colors"
          title="Search all tasks, notes, assignments and subjects"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate">Search tools & data...</span>
          </div>
          <kbd className="hidden rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 shadow-xs border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 sm:inline-block">
            ⌘K
          </kbd>
        </button>

        {/* PWA Install Button (if browser prompt is ready) */}
        {isInstallable && (
          <button
            onClick={install}
            className="hidden items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-blue-700 transition-colors sm:flex"
            title="Install Student Nest as App"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install App</span>
          </button>
        )}

        {/* Theme Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            title="Change Theme"
            aria-label="Theme selector"
          >
            {theme === 'dark' || (theme === 'system' && isDarkMode) ? (
              <Moon className="h-4 w-4 text-indigo-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
          </button>

          {themeDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setThemeDropdownOpen(false)}
              />
              <div className="absolute right-0 top-11 z-50 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                <button
                  onClick={() => {
                    setTheme('light');
                    setThemeDropdownOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    theme === 'light'
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                  Light Mode
                </button>
                <button
                  onClick={() => {
                    setTheme('dark');
                    setThemeDropdownOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    theme === 'dark'
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5 text-indigo-400" />
                  Dark Mode
                </button>
                <button
                  onClick={() => {
                    setTheme('system');
                    setThemeDropdownOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    theme === 'system'
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  <Laptop className="h-3.5 w-3.5 text-slate-400" />
                  System Default
                </button>
              </div>
            </>
          )}
        </div>

        {/* Student Profile Quick Badge */}
        <button
          onClick={() => setCurrentSection('profile')}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1 pl-1 pr-3 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
          title="Open Profile & Settings"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-semibold text-white">
            {profile.studentName ? profile.studentName.charAt(0).toUpperCase() : 'S'}
          </div>
          <span className="hidden text-xs font-medium text-slate-700 dark:text-slate-300 md:inline-block max-w-[100px] truncate">
            {profile.studentName || 'Student'}
          </span>
        </button>
      </div>
    </header>
  );
};
