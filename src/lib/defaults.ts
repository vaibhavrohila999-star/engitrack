import { nanoid } from 'nanoid';
import { SCHEMA_VERSION } from '../types';
import type { AppData, GradePoint, Settings } from '../types';
import { addDays, todayISO } from './dates';

export const DEFAULT_GRADES: GradePoint[] = [
  { grade: 'O', points: 10 },
  { grade: 'A+', points: 9 },
  { grade: 'A', points: 8 },
  { grade: 'B+', points: 7 },
  { grade: 'B', points: 6 },
  { grade: 'C', points: 5 },
  { grade: 'P', points: 4 },
  { grade: 'F', points: 0 }
];

export const AKTU_GRADES: GradePoint[] = DEFAULT_GRADES.map((entry) => ({ ...entry }));

export function defaultSettings(): Settings {
  return {
    theme: 'system',
    universityPreset: 'AKTU',
    attendanceThreshold: 75,
    gradeTable: AKTU_GRADES.map((entry) => ({ ...entry })),
    pomodoroWork: 25,
    pomodoroBreak: 5,
    soundEnabled: true,
    notificationsEnabled: false,
    weeklyGoalHours: 15,
    semester: 1
  };
}

export function emptyData(withDemo = false): AppData {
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
    demoLoaded: withDemo
  };
}

export const SUBJECT_COLORS = [
  '#4f46e5',
  '#0891b2',
  '#059669',
  '#d97706',
  '#dc2626',
  '#db2777',
  '#7c3aed',
  '#475569'
];

function sessionTimestamp(date: string): string {
  return new Date(`${date}T10:00:00+05:30`).toISOString();
}

