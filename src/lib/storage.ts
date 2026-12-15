import { SCHEMA_VERSION } from '../types';
import type {
  AppData,
  AttendanceRecord,
  Exam,
  Flashcard,
  Habit,
  HabitLog,
  Note,
  SemesterResult,
  Settings,
  StudySession,
  Subject,
  Task,
  TimetableSlot,
  Topic,
  Unit,
  Experiment
} from '../types';
import { createSeedData, defaultSettings } from './defaults';

const STORAGE_KEY = 'engitrack:data:v1';
const CORRUPT_KEY = 'engitrack:data:corrupt';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isTopic(value: unknown): value is Topic {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    ['Not started', 'Learning', 'Revised', 'Mastered'].includes(String(value.status)) &&
    typeof value.confidence === 'number' &&
    typeof value.notes === 'string' &&
    typeof value.checked === 'boolean' &&
    (value.learnedAt === undefined || typeof value.learnedAt === 'string')
  );
}

function isUnit(value: unknown): value is Unit {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.topics) &&
    value.topics.every(isTopic)
  );
}

function isExperiment(value: unknown): value is Experiment {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.number === 'number' &&
    typeof value.title === 'string' &&
    typeof value.hours === 'number' &&
    typeof value.conceptLearned === 'boolean' &&
    typeof value.drawingDone === 'boolean' &&
    typeof value.recordSigned === 'boolean'
  );
}

function isSubject(value: unknown): value is Subject {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.code === 'string' &&
    typeof value.credits === 'number' &&
    typeof value.semester === 'number' &&
    (value.type === 'Theory' || value.type === 'Lab') &&
    typeof value.color === 'string' &&
    Array.isArray(value.units) &&
    value.units.every(isUnit) &&
    Array.isArray(value.experiments) &&
    value.experiments.every(isExperiment)
  );
}

function isTask(value: unknown): value is Task {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    (value.subjectId === undefined || typeof value.subjectId === 'string') &&
    ['Assignment', 'Lab record', 'Quiz', 'Exam', 'Project', 'Other'].includes(String(value.type)) &&
    typeof value.dueDate === 'string' &&
    ['Low', 'Medium', 'High'].includes(String(value.priority)) &&
    ['todo', 'in-progress', 'done'].includes(String(value.status)) &&
    Array.isArray(value.subtasks) &&
    value.subtasks.every(
      (subtask) =>
        isRecord(subtask) &&
        typeof subtask.id === 'string' &&
        typeof subtask.title === 'string' &&
        typeof subtask.done === 'boolean'
    ) &&
    ['none', 'daily', 'weekly'].includes(String(value.recurrence)) &&
    typeof value.createdAt === 'string' &&
    (value.revisionExamId === undefined || typeof value.revisionExamId === 'string') &&
    (value.spacedTopicId === undefined || typeof value.spacedTopicId === 'string') &&
    (value.spacedInterval === undefined || typeof value.spacedInterval === 'number')
  );
}

function isSession(value: unknown): value is StudySession {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.date === 'string' &&
    typeof value.durationMinutes === 'number' &&
    (value.subjectId === undefined || typeof value.subjectId === 'string') &&
    (value.topicId === undefined || typeof value.topicId === 'string') &&
    (value.mode === 'pomodoro' || value.mode === 'stopwatch')
  );
}

function isSlot(value: unknown): value is TimetableSlot {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    [1, 2, 3, 4, 5, 6].includes(Number(value.day)) &&
    typeof value.startTime === 'string' &&
    typeof value.endTime === 'string' &&
    typeof value.subjectId === 'string' &&
    typeof value.room === 'string'
  );
}

function isAttendance(value: unknown): value is AttendanceRecord {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.subjectId === 'string' &&
    typeof value.date === 'string' &&
    ['present', 'absent', 'cancelled'].includes(String(value.status))
  );
}

function isExam(value: unknown): value is Exam {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.subjectId === 'string' &&
    typeof value.date === 'string' &&
    isStringArray(value.topicIds)
  );
}

function isResult(value: unknown): value is SemesterResult {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.semester === 'number' &&
    Array.isArray(value.subjects) &&
    value.subjects.every(
      (subject) =>
        isRecord(subject) &&
        typeof subject.id === 'string' &&
        typeof subject.name === 'string' &&
        typeof subject.credits === 'number' &&
        typeof subject.grade === 'string' &&
        (subject.marks === undefined || typeof subject.marks === 'number')
    )
  );
}

function isNote(value: unknown): value is Note {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    (value.subjectId === undefined || typeof value.subjectId === 'string') &&
    (value.topicId === undefined || typeof value.topicId === 'string') &&
    typeof value.title === 'string' &&
    typeof value.content === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

function isFlashcard(value: unknown): value is Flashcard {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.subjectId === 'string' &&
    typeof value.title === 'string' &&
    typeof value.content === 'string'
  );
}

