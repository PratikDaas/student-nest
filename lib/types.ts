export type Priority = 'low' | 'medium' | 'high';
export type TaskCategory = 'homework' | 'reading' | 'project' | 'exam_prep' | 'personal' | 'general';
export type AssignmentStatus = 'pending' | 'in_progress' | 'submitted';
export type AttendanceStatus = 'present' | 'absent' | 'cancelled';
export type GoalCategory = 'academic' | 'skill' | 'habit' | 'personal';
export type GoalStatus = 'in_progress' | 'completed' | 'on_hold';
export type FileCategory = 'lecture_notes' | 'assignments' | 'past_papers' | 'syllabi' | 'research' | 'other';
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
  semester: string;
  instructor?: string;
  room?: string;
  color: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  subjectId?: string;
  priority: Priority;
  category: TaskCategory;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface StudyPlan {
  id: string;
  title: string;
  subjectId?: string;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:MM
  durationMinutes: number;
  topics?: string;
  completed: boolean;
  actualMinutes?: number;
  createdAt: string;
}

export interface TimetableEntry {
  id: string;
  dayOfWeek: DayOfWeek;
  subjectId?: string;
  title: string;
  isBreak?: boolean;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  room?: string;
  instructor?: string;
  color?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subjectId?: string;
  isPinned: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectId?: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string;
  priority: Priority;
  status: AssignmentStatus;
  submissionNotes?: string;
  createdAt: string;
}

export interface Exam {
  id: string;
  title: string;
  subjectId?: string;
  examDate: string; // YYYY-MM-DD
  examTime?: string; // HH:MM
  location?: string;
  syllabus?: string;
  targetScore?: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  notes?: string;
  createdAt: string;
}

export interface GpaCourse {
  id: string;
  name: string;
  credits: number;
  grade: string;
  gradePoint: number;
}

export interface GpaRecord {
  id: string;
  semesterName: string;
  gradingScale: '4.0' | '10.0' | 'percentage';
  courses: GpaCourse[];
  semesterGpa: number;
  totalCredits: number;
  createdAt: string;
}

export interface PomodoroLog {
  id: string;
  subjectId?: string;
  durationMinutes: number;
  completedAt: string;
  type: 'work' | 'short_break' | 'long_break';
  taskTitle?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime?: string;
  endTime?: string;
  type: 'exam' | 'assignment' | 'study' | 'class' | 'custom';
  color?: string;
  createdAt: string;
}

export interface GoalMilestone {
  id: string;
  text: string;
  done: boolean;
}

export interface PersonalGoal {
  id: string;
  title: string;
  category: GoalCategory;
  targetDate: string;
  progress: number; // 0-100
  milestones: GoalMilestone[];
  status: GoalStatus;
  createdAt: string;
}

export interface AcademicFile {
  id: string;
  name: string;
  size: number;
  type: string;
  category: FileCategory;
  subjectId?: string;
  dataUrl: string; // base64 string
  uploadedAt: string;
}

export interface StudentProfile {
  studentName: string;
  educationLevel: string;
  institution: string;
  course: string;
  semester: string;
  targetAttendancePercent: number;
}

export type ToolType =
  | 'dashboard'
  | 'tasks'
  | 'planner'
  | 'timetable'
  | 'notes'
  | 'assignments'
  | 'exams'
  | 'attendance'
  | 'cgpa'
  | 'pomodoro'
  | 'calendar'
  | 'goals'
  | 'subjects'
  | 'files';

export type AppSection =
  | 'landing'
  | 'dashboard'
  | 'planner'
  | 'tasks'
  | 'tools'
  | 'profile'
  | 'about'
  | 'feedback'
  | 'contact';

export interface FullBackupData {
  version: number;
  timestamp: string;
  profile: StudentProfile;
  subjects: Subject[];
  tasks: Task[];
  studyPlans: StudyPlan[];
  timetable: TimetableEntry[];
  notes: Note[];
  assignments: Assignment[];
  exams: Exam[];
  attendance: AttendanceRecord[];
  gpaRecords: GpaRecord[];
  pomodoroLogs: PomodoroLog[];
  calendarEvents: CalendarEvent[];
  goals: PersonalGoal[];
  files: AcademicFile[];
}
