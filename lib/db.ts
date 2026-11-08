import {
  Subject,
  Task,
  StudyPlan,
  TimetableEntry,
  Note,
  Assignment,
  Exam,
  AttendanceRecord,
  GpaRecord,
  PomodoroLog,
  CalendarEvent,
  PersonalGoal,
  AcademicFile,
  FullBackupData,
  StudentProfile,
} from './types';

const DB_NAME = 'student_nest_db';
const DB_VERSION = 1;

const STORES = [
  'subjects',
  'tasks',
  'studyPlans',
  'timetable',
  'notes',
  'assignments',
  'exams',
  'attendance',
  'gpaRecords',
  'pomodoroLogs',
  'calendarEvents',
  'goals',
  'files',
] as const;

type StoreName = (typeof STORES)[number];

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this environment'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      STORES.forEach((storeName) => {
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' });
        }
      });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllFromStore<T>(storeName: StoreName): Promise<T[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error(`Error reading from store ${storeName}:`, err);
    return [];
  }
}

export async function saveToStore<T extends { id: string }>(storeName: StoreName, item: T): Promise<T> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.put(item);

    request.onsuccess = () => resolve(item);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteFromStore(storeName: StoreName, id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearStore(storeName: StoreName): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function exportAllData(profile: StudentProfile): Promise<FullBackupData> {
  const [
    subjects,
    tasks,
    studyPlans,
    timetable,
    notes,
    assignments,
    exams,
    attendance,
    gpaRecords,
    pomodoroLogs,
    calendarEvents,
    goals,
    files,
  ] = await Promise.all([
    getAllFromStore<Subject>('subjects'),
    getAllFromStore<Task>('tasks'),
    getAllFromStore<StudyPlan>('studyPlans'),
    getAllFromStore<TimetableEntry>('timetable'),
    getAllFromStore<Note>('notes'),
    getAllFromStore<Assignment>('assignments'),
    getAllFromStore<Exam>('exams'),
    getAllFromStore<AttendanceRecord>('attendance'),
    getAllFromStore<GpaRecord>('gpaRecords'),
    getAllFromStore<PomodoroLog>('pomodoroLogs'),
    getAllFromStore<CalendarEvent>('calendarEvents'),
    getAllFromStore<PersonalGoal>('goals'),
    getAllFromStore<AcademicFile>('files'),
  ]);

  return {
    version: 1,
    timestamp: new Date().toISOString(),
    profile,
    subjects,
    tasks,
    studyPlans,
    timetable,
    notes,
    assignments,
    exams,
    attendance,
    gpaRecords,
    pomodoroLogs,
    calendarEvents,
    goals,
    files,
  };
}

export async function importAllData(data: FullBackupData): Promise<boolean> {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid backup file format');
  }

  const db = await openDB();

  // Clear existing and replace with imported
  for (const storeName of STORES) {
    await clearStore(storeName);
  }

  const populateStore = async <T extends { id: string }>(storeName: StoreName, items?: T[]) => {
    if (!items || !Array.isArray(items)) return;
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    for (const item of items) {
      if (item && item.id) {
        store.put(item);
      }
    }
    return new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  };

  await Promise.all([
    populateStore('subjects', data.subjects),
    populateStore('tasks', data.tasks),
    populateStore('studyPlans', data.studyPlans),
    populateStore('timetable', data.timetable),
    populateStore('notes', data.notes),
    populateStore('assignments', data.assignments),
    populateStore('exams', data.exams),
    populateStore('attendance', data.attendance),
    populateStore('gpaRecords', data.gpaRecords),
    populateStore('pomodoroLogs', data.pomodoroLogs),
    populateStore('calendarEvents', data.calendarEvents),
    populateStore('goals', data.goals),
    populateStore('files', data.files),
  ]);

  return true;
}

export async function wipeAllData(): Promise<void> {
  for (const storeName of STORES) {
    await clearStore(storeName);
  }
}

