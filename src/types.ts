export const SCHEMA_VERSION = 1;

export type Theme = 'system' | 'light' | 'dark';
export type UniversityPreset = 'AKTU' | 'Custom';
export type SubjectType = 'Theory' | 'Lab';
export type TopicStatus = 'Not started' | 'Learning' | 'Revised' | 'Mastered';
export type TaskType = 'Assignment' | 'Lab record' | 'Quiz' | 'Exam' | 'Project' | 'Other';
export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type Recurrence = 'none' | 'daily' | 'weekly';
export type AttendanceStatus = 'present' | 'absent' | 'cancelled';
export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6;

export interface Topic {
  id: string;
  name: string;
  status: TopicStatus;
  confidence: number;
  notes: string;
  checked: boolean;
  learnedAt?: string;
}

export interface Unit {
  id: string;
  name: string;
  topics: Topic[];
}

export interface Experiment {
  id: string;
  number: number;
  title: string;
  hours: number;
  conceptLearned: boolean;
  drawingDone: boolean;
  recordSigned: boolean;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
  semester: number;
  type: SubjectType;
  color: string;
  units: Unit[];
  experiments: Experiment[];
  totalHours?: number;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  subjectId?: string;
  type: TaskType;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  subtasks: Subtask[];
  recurrence: Recurrence;
  createdAt: string;
  completedAt?: string;
  revisionExamId?: string;
  spacedTopicId?: string;
  spacedInterval?: number;
}

export interface StudySession {
  id: string;
  date: string;
  durationMinutes: number;
  subjectId?: string;
  topicId?: string;
  mode: 'pomodoro' | 'stopwatch';
}

export interface TimetableSlot {
  id: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  subjectId: string;
  room: string;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: string;
  status: AttendanceStatus;
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string;
  date: string;
  topicIds: string[];
}

export interface ResultSubject {
  id: string;
  name: string;
  credits: number;
  grade: string;
  marks?: number;
}

export interface SemesterResult {
  id: string;
  semester: number;
  subjects: ResultSubject[];
}

export interface Note {
  id: string;
  subjectId?: string;
  topicId?: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface Flashcard {
  id: string;
  subjectId: string;
  title: string;
  content: string;
}

export interface Habit {
  id: string;
  name: string;
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
}

export interface GradePoint {
  grade: string;
  points: number;
}

export interface Settings {
  theme: Theme;
  universityPreset: UniversityPreset;
  attendanceThreshold: number;
  gradeTable: GradePoint[];
  pomodoroWork: number;
  pomodoroBreak: number;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  weeklyGoalHours: number;
  semester: number;
}

export interface AppData {
  schemaVersion: number;
  settings: Settings;
  subjects: Subject[];
  tasks: Task[];
  sessions: StudySession[];
  timetable: TimetableSlot[];
  attendance: AttendanceRecord[];
  exams: Exam[];
  results: SemesterResult[];
  notes: Note[];
  flashcards: Flashcard[];
  habits: Habit[];
  habitLogs: HabitLog[];
  demoIds: string[];
  demoLoaded: boolean;
}
