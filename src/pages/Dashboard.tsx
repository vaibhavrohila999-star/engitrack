import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAppStore } from '@/store/useAppStore';
import { studyHoursByWeekday, studyHoursBySubject, studyStreak, overallSyllabusProgress, weekStudyMinutes } from '@/lib/calc';
import { todayISO } from '@/lib/dates';

export default function Dashboard() {
  const data = useAppStore(state => state.data);
  const today = todayISO();
  const weekMinutes = weekStudyMinutes(data.sessions, today);
  const weekdayHours = studyHoursByWeekday(data.sessions, today);
  const subjectHours = studyHoursBySubject(data.sessions, data.subjects, today);
  const streak = studyStreak(data.sessions, today);
  const overallProgress = overallSyllabusProgress(data.subjects);

  // quick actions placeholders - will be connected later
  const quickActions = [
    { label: 'Start Timer', href: '/timer' },
    { label: 'Add Task', href: '/planner' },
    { label: 'Add Subject', href: '/subjects' },
  ];

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">Today's focus</h2>
        <p className="text-muted-foreground">Classes today, tasks due today, next exam countdown</p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Study streak */}
        <div className="rounded-lg p-4 border">
          <p className="text-3xl font-bold">{streak}</p>
          <p className="text-sm text-muted-foreground">week streak</p>
        </div>

        {/* Hours this week */}
        <div className="rounded-lg p-4 border">
          <p className="text-3xl font-bold">{weekMinutes} min</p>
          <p className="text-sm text-muted-foreground">this week</p>
        </div>

        {/* Syllabus completion */}
        <div className="rounded-lg p-4 border">
          <p className="text-3xl font-bold">{Math.round(overallProgress)}%</p>
          <p className="text-sm text-muted-foreground">syllabus done</p>
        </div>
      </div>

      {/* Weekly study-hours bar chart */}
      <section className="mt-6 rounded-lg p-4 border">
        <h3 className="font-medium mb-3">Study by day</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={weekdayHours}>
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="hours" stroke="#4f46e5" activeDot={false} />
          </LineChart>
        </ResponsiveContainer>
      </section>

      {/* Time-by-subject pie chart */}
      <section className="mt-6 rounded-lg p-4 border">
        <h3 className="font-medium mb-3">Study by subject</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={subjectHours}
              dataKey="hours"
              nameKey="name"
              innerRadius={50}
              outerRadius={90}
            >
              {subjectHours.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </section>

      {/* Quick actions */}
      <section className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {quickActions.map((action, i) => (
          <a key={i} href={action.href} className="rounded-lg p-4 border hover:bg-muted/50 transition">
            <h3 className="font-medium">{action.label}</h3>
          </a>
        ))}
      </section>
    </div>
  );
}