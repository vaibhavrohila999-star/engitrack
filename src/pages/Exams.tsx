import React, { useState } from 'react';
import { useAppStore, useAppActions } from '@/store/useAppStore';
import { nanoid } from 'nanoid';
import { todayISO, addDays, diffDays, buildRevisionPlan, formatDate } from '@/lib/calc';
import type { Exam, Subject } from '@/types';

export default function Exams() {
  const { data, actions } = useAppStore();
  const today = todayISO();

  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamSubject, setNewExamSubject] = useState<string | undefined>(undefined);
  const [newExamDate, setNewExamDate] = useState(today);
  const [newExamTopicIds, setNewExamTopicIds] = useState<string[]>([]);

  const handleAddExam = () => {
    if (!newExamTitle.trim() || !newExamSubject) return;
    const exam: Exam = {
      id: nanoid(),
      title: newExamTitle.trim(),
      subjectId: newExamSubject,
      date: newExamDate,
      topicIds: newExamTopicIds,
    };
    actions.addExam(exam);
    setNewExamTitle('');
    setNewExamSubject(undefined);
    setNewExamDate(today);
    setNewExamTopicIds([]);
  };

  const upcomingExam = data.exams.length > 0 ? data.exams.sort((a, b) => a.date.localeCompare(b.date))[0] : undefined;
  const countdown = upcomingExam
    ? diffDays(today, upcomingExam.date)
    : null;

  // Revision planner
  const [planDay, setPlanDay] = useState(0);
  const [generatedPlan, setGeneratedPlan] = useState<{ date: string; topicIds: string[] }[]>([]);

  const generatePlan = () => {
    if (!upcomingExam) return alert('No exam added yet');
    const plan = buildRevisionPlan(data.subjects, upcomingExam, today);
    setGeneratedPlan(plan);
    setPlanDay(0);
  };

  // Create revision tasks from plan
  const [createTasks, setCreateTasks] = useState(0);

  const handleCreateTasks = () => {
    if (!upcomingExam) return;
    const assignments = generatedPlan.flatMap((day) => {
      return day.topicIds.map((topicId: string) => ({
        topicId,
        date: day.date,
      }));
    });
    const count = actions.createRevisionTasks(upcomingExam.id, assignments);
    setCreateTasks(count);
    alert(`${count} revision tasks created`);
  };

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">Exams and revision</h2>
        <p className="text-muted-foreground">Add exams, countdown, revision planner with spaced revision reminders</p>
      </header>

      {/* Add exam form */}
      <div className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Add exam</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              value={newExamTitle}
              onChange={(e) => setNewExamTitle(e.target.value)}
              placeholder="e.g. Mathematics Mid-Sem"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <select
              value={newExamSubject ?? ''}
              onChange={(e) => setNewExamSubject(e.target.value as string | undefined)}
              className="w-full rounded border px-3 py-2"
            >
              <option value="">(select subject)</option>
              {data.subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              value={newExamDate}
              onChange={(e) => setNewExamDate(e.target.value)}
              type="date"
              className="w-full rounded border px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Syllabus topics (comma-separated)</label>
          <input
            value={newExamTopicIds.join(', ')}
            onChange={(e) => setNewExamTopicIds((e.target.value as string).split(',').map((t) => t.trim()).filter(Boolean))}
            placeholder="e.g. Vector spaces over R, Subspaces, Spanning set"
            className="w-full rounded border px-3 py-2 h-20 resize-none"
          />
        </div>
        <button onClick={handleAddExam} className="mt-3 w-full rounded bg-brand px-4 py-2 text-white">
          Add exam
        </button>
      </div>

      {/* Countdown */}
      {upcomingExam && countdown !== null && (
        <div className="rounded-lg p-4 border mb-6">
          <h3 className="font-medium mb-2">Next exam</h3>
          <p className="text-3xl font-bold">{upcomingExam.title}</p>
          <p className="text-muted-foreground">
            {countdown >= 0 ? `${countdown} days remaining` : 'Overdue'}
          </p>
        </div>
      )}

      {/* Revision planner */}
      {upcomingExam && (
        <section className="rounded-lg p-4 border mb-6">
          <h3 className="font-medium mb-3">Revision planner</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Given the exam date, auto-distribute unfinished topics across remaining days, weighting low-confidence topics first
          </p>
          <button
            onClick={generatePlan}
            className="mb-3 rounded bg-brand px-4 py-1 text-white"
          >
            Generate day-by-day plan
          </button>
          {generatedPlan.length > 0 && (
            <div>
              <p className="font-medium">Plan:</p>
              <ul className="list-disc pl-4 space-y-1">
              {generatedPlan.map((day, i) => (
                  <li key={i}>{formatDate(day.date)}: {day.topicIds.length} topics</li>
                ))}
              </ul>
            </div>
          )}
          <button
            onClick={handleCreateTasks}
            className="mt-3 rounded bg-green-600 px-4 py-1 text-white"
            disabled={generatedPlan.length === 0}
          >
            Create revision tasks
          </button>
          {createTasks > 0 && (
            <p className="mt-2 text-green-600">
              {createTasks} revision task{createTasks !== 1 ? 's' : ''} created
            </p>
          )}
        </section>
      )}

      {/* Exams list */}
      <section className="mt-6 rounded-lg p-4 border">
        <h3 className="font-medium">Exams</h3>
        {data.exams.length === 0 && <p className="text-muted-foreground">No exams added</p>}
        <ul className="space-y-2">
          {data.exams.map((exam) => {
            const subject = data.subjects.find((s) => s.id === exam.subjectId);
            const days = diffDays(today, exam.date);
            return (
              <li key={exam.id} className="flex items-center justify-between p-2 rounded border">
                <div>
                  <span className="font-medium">{exam.title}</span>
                  <span className="text-sm text-muted-foreground ml-2">
                    {subject?.name ?? '—'} • {exam.date}
                  </span>
                </div>
                <span className="text-sm {days >= 0 ? 'text-green-600' : 'text-red-600'}">
                  {days >= 0 ? `${days}d` : `${Math.abs(days)}d ago`}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
