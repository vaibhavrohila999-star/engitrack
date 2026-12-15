import {
  addDays,
  diffDays,
  startOfWeekISO,
  timestampToDate,
  todayISO,
  weekDates,
  formatDate
} from './dates';
import type {
  AppData,
  AttendanceRecord,
  Exam,
  HabitLog,
  SemesterResult,
  Settings,
  StudySession,
  Subject,
  Task,
  Topic
} from '../types';

export interface SubjectStats {
  totalTopics: number;
  mastered: number;
  learning: number;
  averageConfidence: number;
  completedExperiments: number;
  totalExperiments: number;
  progress: number;
}

export function getSubjectTopics(subject: Subject): Topic[] {
  return subject.units.flatMap((unit) => unit.topics);
}

export function findTopic(subject: Subject | undefined, topicId: string | undefined): Topic | undefined {
  if (!subject || !topicId) return undefined;
  return getSubjectTopics(subject).find((topic) => topic.id === topicId);
}

export function subjectStats(subject: Subject): SubjectStats {
  const topics = getSubjectTopics(subject);
  const mastered = topics.filter((topic) => topic.status === 'Mastered').length;
  const learning = topics.filter((topic) => topic.status === 'Learning' || topic.status === 'Revised').length;
  const confidenceTotal = topics.reduce((sum, topic) => sum + topic.confidence, 0);
  const completedExperiments = subject.experiments.filter(
    (experiment) => experiment.conceptLearned && experiment.drawingDone && experiment.recordSigned
  ).length;
  let progress = 0;
  if (topics.length > 0) {
    progress = (mastered / topics.length) * 100;
  } else if (subject.experiments.length > 0) {
    progress = (completedExperiments / subject.experiments.length) * 100;
  }
  return {
    totalTopics: topics.length,
    mastered,
    learning,
    averageConfidence: topics.length > 0 ? confidenceTotal / topics.length : 0,
    completedExperiments,
    totalExperiments: subject.experiments.length,
    progress
  };
}

export function overallSyllabusProgress(subjects: Subject[]): number {
  let completed = 0;
  let total = 0;
  subjects.forEach((subject) => {
    const stats = subjectStats(subject);
    if (stats.totalTopics > 0) {
      completed += stats.mastered;
      total += stats.totalTopics;
    } else if (stats.totalExperiments > 0) {
      completed += stats.completedExperiments;
      total += stats.totalExperiments;
    }
  });
  return total === 0 ? 0 : (completed / total) * 100;
}

export { todayISO, addDays, diffDays, formatDate };
export function weekStudyMinutes(sessions: StudySession[], today: string = todayISO()): number {
  const first = startOfWeekISO(today);
  const last = addDays(first, 6);
  return sessions
    .filter((session) => {
      const date = timestampToDate(session.date);
      return date >= first && date <= last;
    })
    .reduce((sum, session) => sum + session.durationMinutes, 0);
}

export function studyHoursByWeekday(
  sessions: StudySession[],
  today: string = todayISO()
): { day: string; hours: number; date: string }[] {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dates = weekDates(startOfWeekISO(today));
  return dates.map((date, index) => {
    const minutes = sessions
      .filter((session) => timestampToDate(session.date) === date)
      .reduce((sum, session) => sum + session.durationMinutes, 0);
    return { day: labels[index], hours: Math.round((minutes / 60) * 10) / 10, date };
  });
}

export function studyHoursBySubject(
  sessions: StudySession[],
  subjects: Subject[],
  today: string = todayISO()
): { name: string; hours: number; color: string }[] {
  const first = startOfWeekISO(today);
  const last = addDays(first, 6);
  const totals = new Map<string, number>();
  sessions.forEach((session) => {
    const date = timestampToDate(session.date);
    if (date < first || date > last) return;
    const key = session.subjectId ?? 'general';
    totals.set(key, (totals.get(key) ?? 0) + session.durationMinutes);
  });
  const rows = Array.from(totals.entries()).map(([subjectId, minutes]) => {
    const subject = subjects.find((item) => item.id === subjectId);
    return {
      name: subject?.name ?? 'General',
      hours: Math.round((minutes / 60) * 10) / 10,
      color: subject?.color ?? '#94a3b8'
    };
  });
  return rows.filter((row) => row.hours > 0).sort((a, b) => b.hours - a.hours);
}

