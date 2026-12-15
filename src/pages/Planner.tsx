import React, { useState } from 'react';
import { useAppStore, useAppActions } from '@/store/useAppStore';
import { nanoid } from 'nanoid';
import { todayISO, overdueTasks, tasksDueToday } from '@/lib/calc';
import type { Task } from '@/types';

export default function Planner() {
  const { data, actions } = useAppStore();
  const today = todayISO();

  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'Assignment' | 'Lab record' | 'Quiz' | 'Exam' | 'Project' | 'Other'>('Assignment');
  const [newPriority, setNewPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [newSubjectId, setNewSubjectId] = useState<string | undefined>(undefined);
  const [newDueDate, setNewDueDate] = useState(today);
  const [newRecurrence, setNewRecurrence] = useState<'none' | 'daily' | 'weekly'>('none');
  const [newSubtasks, setNewSubtasks] = useState<string[]>([]);

  const handleAddTask = () => {
    if (!newTitle.trim()) return;
    const task: Task = {
      id: nanoid(),
      title: newTitle.trim(),
      subjectId: newSubjectId || undefined,
      type: newType,
      dueDate: newDueDate,
      priority: newPriority,
      status: 'todo',
      subtasks: newSubtasks.map((t) => ({ id: nanoid(), title: t, done: false })),
      recurrence: newRecurrence,
      createdAt: new Date().toISOString(),
    };
    actions.addTask(task);
    setNewTitle('');
    setNewType('Assignment');
    setNewPriority('Medium');
    setNewSubjectId(undefined);
    setNewDueDate(today);
    setNewRecurrence('none');
    setNewSubtasks([]);
  };

  const overdue = overdueTasks(data.tasks, today);
  const dueToday = tasksDueToday(data.tasks, today);

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">Planner and tasks</h2>
        <p className="text-muted-foreground">Views: List, Today, This week, Calendar, Overdue</p>
      </header>

      {/* Add task form */}
      <div className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Add new task</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Submit CAED sheet 3"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as any)}
              className="w-full rounded border px-3 py-2"
            >
              <option value="Assignment">Assignment</option>
              <option value="Lab record">Lab record</option>
              <option value="Quiz">Quiz</option>
              <option value="Exam">Exam</option>
              <option value="Project">Project</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Priority</label>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as any)}
              className="w-full rounded border px-3 py-2"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <select
              value={newSubjectId ?? '—'}
              onChange={(e) => setNewSubjectId(e.target.value as string | undefined)}
              className="w-full rounded border px-3 py-2"
            >
              <option value="">(none)</option>
              {data.subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Due date</label>
            <input
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              type="date"
              className="w-full rounded border px-3 py-2"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label className="block text-sm font-medium mb-1">Recurrence</label>
            <select
              value={newRecurrence}
              onChange={(e) => setNewRecurrence(e.target.value as any)}
              className="w-full rounded border px-3 py-2"
            >
              <option value="none">None</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Subtasks</label>
            <input
              placeholder="e.g. Finish orthographic views"
              value={newSubtasks.join(', ')}
              onChange={(e) => setNewSubtasks((e.target.value as string).split(',').map((t) => t.trim()).filter(Boolean))}
              className="w-full rounded border px-3 py-2 resize-none h-16"
            />
          </div>
        </div>
        <button onClick={handleAddTask} className="mt-4 w-full rounded bg-brand px-4 py-2 text-white">
          Add task
        </button>
      </div>

      {/* Views tabs */}
      <div className="flex gap-3 mb-4 rounded bg-muted/50 p-3">
        <button className="flex-1 py-2 border rounded-t border-b border-primary">List</button>
        <button className="flex-1 py-2 rounded-t border border-b border-transparent">Today</button>
        <button className="flex-1 py-2 rounded-t border border-b border-transparent">This week</button>
        <button className="flex-1 py-2 rounded-t border border-b border-transparent">Calendar</button>
        <button className="flex-1 py-2 rounded-t border border-b border-primary">Overdue</button>
      </div>

      {/* Today view */}
      <section className="mt-4 rounded-lg p-4 border">
        <h3 className="font-medium mb-2">Due today</h3>
        {dueToday.length === 0 && <p className="text-muted-foreground">No tasks due today</p>}
        <ul className="space-y-2">
          {dueToday.map((task) => (
            <li key={task.id} className="flex items-center justify-between p-2 rounded border">
              <div>
                <span className="font-medium">{task.title}</span>
                {task.subjectId && (
                  <span className="text-xs text-muted-foreground ms-2">
                    {data.subjects.find((s) => s.id === task.subjectId)?.name ?? ''}
                  </span>
                )}
              </div>
              <span className="text-sm">{task.dueDate === today ? 'Today' : task.dueDate}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Overdue view */}
      <section className="mt-4 rounded-lg p-4 border">
        <h3 className="font-medium mb-2">Overdue</h3>
        {overdue.length === 0 && <p className="text-muted-foreground">No overdue tasks</p>}
        <ul className="space-y-2">
          {overdue.map((task) => (
            <li key={task.id} className="flex items-center justify-between p-2 rounded border bg-red-100/30">
              <div>
                <span className="font-medium text-red-600">{task.title}</span>
                {task.subjectId && (
                  <span className="text-xs text-red-500 ms-2">
                    {data.subjects.find((s) => s.id === task.subjectId)?.name ?? ''}
                  </span>
                )}
              </div>
              <span className="text-sm text-red-600">{task.dueDate} overdue</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
