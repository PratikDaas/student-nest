'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '@/lib/DataContext';
import { AppSection, ToolType } from '@/lib/types';
import {
  Search,
  X,
  CheckSquare,
  FileText,
  BookmarkCheck,
  CalendarDays,
  BookOpen,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTool: (tool: ToolType) => void;
  onNavigateToSection: (section: AppSection) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigateToTool,
  onNavigateToSection,
}) => {
  const { tasks, notes, assignments, subjects, exams, calendarEvents } = useData();
  const [query, setQuery] = useState('');

  // Keyboard shortcut listener for Cmd+K / Ctrl+K & Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // Toggle
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return { tasks: [], notes: [], assignments: [], subjects: [], exams: [] };
    const q = query.toLowerCase().trim();

    const matchedTasks = tasks
      .filter((t) => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q)))
      .slice(0, 4);

    const matchedNotes = notes
      .filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.tags.some(t => t.toLowerCase().includes(q)))
      .slice(0, 4);

    const matchedAssignments = assignments
      .filter((a) => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q))
      .slice(0, 4);

    const matchedSubjects = subjects
      .filter((s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || (s.instructor && s.instructor.toLowerCase().includes(q)))
      .slice(0, 4);

    const matchedExams = exams
      .filter((e) => e.title.toLowerCase().includes(q) || (e.syllabus && e.syllabus.toLowerCase().includes(q)))
      .slice(0, 4);

    return {
      tasks: matchedTasks,
      notes: matchedNotes,
      assignments: matchedAssignments,
      subjects: matchedSubjects,
      exams: matchedExams,
    };
  }, [query, tasks, notes, assignments, subjects, exams]);

  if (!isOpen) return null;

  const totalResults =
    searchResults.tasks.length +
    searchResults.notes.length +
    searchResults.assignments.length +
    searchResults.subjects.length +
    searchResults.exams.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-xs">
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
      />
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, notes, assignments, subjects, exams..."
            className="flex-1 bg-transparent px-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 ml-2">
            ESC
          </kbd>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {!query.trim() ? (
            <div className="py-8 text-center">
              <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
                Type something to search through all your stored academic data
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  onClick={() => {
                    onNavigateToTool('tasks');
                    onClose();
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                >
                  Tasks
                </button>
                <button
                  onClick={() => {
                    onNavigateToTool('notes');
                    onClose();
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                >
                  Notes
                </button>
                <button
                  onClick={() => {
                    onNavigateToTool('assignments');
                    onClose();
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                >
                  Assignments
                </button>
                <button
                  onClick={() => {
                    onNavigateToTool('exams');
                    onClose();
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                >
                  Exams
                </button>
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No results found for &quot;{query}&quot;
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try searching by subject name, course code, or task keywords.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Tasks Results */}
              {searchResults.tasks.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    <CheckSquare className="h-3.5 w-3.5" />
                    <span>Tasks ({searchResults.tasks.length})</span>
                  </div>
                  <div className="space-y-1">
                    {searchResults.tasks.map((task) => (
                      <button
                        key={task.id}
                        onClick={() => {
                          onNavigateToTool('tasks');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between rounded-xl p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="truncate">
                          <div className={`text-xs font-medium text-slate-800 dark:text-slate-200 ${task.completed ? 'line-through opacity-60' : ''}`}>
                            {task.title}
                          </div>
                          <div className="text-[11px] text-slate-400">Due: {task.dueDate || 'No date'} • Priority: {task.priority}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes Results */}
              {searchResults.notes.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    <FileText className="h-3.5 w-3.5" />
                    <span>Notes ({searchResults.notes.length})</span>
                  </div>
                  <div className="space-y-1">
                    {searchResults.notes.map((note) => (
                      <button
                        key={note.id}
                        onClick={() => {
                          onNavigateToTool('notes');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between rounded-xl p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="truncate">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            {note.title}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate max-w-md">
                            {note.content.slice(0, 70)}...
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Assignments Results */}
              {searchResults.assignments.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    <span>Assignments ({searchResults.assignments.length})</span>
                  </div>
                  <div className="space-y-1">
                    {searchResults.assignments.map((asg) => (
                      <button
                        key={asg.id}
                        onClick={() => {
                          onNavigateToTool('assignments');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between rounded-xl p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="truncate">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            {asg.title}
                          </div>
                          <div className="text-[11px] text-slate-400">Due: {asg.dueDate} • Status: {asg.status}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Subjects Results */}
              {searchResults.subjects.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Subjects ({searchResults.subjects.length})</span>
                  </div>
                  <div className="space-y-1">
                    {searchResults.subjects.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => {
                          onNavigateToTool('subjects');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between rounded-xl p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="truncate">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            {sub.code} — {sub.name}
                          </div>
                          <div className="text-[11px] text-slate-400">{sub.credits} Credits • {sub.instructor || 'No instructor'}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Exams Results */}
              {searchResults.exams.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>Exams ({searchResults.exams.length})</span>
                  </div>
                  <div className="space-y-1">
                    {searchResults.exams.map((exm) => (
                      <button
                        key={exm.id}
                        onClick={() => {
                          onNavigateToTool('exams');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between rounded-xl p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="truncate">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            {exm.title}
                          </div>
                          <div className="text-[11px] text-slate-400">Date: {exm.examDate} at {exm.examTime || 'TBD'}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