export function studyStreak(sessions: StudySession[], today: string = todayISO()): number {
  const studied = new Set(sessions.map((session) => timestampToDate(session.date)));
  let cursor = today;
  if (!studied.has(cursor)) cursor = addDays(cursor, -1);
  let streak = 0;
  while (studied.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export interface AttendanceStats {
  present: number;
  absent: number;
  cancelled: number;
  total: number;
  percentage: number | null;
  needed: number;
  skippable: number;
}

export function attendanceStats(
  records: AttendanceRecord[],
  subjectId: string,
  thresholdPercent: number
): AttendanceStats {
  const subjectRecords = records.filter((record) => record.subjectId === subjectId);
  const present = subjectRecords.filter((record) => record.status === 'present').length;
  const absent = subjectRecords.filter((record) => record.status === 'absent').length;
  const cancelled = subjectRecords.filter((record) => record.status === 'cancelled').length;
  const total = present + absent;
  const percentage = total === 0 ? null : (present / total) * 100;
  const threshold = Math.min(100, Math.max(1, thresholdPercent)) / 100;
  let needed = 0;
  if (total > 0 && percentage !== null && percentage < thresholdPercent) {
    needed = Math.max(0, Math.ceil((threshold * total - present) / (1 - threshold) - 1e-9));
  }
  let skippable = 0;
  if (total > 0 && percentage !== null && percentage >= thresholdPercent) {
    skippable = Math.max(0, Math.floor(present / threshold - total + 1e-9));
  }
  return { present, absent, cancelled, total, percentage, needed, skippable };
}

export function creditsForResult(result: SemesterResult): number {
  return result.subjects.reduce((sum, subject) => sum + (Number.isFinite(subject.credits) ? subject.credits : 0), 0);
}

export function gradeForMarks(marks: number): string {
  if (marks >= 90) return 'O';
  if (marks >= 80) return 'A+';
  if (marks >= 70) return 'A';
  if (marks >= 60) return 'B+';
  if (marks >= 50) return 'B';
  if (marks >= 40) return 'C';
  if (marks >= 30) return 'P';
  return 'F';
}

export function pointsForSubject(
  settings: Settings,
  grade: string,
  marks?: number
): number {
  const effectiveGrade = grade || (typeof marks === 'number' ? gradeForMarks(marks) : '');
  return settings.gradeTable.find((entry) => entry.grade === effectiveGrade)?.points ?? 0;
}

export function sgpaForResult(result: SemesterResult, settings: Settings): number {
  let credits = 0;
  let points = 0;
  result.subjects.forEach((subject) => {
    if (!Number.isFinite(subject.credits) || subject.credits <= 0) return;
    credits += subject.credits;
    points += subject.credits * pointsForSubject(settings, subject.grade, subject.marks);
  });
  return credits === 0 ? 0 : points / credits;
}

export function cgpaForResults(results: SemesterResult[], settings: Settings): number {
  let credits = 0;
  let weighted = 0;
  results.forEach((result) => {
    result.subjects.forEach((subject) => {
      if (!Number.isFinite(subject.credits) || subject.credits <= 0) return;
      credits += subject.credits;
      weighted += subject.credits * pointsForSubject(settings, subject.grade, subject.marks);
    });
  });
  return credits === 0 ? 0 : weighted / credits;
}

export function requiredSgpa(
  completedResults: SemesterResult[],
  currentCredits: number,
  targetCgpa: number,
  settings: Settings
): number | null {
  if (!Number.isFinite(currentCredits) || currentCredits <= 0) return null;
  const completedCredits = completedResults.reduce((sum, result) => sum + creditsForResult(result), 0);
  let completedPoints = 0;
  completedResults.forEach((result) => {
    result.subjects.forEach((subject) => {
      completedPoints +=
        (Number.isFinite(subject.credits) ? subject.credits : 0) *
        pointsForSubject(settings, subject.grade, subject.marks);
    });
  });
  const needed = (targetCgpa * (completedCredits + currentCredits) - completedPoints) / currentCredits;
  return Number.isFinite(needed) ? needed : null;
}

export function habitsDueOn(logs: HabitLog[], habitId: string, date: string): boolean {
  return logs.some((log) => log.habitId === habitId && log.date === date);
}

export function habitStreak(logs: HabitLog[], habitId: string, today: string = todayISO()): number {
  const dates = new Set(logs.filter((log) => log.habitId === habitId).map((log) => log.date));
  let cursor = today;
  if (!dates.has(cursor)) cursor = addDays(cursor, -1);
  let streak = 0;
  while (dates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function tasksDueToday(tasks: Task[], today: string = todayISO()): Task[] {
  return tasks.filter((task) => task.status !== 'done' && task.dueDate === today);
}

export function overdueTasks(tasks: Task[], today: string = todayISO()): Task[] {
  return tasks.filter((task) => task.status !== 'done' && task.dueDate < today);
}

export interface RevisionPlanDay {
  date: string;
  topicIds: string[];
}

export function buildRevisionPlan(subjects: Subject[], exam: Exam, today: string = todayISO()): RevisionPlanDay[] {
  const subject = subjects.find((item) => item.id === exam.subjectId);
  if (!subject) return [];
  const selected = getSubjectTopics(subject).filter(
    (topic) => exam.topicIds.length === 0 || exam.topicIds.includes(topic.id)
  );
  const unfinished = selected.filter((topic) => topic.status !== 'Mastered');
  if (unfinished.length === 0) return [];
  const sorted = [...unfinished].sort((a, b) => {
    if (a.confidence !== b.confidence) return a.confidence - b.confidence;
    return a.name.localeCompare(b.name);
  });
  const distance = diffDays(today, exam.date);
  const dayCount = Math.max(1, distance);
  const days: RevisionPlanDay[] = Array.from({ length: dayCount }, (_, index) => ({
    date: addDays(today, index),
    topicIds: []
  }));
  sorted.forEach((topic, index) => {
    const dayIndex = Math.min(dayCount - 1, Math.floor((index * dayCount) / sorted.length));
    days[dayIndex].topicIds.push(topic.id);
  });
  return days.filter((day) => day.topicIds.length > 0);
}

export function nextExam(exams: Exam[], today: string = todayISO()): Exam | undefined {
  return [...exams]
    .filter((exam) => exam.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}

export function dataCounts(data: AppData): { subjects: number; tasks: number; sessions: number } {
  return {
    subjects: data.subjects.length,
    tasks: data.tasks.length,
    sessions: data.sessions.length
  };
}