function isHabit(value: unknown): value is Habit {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.createdAt === 'string'
  );
}

function isHabitLog(value: unknown): value is HabitLog {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.habitId === 'string' &&
    typeof value.date === 'string'
  );
}

function isSettings(value: unknown): value is Settings {
  return (
    isRecord(value) &&
    ['system', 'light', 'dark'].includes(String(value.theme)) &&
    (value.universityPreset === 'AKTU' || value.universityPreset === 'Custom') &&
    typeof value.attendanceThreshold === 'number' &&
    Array.isArray(value.gradeTable) &&
    value.gradeTable.every(
      (entry) =>
        isRecord(entry) && typeof entry.grade === 'string' && typeof entry.points === 'number'
    ) &&
    typeof value.pomodoroWork === 'number' &&
    typeof value.pomodoroBreak === 'number' &&
    typeof value.soundEnabled === 'boolean' &&
    typeof value.notificationsEnabled === 'boolean' &&
    typeof value.weeklyGoalHours === 'number' &&
    typeof value.semester === 'number'
  );
}

export function isAppData(value: unknown): value is AppData {
  return (
    isRecord(value) &&
    value.schemaVersion === SCHEMA_VERSION &&
    isSettings(value.settings) &&
    Array.isArray(value.subjects) &&
    value.subjects.every(isSubject) &&
    Array.isArray(value.tasks) &&
    value.tasks.every(isTask) &&
    Array.isArray(value.sessions) &&
    value.sessions.every(isSession) &&
    Array.isArray(value.timetable) &&
    value.timetable.every(isSlot) &&
    Array.isArray(value.attendance) &&
    value.attendance.every(isAttendance) &&
    Array.isArray(value.exams) &&
    value.exams.every(isExam) &&
    Array.isArray(value.results) &&
    value.results.every(isResult) &&
    Array.isArray(value.notes) &&
    value.notes.every(isNote) &&
    Array.isArray(value.flashcards) &&
    value.flashcards.every(isFlashcard) &&
    Array.isArray(value.habits) &&
    value.habits.every(isHabit) &&
    Array.isArray(value.habitLogs) &&
    value.habitLogs.every(isHabitLog) &&
    isStringArray(value.demoIds) &&
    typeof value.demoLoaded === 'boolean'
  );
}

/**
 * Migration entry point. The current schema is version 1.
 * Add version blocks here when the stored shape changes; never drop user data silently.
 */
export function migrateAppData(data: AppData): AppData {
  const migrated = { ...data, schemaVersion: SCHEMA_VERSION };
  if (migrated.schemaVersion < SCHEMA_VERSION) {
    return { ...migrated, schemaVersion: SCHEMA_VERSION };
  }
  return migrated;
}

export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.warn('EngiTrack could not save to localStorage.', error);
    return false;
  }
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveData(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isAppData(parsed)) {
      throw new Error('Stored EngiTrack data has an unexpected shape.');
    }
    return migrateAppData(parsed);
  } catch (error) {
    console.warn('EngiTrack recovered from unreadable local data.', error);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) localStorage.setItem(CORRUPT_KEY, raw);
    } catch {
      // A backup is best-effort; the app still starts with safe demo data.
    }
    const seed = createSeedData();
    saveData(seed);
    return seed;
  }
}

export function parseImportedJSON(text: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('This file is not valid JSON.');
  }
  if (!isRecord(parsed)) throw new Error('The import must be a JSON object.');
  if (typeof parsed.schemaVersion !== 'number') throw new Error('The file has no schema version.');
  if (parsed.schemaVersion > SCHEMA_VERSION) {
    throw new Error('This backup comes from a newer version of EngiTrack.');
  }
  if (!isAppData(parsed)) {
    throw new Error('The file is missing required EngiTrack fields or contains invalid values.');
  }
  return migrateAppData(parsed);
}

export function getDefaultData(): AppData {
  return {
    schemaVersion: SCHEMA_VERSION,
    settings: defaultSettings(),
    subjects: [],
    tasks: [],
    sessions: [],
    timetable: [],
    attendance: [],
    exams: [],
    results: [],
    notes: [],
    flashcards: [],
    habits: [],
    habitLogs: [],
    demoIds: [],
    demoLoaded: false
  };
}

function csvCell(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function tasksToCSV(tasks: Task[], subjects: Subject[]): string {
  const lines = [['Title', 'Subject', 'Type', 'Due date', 'Priority', 'Status', 'Subtasks']];
  tasks.forEach((task) => {
    const subject = subjects.find((item) => item.id === task.subjectId);
    lines.push([
      task.title,
      subject?.name ?? '',
      task.type,
      task.dueDate,
      task.priority,
      task.status,
      task.subtasks.map((subtask) => `${subtask.done ? '[x]' : '[ ]'} ${subtask.title}`).join('; ')
    ]);
  });
  return lines.map((line) => line.map(csvCell).join(',')).join('\r\n');
}