// Sample Data generator for instant preview and onboarding
export async function seedSampleData(): Promise<void> {
  const sampleSubjects: Subject[] = [
    {
      id: 'sub-1',
      name: 'Computer Architecture & Systems',
      code: 'CS 301',
      credits: 4,
      semester: 'Semester 5',
      instructor: 'Dr. Evelyn Reed',
      room: 'Hall B-204',
      color: 'blue',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sub-2',
      name: 'Data Structures & Algorithms',
      code: 'CS 201',
      credits: 4,
      semester: 'Semester 5',
      instructor: 'Prof. Alan Vance',
      room: 'Lab 4',
      color: 'indigo',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sub-3',
      name: 'Calculus & Linear Algebra',
      code: 'MATH 240',
      credits: 3,
      semester: 'Semester 5',
      instructor: 'Dr. Sarah Mitchell',
      room: 'Auditorium 1',
      color: 'emerald',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sub-4',
      name: 'Technical Writing & Ethics',
      code: 'HUM 110',
      credits: 2,
      semester: 'Semester 5',
      instructor: 'Prof. Marcus Chen',
      room: 'Seminar Rm 3',
      color: 'amber',
      createdAt: new Date().toISOString(),
    },
  ];

  const now = new Date();
  const getOffsetDate = (days: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  const sampleTasks: Task[] = [
    {
      id: 'tsk-1',
      title: 'Review Chapter 4 Cache Memory Pipeline',
      description: 'Focus on direct-mapped vs set-associative caches',
      subjectId: 'sub-1',
      priority: 'high',
      category: 'reading',
      dueDate: getOffsetDate(1),
      completed: false,
      createdAt: now.toISOString(),
    },
    {
      id: 'tsk-2',
      title: 'Implement Dijkstra and Prim in C++',
      description: 'Write test cases for dense and sparse graphs',
      subjectId: 'sub-2',
      priority: 'high',
      category: 'homework',
      dueDate: getOffsetDate(3),
      completed: false,
      createdAt: now.toISOString(),
    },
    {
      id: 'tsk-3',
      title: 'Submit Ethics Case Study Draft',
      description: 'AI governance in autonomous healthcare',
      subjectId: 'sub-4',
      priority: 'medium',
      category: 'project',
      dueDate: getOffsetDate(5),
      completed: false,
      createdAt: now.toISOString(),
    },
    {
      id: 'tsk-4',
      title: 'Eigenvalue problem set #3',
      description: 'Problems 12 through 28',
      subjectId: 'sub-3',
      priority: 'low',
      category: 'homework',
      dueDate: getOffsetDate(-1),
      completed: true,
      completedAt: now.toISOString(),
      createdAt: now.toISOString(),
    },
  ];

  const sampleAssignments: Assignment[] = [
    {
      id: 'asg-1',
      title: 'Graph Algorithms Benchmark Report',
      subjectId: 'sub-2',
      description: 'Run empirical runtime tests on 10,000 node graphs and compare with theoretical big-O notation.',
      dueDate: getOffsetDate(4),
      priority: 'high',
      status: 'in_progress',
      createdAt: now.toISOString(),
    },
    {
      id: 'asg-2',
      title: 'Cache Simulator in Python',
      subjectId: 'sub-1',
      description: 'Simulate L1/L2 cache hit/miss ratio for standard memory traces.',
      dueDate: getOffsetDate(8),
      priority: 'medium',
      status: 'pending',
      createdAt: now.toISOString(),
    },
    {
      id: 'asg-3',
      title: 'Ethics Essay: Intellectual Property in Open Source',
      subjectId: 'sub-4',
      description: '1500 words on GPL vs MIT licenses in university research.',
      dueDate: getOffsetDate(12),
      priority: 'low',
      status: 'pending',
      createdAt: now.toISOString(),
    },
  ];

  const sampleExams: Exam[] = [
    {
      id: 'exm-1',
      title: 'Algorithms Midterm Examination',
      subjectId: 'sub-2',
      examDate: getOffsetDate(10),
      examTime: '10:00',
      location: 'Main Exam Hall 2',
      syllabus: 'Chapters 1-7: Trees, Heaps, Graphs, Dynamic Programming',
      targetScore: '90%',
      createdAt: now.toISOString(),
    },
    {
      id: 'exm-2',
      title: 'Computer Architecture Mid-Term',
      subjectId: 'sub-1',
      examDate: getOffsetDate(16),
      examTime: '14:00',
      location: 'Science Complex C-1',
      syllabus: 'Instruction set architecture, pipelining hazards, cache memory',
      targetScore: '85%',
      createdAt: now.toISOString(),
    },
  ];

  const sampleTimetable: TimetableEntry[] = [
    { id: 'tt-1', dayOfWeek: 'Monday', subjectId: 'sub-1', title: 'Computer Architecture', startTime: '09:00', endTime: '10:30', room: 'B-204', instructor: 'Dr. Reed', color: 'blue' },
    { id: 'tt-2', dayOfWeek: 'Monday', isBreak: true, title: 'Break', startTime: '10:30', endTime: '11:00' },
    { id: 'tt-3', dayOfWeek: 'Monday', subjectId: 'sub-2', title: 'Data Structures Lab', startTime: '11:00', endTime: '13:00', room: 'Lab 4', instructor: 'Prof. Vance', color: 'indigo' },
    { id: 'tt-4', dayOfWeek: 'Tuesday', subjectId: 'sub-3', title: 'Calculus & Linear Algebra', startTime: '10:00', endTime: '11:30', room: 'Auditorium 1', instructor: 'Dr. Mitchell', color: 'emerald' },
    { id: 'tt-5', dayOfWeek: 'Tuesday', subjectId: 'sub-4', title: 'Technical Writing', startTime: '13:00', endTime: '14:30', room: 'Seminar Rm 3', instructor: 'Prof. Chen', color: 'amber' },
    { id: 'tt-6', dayOfWeek: 'Wednesday', subjectId: 'sub-2', title: 'Data Structures Lecture', startTime: '09:30', endTime: '11:00', room: 'Hall B-204', instructor: 'Prof. Vance', color: 'indigo' },
    { id: 'tt-7', dayOfWeek: 'Thursday', subjectId: 'sub-1', title: 'Computer Architecture Lab', startTime: '14:00', endTime: '16:00', room: 'Hardware Lab', instructor: 'Dr. Reed', color: 'blue' },
    { id: 'tt-8', dayOfWeek: 'Friday', subjectId: 'sub-3', title: 'Math Problem Solving', startTime: '11:00', endTime: '12:30', room: 'Auditorium 1', instructor: 'Dr. Mitchell', color: 'emerald' },
  ];

  const sampleAttendance: AttendanceRecord[] = [
    { id: 'att-1', subjectId: 'sub-1', date: getOffsetDate(-6), status: 'present', createdAt: now.toISOString() },
    { id: 'att-2', subjectId: 'sub-1', date: getOffsetDate(-4), status: 'present', createdAt: now.toISOString() },
    { id: 'att-3', subjectId: 'sub-1', date: getOffsetDate(-2), status: 'present', createdAt: now.toISOString() },
    { id: 'att-4', subjectId: 'sub-2', date: getOffsetDate(-7), status: 'present', createdAt: now.toISOString() },
    { id: 'att-5', subjectId: 'sub-2', date: getOffsetDate(-5), status: 'absent', notes: 'Fever', createdAt: now.toISOString() },
    { id: 'att-6', subjectId: 'sub-2', date: getOffsetDate(-3), status: 'present', createdAt: now.toISOString() },
    { id: 'att-7', subjectId: 'sub-2', date: getOffsetDate(-1), status: 'present', createdAt: now.toISOString() },
    { id: 'att-8', subjectId: 'sub-3', date: getOffsetDate(-5), status: 'present', createdAt: now.toISOString() },
    { id: 'att-9', subjectId: 'sub-3', date: getOffsetDate(-2), status: 'present', createdAt: now.toISOString() },
    { id: 'att-10', subjectId: 'sub-4', date: getOffsetDate(-4), status: 'present', createdAt: now.toISOString() },
  ];

  const sampleNotes: Note[] = [
    {
      id: 'nt-1',
      title: 'Dynamic Programming Cheat Sheet',
      content: '1. Identify optimal substructure\n2. Define state variables (e.g. dp[i][j])\n3. Formulate the recurrence relation\n4. Base cases: memoize or table fill\n5. Time & Space complexity analysis: O(N*W)',
      subjectId: 'sub-2',
      isPinned: true,
      tags: ['Algorithms', 'CheatSheet', 'ExamPrep'],
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: 'nt-2',
      title: 'Pipelining Hazards Summary',
      content: 'Structural Hazards: Resource conflict (e.g., single memory port)\nData Hazards: Read-After-Write (RAW), solved by forwarding/stalling\nControl Hazards: Branch penalties, branch prediction & delay slots',
      subjectId: 'sub-1',
      isPinned: false,
      tags: ['Hardware', 'Pipelining'],
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
  ];

  const sampleGoals: PersonalGoal[] = [
    {
      id: 'gl-1',
      title: 'Maintain Semester GPA Above 3.8',
      category: 'academic',
      targetDate: getOffsetDate(60),
      progress: 75,
      status: 'in_progress',
      milestones: [
        { id: 'm-1', text: 'Score 85%+ in CS301 Midterm', done: false },
        { id: 'm-2', text: 'Complete all DSA assignments on time', done: true },
        { id: 'm-3', text: 'Attend 90%+ of math recitation sessions', done: true },
      ],
      createdAt: now.toISOString(),
    },
    {
      id: 'gl-2',
      title: 'Read 2 Peer-Reviewed Systems Papers per Week',
      category: 'skill',
      targetDate: getOffsetDate(45),
      progress: 50,
      status: 'in_progress',
      milestones: [
        { id: 'm-4', text: 'Read Google MapReduce paper', done: true },
        { id: 'm-5', text: 'Read Spanner database paper', done: false },
      ],
      createdAt: now.toISOString(),
    },
  ];

  const sampleStudyPlans: StudyPlan[] = [
    {
      id: 'sp-1',
      title: 'Deep Focus: Graph Traversals & Trees',
      subjectId: 'sub-2',
      date: getOffsetDate(0),
      startTime: '16:00',
      durationMinutes: 90,
      topics: 'BFS, DFS, Topological sort, Cycle detection in directed graphs',
      completed: false,
      createdAt: now.toISOString(),
    },
    {
      id: 'sp-2',
      title: 'Calculus Practice Problems',
      subjectId: 'sub-3',
      date: getOffsetDate(1),
      startTime: '10:00',
      durationMinutes: 60,
      topics: 'Eigenvectors, Diagonalization of matrices',
      completed: false,
      createdAt: now.toISOString(),
    },
  ];

  const sampleGpa: GpaRecord[] = [
    {
      id: 'gpa-1',
      semesterName: 'Semester 4',
      gradingScale: '4.0',
      courses: [
        { id: 'c-1', name: 'Object Oriented Programming', credits: 4, grade: 'A', gradePoint: 4.0 },
        { id: 'c-2', name: 'Discrete Mathematics', credits: 3, grade: 'A-', gradePoint: 3.7 },
        { id: 'c-3', name: 'Database Systems', credits: 4, grade: 'A', gradePoint: 4.0 },
        { id: 'c-4', name: 'Probability & Statistics', credits: 3, grade: 'B+', gradePoint: 3.3 },
      ],
      semesterGpa: 3.81,
      totalCredits: 14,
      createdAt: now.toISOString(),
    },
  ];

  const samplePomodoro: PomodoroLog[] = [
    {
      id: 'pom-1',
      subjectId: 'sub-2',
      durationMinutes: 25,
      completedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      type: 'work',
      taskTitle: 'Implement Dijkstra in C++',
    },
    {
      id: 'pom-2',
      subjectId: 'sub-1',
      durationMinutes: 25,
      completedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      type: 'work',
      taskTitle: 'Cache memory notes',
    },
  ];

  for (const s of sampleSubjects) await saveToStore('subjects', s);
  for (const t of sampleTasks) await saveToStore('tasks', t);
  for (const a of sampleAssignments) await saveToStore('assignments', a);
  for (const e of sampleExams) await saveToStore('exams', e);
  for (const tt of sampleTimetable) await saveToStore('timetable', tt);
  for (const at of sampleAttendance) await saveToStore('attendance', at);
  for (const n of sampleNotes) await saveToStore('notes', n);
  for (const g of sampleGoals) await saveToStore('goals', g);
  for (const sp of sampleStudyPlans) await saveToStore('studyPlans', sp);
  for (const gp of sampleGpa) await saveToStore('gpaRecords', gp);
  for (const p of samplePomodoro) await saveToStore('pomodoroLogs', p);
}
