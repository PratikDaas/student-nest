'use client';

import React, { useState } from 'react';
import { DataProvider, useData } from '@/lib/DataContext';
import { AppSection, ToolType } from '@/lib/types';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { GlobalSearchModal } from '@/components/GlobalSearchModal';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { QuickTaskModal } from '@/components/QuickTaskModal';

// Views
import { LandingPage } from '@/components/LandingPage';
import { DashboardView } from '@/components/DashboardView';
import { ProfileSettings } from '@/components/ProfileSettings';
import { ToolsDirectory } from '@/components/ToolsDirectory';
import { AboutView } from '@/components/AboutView';
import { FeedbackView } from '@/components/FeedbackView';
import { ContactView } from '@/components/ContactView';

// 14 Tools
import { TaskManager } from '@/components/tools/TaskManager';
import { StudyPlanner } from '@/components/tools/StudyPlanner';
import { TimetableCreator } from '@/components/tools/TimetableCreator';
import { NotesManager } from '@/components/tools/NotesManager';
import { AssignmentTracker } from '@/components/tools/AssignmentTracker';
import { ExamCountdown } from '@/components/tools/ExamCountdown';
import { AttendanceTracker } from '@/components/tools/AttendanceTracker';
import { GpaCalculator } from '@/components/tools/GpaCalculator';
import { PomodoroTimer } from '@/components/tools/PomodoroTimer';
import { CalendarView } from '@/components/tools/CalendarView';
import { GoalsTracker } from '@/components/tools/GoalsTracker';
import { SubjectManager } from '@/components/tools/SubjectManager';
import { FileManager } from '@/components/tools/FileManager';

// Icons for mobile bottom bar
import {
  Home,
  LayoutDashboard,
  CalendarCheck,
  CheckSquare,
  Wrench,
  UserCog,
} from 'lucide-react';

function StudentNestApp() {
  const [currentSection, setCurrentSection] = useState<AppSection>('landing');
  const [activeTool, setActiveTool] = useState<ToolType>('dashboard');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isQuickTaskOpen, setIsQuickTaskOpen] = useState(false);

  const handleNavigate = (section: AppSection, tool?: ToolType) => {
    setCurrentSection(section);
    if (tool) {
      setActiveTool(tool);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTool = (tool: ToolType) => {
    setActiveTool(tool);
    setCurrentSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render Tool View Content
  const renderActiveTool = () => {
    switch (activeTool) {
      case 'dashboard':
        return <DashboardView onNavigate={handleNavigate} onOpenQuickTaskModal={() => setIsQuickTaskOpen(true)} />;
      case 'tasks':
        return <TaskManager />;
      case 'planner':
        return <StudyPlanner />;
      case 'timetable':
        return <TimetableCreator />;
      case 'notes':
        return <NotesManager />;
      case 'assignments':
        return <AssignmentTracker />;
      case 'exams':
        return <ExamCountdown />;
      case 'attendance':
        return <AttendanceTracker />;
      case 'cgpa':
        return <GpaCalculator />;
      case 'pomodoro':
        return <PomodoroTimer />;
      case 'calendar':
        return <CalendarView />;
      case 'goals':
        return <GoalsTracker />;
      case 'subjects':
        return <SubjectManager />;
      case 'files':
        return <FileManager />;
      default:
        return <DashboardView onNavigate={handleNavigate} onOpenQuickTaskModal={() => setIsQuickTaskOpen(true)} />;
    }
  };

  // Render Main Section View
  const renderCurrentSection = () => {
    switch (currentSection) {
      case 'landing':
        return <LandingPage onNavigate={handleNavigate} />;
      case 'dashboard':
        return <DashboardView onNavigate={handleNavigate} onOpenQuickTaskModal={() => setIsQuickTaskOpen(true)} />;
      case 'planner':
        return <StudyPlanner />;
      case 'tasks':
        return <TaskManager />;
      case 'tools':
        return (
          <div className="space-y-8">
            <ToolsDirectory activeTool={activeTool} onSelectTool={handleSelectTool} />
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Active Tool View: {activeTool.toUpperCase()}
                </span>
              </div>
              {renderActiveTool()}
            </div>
          </div>
        );
      case 'profile':
        return <ProfileSettings />;
      case 'about':
        return <AboutView />;
      case 'feedback':
        return <FeedbackView />;
      case 'contact':
        return <ContactView />;
      default:
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Navigation */}
      <Navbar
        currentSection={currentSection}
        setCurrentSection={setCurrentSection}
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex w-full">
        {/* Responsive Sidebar */}
        <Sidebar
          currentSection={currentSection}
          setCurrentSection={setCurrentSection}
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Content Viewport */}
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 max-w-7xl mx-auto w-full pb-24 lg:pb-12">
          {renderCurrentSection()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-slate-200 bg-white/95 px-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        <button
          onClick={() => handleNavigate('landing')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition ${
            currentSection === 'landing'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </button>

        <button
          onClick={() => handleNavigate('dashboard')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition ${
            currentSection === 'dashboard'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => handleNavigate('tasks')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition ${
            currentSection === 'tasks'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <CheckSquare className="h-4 w-4" />
          <span>Tasks</span>
        </button>

        <button
          onClick={() => handleNavigate('tools')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition ${
            currentSection === 'tools'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Wrench className="h-4 w-4" />
          <span>Tools</span>
        </button>

        <button
          onClick={() => handleNavigate('profile')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition ${
            currentSection === 'profile'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <UserCog className="h-4 w-4" />
          <span>Profile</span>
        </button>
      </nav>

      {/* Global Modals & Notifications */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigateToTool={handleSelectTool}
        onNavigateToSection={handleNavigate}
      />

      <QuickTaskModal
        isOpen={isQuickTaskOpen}
        onClose={() => setIsQuickTaskOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}

export default function HomeEntryPage() {
  return (
    <DataProvider>
      <StudentNestApp />
    </DataProvider>
  );
}