export function createSeedData(): AppData {
  const demoIds: string[] = [];
  const track = <T extends { id: string }>(item: T): T => {
    demoIds.push(item.id);
    return item;
  };
  const today = todayISO();

  const experimentTitles = [
    'Drawing standards and CAD environment',
    'Geometric constructions and engineering curves',
    'Orthographic projection of points and lines',
    'Orthographic projection of planes and solids',
    'Sections of solids',
    'Development of surfaces',
    'Isometric projection',
    'Geometric transformations and hardware component drawing',
    'Computer lab / server room layout',
    'Solid modelling and STL export',
    'Script-driven parametric drawing',
    'Mini project'
  ];

  const caed = track({
    id: nanoid(),
    name: 'Computer Aided Engineering Drawing Lab',
    code: 'ESC102',
    credits: 2,
    semester: 1,
    type: 'Lab' as const,
    color: '#0891b2',
    totalHours: 45,
    units: [],
    experiments: experimentTitles.map((title, index) =>
      track({
        id: nanoid(),
        number: index + 1,
        title,
        hours: index === 11 ? 5 : index === 6 ? 4 : 3,
        conceptLearned: false,
        drawingDone: false,
        recordSigned: false
      })
    )
  });

  const mathTopicNames = [
    'Vector spaces over R',
    'Subspaces',
    'Spanning set',
    'Linear independence',
    'Basis and dimension',
    'Linear transformations',
    'Range and null space',
    'Rank-Nullity theorem',
    'Matrix of a linear transformation',
    'Applications (DSP, wireless communication, antenna array processing, image)'
  ];

  const mathTopics = mathTopicNames.map((name, index) =>
    track({
      id: nanoid(),
      name,
      status: (index === 0 ? 'Mastered' : index === 1 || index === 2 ? 'Revised' : index === 3 ? 'Learning' : 'Not started') as
        | 'Mastered'
        | 'Revised'
        | 'Learning'
        | 'Not started',
      confidence: index === 0 ? 5 : index < 4 ? 3 : 2,
      notes: '',
      checked: index < 3
    })
  );

  const math = track({
    id: nanoid(),
    name: 'Mathematics (Linear Algebra)',
    code: 'BSC101',
    credits: 4,
    semester: 1,
    type: 'Theory' as const,
    color: '#4f46e5',
    units: [
      track({
        id: nanoid(),
        name: 'Vector Spaces',
        topics: mathTopics
      })
    ],
    experiments: []
  });

  const task1 = track({
    id: nanoid(),
    title: 'Submit CAED sheet 3',
    subjectId: caed.id,
    type: 'Assignment' as const,
    dueDate: today,
    priority: 'High' as const,
    status: 'todo' as const,
    recurrence: 'none' as const,
    createdAt: new Date().toISOString(),
    subtasks: [
      track({ id: nanoid(), title: 'Finish orthographic views', done: true }),
      track({ id: nanoid(), title: 'Check line weights', done: false })
    ]
  });
  const task2 = track({
    id: nanoid(),
    title: 'Revise spanning set examples',
    subjectId: math.id,
    type: 'Other' as const,
    dueDate: addDays(today, 1),
    priority: 'Medium' as const,
    status: 'todo' as const,
    recurrence: 'none' as const,
    createdAt: new Date().toISOString(),
    subtasks: []
  });
  const task3 = track({
    id: nanoid(),
    title: 'Complete lab record: Isometric projection',
    subjectId: caed.id,
    type: 'Lab record' as const,
    dueDate: addDays(today, -1),
    priority: 'High' as const,
    status: 'in-progress' as const,
    recurrence: 'none' as const,
    createdAt: new Date().toISOString(),
    subtasks: [track({ id: nanoid(), title: 'Draw front, top and side views', done: false })]
  });
  const task4 = track({
    id: nanoid(),
    title: 'Solve rank-nullity practice questions',
    subjectId: math.id,
    type: 'Quiz' as const,
    dueDate: addDays(today, 3),
    priority: 'Medium' as const,
    status: 'todo' as const,
    recurrence: 'none' as const,
    createdAt: new Date().toISOString(),
    subtasks: []
  });

  const exam = track({
    id: nanoid(),
    title: 'Mathematics Mid-Sem',
    subjectId: math.id,
    date: addDays(today, 7),
    topicIds: mathTopics.slice(0, 8).map((topic) => topic.id)
  });

  const timetable = [
    { day: 1 as const, startTime: '09:00', endTime: '10:00', subjectId: math.id, room: 'A-201' },
    { day: 1 as const, startTime: '10:00', endTime: '12:00', subjectId: caed.id, room: 'CAD Lab 1' },
    { day: 2 as const, startTime: '11:00', endTime: '12:00', subjectId: math.id, room: 'A-201' },
    { day: 3 as const, startTime: '14:00', endTime: '16:00', subjectId: caed.id, room: 'CAD Lab 1' },
    { day: 4 as const, startTime: '09:00', endTime: '10:00', subjectId: math.id, room: 'A-201' },
    { day: 5 as const, startTime: '10:00', endTime: '12:00', subjectId: caed.id, room: 'CAD Lab 1' },
    { day: 6 as const, startTime: '10:00', endTime: '11:00', subjectId: math.id, room: 'A-201' }
  ].map((slot) => track({ id: nanoid(), ...slot }));

  const result = track({
    id: nanoid(),
    semester: 1,
    subjects: [
      track({ id: nanoid(), name: 'Mathematics (Linear Algebra)', credits: 4, grade: 'A+' }),
      track({ id: nanoid(), name: 'Computer Aided Engineering Drawing Lab', credits: 2, grade: 'O' }),
      track({ id: nanoid(), name: 'Engineering Physics', credits: 4, grade: 'A' }),
      track({ id: nanoid(), name: 'Programming for Problem Solving', credits: 4, grade: 'A' }),
      track({ id: nanoid(), name: 'Communication Skills', credits: 2, grade: 'B+' })
    ]
  });

  const sessions = [
    { date: addDays(today, 0), durationMinutes: 35, subjectId: math.id, topicId: mathTopics[1].id, mode: 'pomodoro' as const },
    { date: addDays(today, -1), durationMinutes: 50, subjectId: math.id, topicId: mathTopics[2].id, mode: 'pomodoro' as const },
    { date: addDays(today, -1), durationMinutes: 30, subjectId: caed.id, topicId: undefined, mode: 'stopwatch' as const },
    { date: addDays(today, -2), durationMinutes: 75, subjectId: math.id, topicId: mathTopics[3].id, mode: 'pomodoro' as const },
    { date: addDays(today, -3), durationMinutes: 45, subjectId: caed.id, topicId: undefined, mode: 'stopwatch' as const },
    { date: addDays(today, -5), durationMinutes: 90, subjectId: math.id, topicId: mathTopics[0].id, mode: 'pomodoro' as const }
  ].map((session) =>
    track({
      id: nanoid(),
      date: sessionTimestamp(session.date),
      durationMinutes: session.durationMinutes,
      subjectId: session.subjectId,
      topicId: session.topicId,
      mode: session.mode
    })
  );

  const note = track({
    id: nanoid(),
    subjectId: math.id,
    topicId: mathTopics[4].id,
    title: 'Basis and dimension — quick notes',
    content:
      '## Key idea\nA **basis** is a linearly independent spanning set.\n\n- Every vector has a unique coordinate vector.\n- `dim(V) = number of vectors in a basis`.\n- If `dim(V) = n`, any `n` independent vectors form a basis.\n\n> Practice: find a basis for the null space of a 3×4 matrix.',
    updatedAt: new Date().toISOString()
  });

  const flashcard = track({
    id: nanoid(),
    subjectId: math.id,
    title: 'Rank-Nullity theorem',
    content: 'For a linear map T: V → W, rank(T) + nullity(T) = dim(V).'
  });

  return {
    ...emptyData(true),
    subjects: [math, caed],
    tasks: [task1, task2, task3, task4],
    sessions,
    timetable,
    exams: [exam],
    results: [result],
    notes: [note],
    flashcards: [flashcard],
    demoIds
  };
}
