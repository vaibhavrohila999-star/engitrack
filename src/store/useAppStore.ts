import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type {
  AppData,
  Experiment,
  Flashcard,
  Habit,
  Note,
  SemesterResult,
  Settings,
  StudySession,
  Subject,
  Task,
  TimetableSlot,
  Topic,
  TopicStatus,
  Unit,
  ResultSubject
} from '../types';
import { loadData, saveData } from '../lib/storage';
import { AKTU_GRADES, defaultSettings, emptyData } from '../lib/defaults';
import { addDays, todayISO } from '../lib/dates';

export type SubjectDraft = Omit<Subject, 'id' | 'units' | 'experiments'> & {
  units?: Unit[];
  experiments?: Experiment[];
};
export type TaskDraft = Omit<Task, 'id' | 'createdAt' | 'completedAt'>;
export type SessionDraft = Omit<StudySession, 'id'>;
export type SlotDraft = Omit<TimetableSlot, 'id'>;
export type NoteDraft = Omit<Note, 'id' | 'updatedAt'>;
export type FlashcardDraft = Omit<Flashcard, 'id'>;
export type ExamDraft = Omit<import('../types').Exam, 'id'>;
export type ResultDraft = Omit<SemesterResult, 'id'>;

interface AppActions {
  setSettings: (patch: Partial<Settings>) => void;
  replaceData: (data: AppData) => void;
  resetAllData: () => void;
  clearDemoData: () => void;
  addSubject: (draft: SubjectDraft) => string;
  updateSubject: (id: string, patch: Partial<Omit<Subject, 'id'>>) => void;
  deleteSubject: (id: string) => void;
  addUnit: (subjectId: string, name: string) => void;
  deleteUnit: (subjectId: string, unitId: string) => void;
  addTopic: (subjectId: string, unitId: string, topic: Omit<Topic, 'id'>) => void;
  updateTopic: (
    subjectId: string,
    unitId: string,
    topicId: string,
    patch: Partial<Omit<Topic, 'id'>>
  ) => void;
  setTopicStatus: (subjectId: string, unitId: string, topicId: string, status: TopicStatus) => void;
  deleteTopic: (subjectId: string, unitId: string, topicId: string) => void;
  bulkAddTopics: (subjectId: string, unitId: string, names: string[]) => void;
  addExperiment: (subjectId: string, draft: Omit<Experiment, 'id'>) => void;
  updateExperiment: (subjectId: string, experimentId: string, patch: Partial<Omit<Experiment, 'id'>>) => void;
  deleteExperiment: (subjectId: string, experimentId: string) => void;
  addTask: (draft: TaskDraft) => string;
  updateTask: (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  toggleTaskDone: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSession: (draft: SessionDraft) => void;
  deleteSession: (id: string) => void;
  addSlot: (draft: SlotDraft) => void;
  updateSlot: (id: string, patch: Partial<Omit<TimetableSlot, 'id'>>) => void;
  deleteSlot: (id: string) => void;
  markAttendance: (subjectId: string, date: string, status: 'present' | 'absent' | 'cancelled') => void;
  deleteAttendance: (id: string) => void;
  addExam: (draft: ExamDraft) => string;
  updateExam: (id: string, patch: Partial<ExamDraft>) => void;
  deleteExam: (id: string) => void;
  createRevisionTasks: (examId: string, assignments: { topicId: string; date: string }[]) => number;
  saveSemesterResult: (draft: ResultDraft) => void;
  deleteSemesterResult: (id: string) => void;
  addResultSubject: (resultId: string, subject: Omit<ResultSubject, 'id'>) => void;
  updateResultSubject: (resultId: string, subjectId: string, patch: Partial<Omit<ResultSubject, 'id'>>) => void;
  deleteResultSubject: (resultId: string, subjectId: string) => void;
  addNote: (draft: NoteDraft) => string;
  updateNote: (id: string, patch: Partial<Omit<Note, 'id'>>) => void;
  deleteNote: (id: string) => void;
  addFlashcard: (draft: FlashcardDraft) => void;
  updateFlashcard: (id: string, patch: Partial<Omit<Flashcard, 'id'>>) => void;
  deleteFlashcard: (id: string) => void;
  addHabit: (name: string) => void;
  deleteHabit: (id: string) => void;
  toggleHabit: (habitId: string, date?: string) => void;
}

interface AppStore {
  data: AppData;
  actions: AppActions;
}

const initialActions: AppActions = {
  setSettings: () => undefined,
  replaceData: () => undefined,
  resetAllData: () => undefined,
  clearDemoData: () => undefined,
  addSubject: () => '',
  updateSubject: () => undefined,
  deleteSubject: () => undefined,
  addUnit: () => undefined,
  deleteUnit: () => undefined,
  addTopic: () => undefined,
  updateTopic: () => undefined,
  setTopicStatus: () => undefined,
  deleteTopic: () => undefined,
  bulkAddTopics: () => undefined,
  addExperiment: () => undefined,
  updateExperiment: () => undefined,
  deleteExperiment: () => undefined,
  addTask: () => '',
  updateTask: () => undefined,
  deleteTask: () => undefined,
  toggleTaskDone: () => undefined,
  toggleSubtask: () => undefined,
  addSession: () => undefined,
  deleteSession: () => undefined,
  addSlot: () => undefined,
  updateSlot: () => undefined,
  deleteSlot: () => undefined,
  markAttendance: () => undefined,
  deleteAttendance: () => undefined,
  addExam: () => '',
  updateExam: () => undefined,
  deleteExam: () => undefined,
  createRevisionTasks: () => 0,
  saveSemesterResult: () => undefined,
  deleteSemesterResult: () => undefined,
  addResultSubject: () => undefined,
  updateResultSubject: () => undefined,
  deleteResultSubject: () => undefined,
  addNote: () => '',
  updateNote: () => undefined,
  deleteNote: () => undefined,
  addFlashcard: () => undefined,
  updateFlashcard: () => undefined,
  deleteFlashcard: () => undefined,
  addHabit: () => undefined,
  deleteHabit: () => undefined,
  toggleHabit: () => undefined
};

function updateSubjectIn(
  subjects: Subject[],
  subjectId: string,
  updater: (subject: Subject) => Subject
): Subject[] {
  return subjects.map((subject) => (subject.id === subjectId ? updater(subject) : subject));
}

function updateUnitIn(subject: Subject, unitId: string, updater: (unit: Unit) => Unit): Subject {
  return {
    ...subject,
    units: subject.units.map((unit) => (unit.id === unitId ? updater(unit) : unit))
  };
}

function makeSpacedTasks(subject: Subject, topic: Topic, existing: Task[]): Task[] {
  const intervalDays = [1, 3, 7, 14];
  const existingIntervals = new Set(
    existing
      .filter((task) => task.spacedTopicId === topic.id)
      .map((task) => task.spacedInterval)
      .filter((interval): interval is number => typeof interval === 'number')
  );
  const now = new Date().toISOString();
  return intervalDays
    .filter((interval) => !existingIntervals.has(interval))
    .map((interval) => ({
      id: nanoid(),
      title: `Spaced revision ${interval}d: ${topic.name}`,
      subjectId: subject.id,
      type: 'Other' as const,
      dueDate: addDays(todayISO(), interval),
      priority: topic.confidence <= 2 ? ('High' as const) : ('Medium' as const),
      status: 'todo' as const,
      subtasks: [],
      recurrence: 'none' as const,
      createdAt: now,
      spacedTopicId: topic.id,
      spacedInterval: interval
    }));
}

export const useAppStore = create<AppStore>((set, get) => {
  const commit = (updater: (data: AppData) => AppData): void => {
    const next = updater(get().data);
    saveData(next);
    set({ data: next });
  };

  const scheduleSpacedTasks = (subjectId: string, topicId: string): void => {
    const data = get().data;
    const subject = data.subjects.find((item) => item.id === subjectId);
    if (!subject) return;
    const topic = subject.units.flatMap((unit) => unit.topics).find((item) => item.id === topicId);
    if (!topic) return;
    const newTasks = makeSpacedTasks(subject, topic, data.tasks);
    if (newTasks.length > 0) {
      commit((current) => ({ ...current, tasks: [...current.tasks, ...newTasks] }));
    }
  };

  const actions: AppActions = {
    setSettings: (patch) => {
      commit((data) => {
        let updated: Settings = { ...data.settings, ...patch };
        if (patch.universityPreset === 'AKTU' && data.settings.universityPreset !== 'AKTU') {
          updated = {
            ...updated,
            universityPreset: 'AKTU',
            attendanceThreshold: 75,
            gradeTable: AKTU_GRADES.map((entry) => ({ ...entry }))
          };
        }
        if (
          data.settings.universityPreset !== 'Custom' &&
          (patch.gradeTable !== undefined || patch.attendanceThreshold !== undefined)
        ) {
          updated = { ...updated, universityPreset: 'Custom' };
        }
        return { ...data, settings: updated };
      });
    },
    replaceData: (next) => {
      saveData(next);
      set({ data: next });
    },
    resetAllData: () => {
      const next = emptyData(false);
      next.settings = defaultSettings();
      saveData(next);
      set({ data: next });
    },
    clearDemoData: () => {
      commit((data) => {
        const demo = new Set(data.demoIds);
        const keep = <T extends { id: string }>(items: T[]): T[] => items.filter((item) => !demo.has(item.id));
        return {
          ...data,
          subjects: keep(data.subjects),
          tasks: keep(data.tasks),
          sessions: keep(data.sessions),
          timetable: keep(data.timetable),
          attendance: keep(data.attendance),
          exams: keep(data.exams),
          results: keep(data.results),
          notes: keep(data.notes),
          flashcards: keep(data.flashcards),
          habits: keep(data.habits),
          habitLogs: keep(data.habitLogs),
          demoIds: [],
          demoLoaded: false
        };
      });
    },
    addSubject: (draft) => {
      const id = nanoid();
      const subject: Subject = {
        ...draft,
        id,
        units: draft.units ?? [],
        experiments: draft.experiments ?? []
      };
      commit((data) => ({ ...data, subjects: [...data.subjects, subject] }));
      return id;
    },
    updateSubject: (id, patch) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, id, (subject) => ({ ...subject, ...patch }))
      }));
    },
    deleteSubject: (id) => {
      commit((data) => ({
        ...data,
        subjects: data.subjects.filter((subject) => subject.id !== id),
        tasks: data.tasks.filter((task) => task.subjectId !== id),
        sessions: data.sessions.filter((session) => session.subjectId !== id),
        timetable: data.timetable.filter((slot) => slot.subjectId !== id),
        attendance: data.attendance.filter((record) => record.subjectId !== id),
        exams: data.exams.filter((exam) => exam.subjectId !== id),
        notes: data.notes.filter((note) => note.subjectId !== id),
        flashcards: data.flashcards.filter((card) => card.subjectId !== id)
      }));
    },
    addUnit: (subjectId, name) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) => ({
          ...subject,
          units: [...subject.units, { id: nanoid(), name, topics: [] }]
        }))
      }));
    },
    deleteUnit: (subjectId, unitId) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) => ({
          ...subject,
          units: subject.units.filter((unit) => unit.id !== unitId)
        }))
      }));
    },
    addTopic: (subjectId, unitId, topic) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) =>
          updateUnitIn(subject, unitId, (unit) => ({
            ...unit,
            topics: [...unit.topics, { ...topic, id: nanoid() }]
          }))
        )
      }));
    },
    updateTopic: (subjectId, unitId, topicId, patch) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) =>
          updateUnitIn(subject, unitId, (unit) => ({
            ...unit,
            topics: unit.topics.map((topic) => (topic.id === topicId ? { ...topic, ...patch } : topic))
          }))
        )
      }));
      if (patch.status === 'Learning') scheduleSpacedTasks(subjectId, topicId);
    },
    setTopicStatus: (subjectId, unitId, topicId, status) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) =>
          updateUnitIn(subject, unitId, (unit) => ({
            ...unit,
            topics: unit.topics.map((topic) => {
              if (topic.id !== topicId) return topic;
              return {
                ...topic,
                status,
                checked: status === 'Mastered' ? true : topic.checked,
                learnedAt:
                  status === 'Learning' && !topic.learnedAt ? new Date().toISOString() : topic.learnedAt
              };
            })
          }))
        )
      }));
      if (status === 'Learning') scheduleSpacedTasks(subjectId, topicId);
    },
    deleteTopic: (subjectId, unitId, topicId) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) =>
          updateUnitIn(subject, unitId, (unit) => ({
            ...unit,
            topics: unit.topics.filter((topic) => topic.id !== topicId)
          }))
        ),
        tasks: data.tasks.filter((task) => task.spacedTopicId !== topicId)
      }));
    },
    bulkAddTopics: (subjectId, unitId, names) => {
      const cleanNames = names.map((name) => name.trim()).filter(Boolean);
      if (cleanNames.length === 0) return;
      const topics: Topic[] = cleanNames.map((name) => ({
        id: nanoid(),
        name,
        status: 'Not started',
        confidence: 3,
        notes: '',
        checked: false
      }));
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) =>
          updateUnitIn(subject, unitId, (unit) => ({ ...unit, topics: [...unit.topics, ...topics] }))
        )
      }));
    },
    addExperiment: (subjectId, draft) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) => ({
          ...subject,
          experiments: [...subject.experiments, { ...draft, id: nanoid() }]
        }))
      }));
    },
    updateExperiment: (subjectId, experimentId, patch) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) => ({
          ...subject,
          experiments: subject.experiments.map((experiment) =>
            experiment.id === experimentId ? { ...experiment, ...patch } : experiment
          )
        }))
      }));
    },
    deleteExperiment: (subjectId, experimentId) => {
      commit((data) => ({
        ...data,
        subjects: updateSubjectIn(data.subjects, subjectId, (subject) => ({
          ...subject,
          experiments: subject.experiments.filter((experiment) => experiment.id !== experimentId)
        }))
      }));
    },
    addTask: (draft) => {
      const id = nanoid();
      const task: Task = { ...draft, id, createdAt: new Date().toISOString() };
      commit((data) => ({ ...data, tasks: [...data.tasks, task] }));
      return id;
    },
    updateTask: (id, patch) => {
      commit((data) => ({
        ...data,
        tasks: data.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task))
      }));
    },
    deleteTask: (id) => {
      commit((data) => ({ ...data, tasks: data.tasks.filter((task) => task.id !== id) }));
    },
    toggleTaskDone: (id) => {
      const data = get().data;
      const task = data.tasks.find((item) => item.id === id);
      if (!task) return;
      const willComplete = task.status !== 'done';
      const updatedTasks = data.tasks.map((item) =>
        item.id === id
          ? {
              ...item,
              status: willComplete ? ('done' as const) : ('todo' as const),
              completedAt: willComplete ? new Date().toISOString() : undefined
            }
          : item
      );
      let nextRecurring: Task | null = null;
      if (willComplete && task.recurrence !== 'none') {
        nextRecurring = {
          ...task,
          id: nanoid(),
          dueDate: addDays(task.dueDate, task.recurrence === 'daily' ? 1 : 7),
          status: 'todo',
          completedAt: undefined,
          createdAt: new Date().toISOString(),
          subtasks: task.subtasks.map((subtask) => ({ ...subtask, done: false })),
          revisionExamId: undefined,
          spacedTopicId: undefined,
          spacedInterval: undefined
        };
      }
      commit((current) => ({
        ...current,
        tasks: nextRecurring ? [...updatedTasks, nextRecurring] : updatedTasks
      }));
    },
    toggleSubtask: (taskId, subtaskId) => {
      commit((data) => ({
        ...data,
        tasks: data.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                subtasks: task.subtasks.map((subtask) =>
                  subtask.id === subtaskId ? { ...subtask, done: !subtask.done } : subtask
                )
              }
            : task
        )
      }));
    },
    addSession: (draft) => {
      commit((data) => ({
        ...data,
        sessions: [...data.sessions, { ...draft, id: nanoid() }]
      }));
    },
    deleteSession: (id) => {
      commit((data) => ({ ...data, sessions: data.sessions.filter((session) => session.id !== id) }));
    },
    addSlot: (draft) => {
      commit((data) => ({ ...data, timetable: [...data.timetable, { ...draft, id: nanoid() }] }));
    },
    updateSlot: (id, patch) => {
      commit((data) => ({
        ...data,
        timetable: data.timetable.map((slot) => (slot.id === id ? { ...slot, ...patch } : slot))
      }));
    },
    deleteSlot: (id) => {
      commit((data) => ({ ...data, timetable: data.timetable.filter((slot) => slot.id !== id) }));
    },
    markAttendance: (subjectId, date, status) => {
      const existing = get().data.attendance.find(
        (record) => record.subjectId === subjectId && record.date === date
      );
      if (existing) {
        commit((data) => ({
          ...data,
          attendance: data.attendance.map((record) =>
            record.id === existing.id ? { ...record, status } : record
          )
        }));
      } else {
        commit((data) => ({
          ...data,
          attendance: [...data.attendance, { id: nanoid(), subjectId, date, status }]
        }));
      }
    },
    deleteAttendance: (id) => {
      commit((data) => ({
        ...data,
        attendance: data.attendance.filter((record) => record.id !== id)
      }));
    },
    addExam: (draft) => {
      const id = nanoid();
      commit((data) => ({ ...data, exams: [...data.exams, { ...draft, id }] }));
      return id;
    },
    updateExam: (id, patch) => {
      commit((data) => ({
        ...data,
        exams: data.exams.map((exam) => (exam.id === id ? { ...exam, ...patch } : exam))
      }));
    },
    deleteExam: (id) => {
      commit((data) => ({
        ...data,
        exams: data.exams.filter((exam) => exam.id !== id),
        tasks: data.tasks.filter((task) => task.revisionExamId !== id)
      }));
    },
    createRevisionTasks: (examId, assignments) => {
      const data = get().data;
      const exam = data.exams.find((item) => item.id === examId);
      if (!exam) return 0;
      const subject = data.subjects.find((item) => item.id === exam.subjectId);
      if (!subject) return 0;
      const topics = subject.units.flatMap((unit) => unit.topics);
      const now = new Date().toISOString();
      const newTasks: Task[] = assignments.flatMap((assignment) => {
        const topic = topics.find((item) => item.id === assignment.topicId);
        if (!topic) return [];
        return [
          {
            id: nanoid(),
            title: `Revise: ${topic.name}`,
            subjectId: subject.id,
            type: 'Other',
            dueDate: assignment.date,
            priority: topic.confidence <= 2 ? 'High' : 'Medium',
            status: 'todo',
            subtasks: [],
            recurrence: 'none',
            createdAt: now,
            revisionExamId: exam.id
          }
        ];
      });
      commit((current) => ({
        ...current,
        tasks: [
          ...current.tasks.filter((task) => !(task.revisionExamId === examId && task.status !== 'done')),
          ...newTasks
        ]
      }));
      return newTasks.length;
    },
    saveSemesterResult: (draft) => {
      const existing = get().data.results.find((result) => result.semester === draft.semester);
      if (existing) {
        commit((data) => ({
          ...data,
          results: data.results.map((result) =>
            result.id === existing.id
              ? { ...result, subjects: draft.subjects, semester: draft.semester }
              : result
          )
        }));
      } else {
        commit((data) => ({
          ...data,
          results: [...data.results, { ...draft, id: nanoid() }].sort((a, b) => a.semester - b.semester)
        }));
      }
    },
    deleteSemesterResult: (id) => {
      commit((data) => ({ ...data, results: data.results.filter((result) => result.id !== id) }));
    },
    addResultSubject: (resultId, subject) => {
      commit((data) => ({
        ...data,
        results: data.results.map((result) =>
          result.id === resultId
            ? { ...result, subjects: [...result.subjects, { ...subject, id: nanoid() }] }
            : result
        )
      }));
    },
    updateResultSubject: (resultId, subjectId, patch) => {
      commit((data) => ({
        ...data,
        results: data.results.map((result) =>
          result.id === resultId
            ? {
                ...result,
                subjects: result.subjects.map((subject) =>
                  subject.id === subjectId ? { ...subject, ...patch } : subject
                )
              }
            : result
        )
      }));
    },
    deleteResultSubject: (resultId, subjectId) => {
      commit((data) => ({
        ...data,
        results: data.results.map((result) =>
          result.id === resultId
            ? { ...result, subjects: result.subjects.filter((subject) => subject.id !== subjectId) }
            : result
        )
      }));
    },
    addNote: (draft) => {
      const id = nanoid();
      commit((data) => ({
        ...data,
        notes: [...data.notes, { ...draft, id, updatedAt: new Date().toISOString() }]
      }));
      return id;
    },
    updateNote: (id, patch) => {
      commit((data) => ({
        ...data,
        notes: data.notes.map((note) =>
          note.id === id ? { ...note, ...patch, updatedAt: new Date().toISOString() } : note
        )
      }));
    },
    deleteNote: (id) => {
      commit((data) => ({ ...data, notes: data.notes.filter((note) => note.id !== id) }));
    },
    addFlashcard: (draft) => {
      commit((data) => ({ ...data, flashcards: [...data.flashcards, { ...draft, id: nanoid() }] }));
    },
    updateFlashcard: (id, patch) => {
      commit((data) => ({
        ...data,
        flashcards: data.flashcards.map((card) => (card.id === id ? { ...card, ...patch } : card))
      }));
    },
    deleteFlashcard: (id) => {
      commit((data) => ({ ...data, flashcards: data.flashcards.filter((card) => card.id !== id) }));
    },
    addHabit: (name) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const habit: Habit = { id: nanoid(), name: trimmed, createdAt: new Date().toISOString() };
      commit((data) => ({ ...data, habits: [...data.habits, habit] }));
    },
    deleteHabit: (id) => {
      commit((data) => ({
        ...data,
        habits: data.habits.filter((habit) => habit.id !== id),
        habitLogs: data.habitLogs.filter((log) => log.habitId !== id)
      }));
    },
    toggleHabit: (habitId, date = todayISO()) => {
      const existing = get().data.habitLogs.find((log) => log.habitId === habitId && log.date === date);
      if (existing) {
        commit((data) => ({ ...data, habitLogs: data.habitLogs.filter((log) => log.id !== existing.id) }));
      } else {
        commit((data) => ({
          ...data,
          habitLogs: [...data.habitLogs, { id: nanoid(), habitId, date }]
        }));
      }
    }
  };

  return { data: loadData(), actions };
});

export function useAppActions(): AppActions {
  return useAppStore((state) => state.actions);
}

export { initialActions };
