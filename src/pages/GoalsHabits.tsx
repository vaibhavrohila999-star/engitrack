import React, { useState } from 'react';
import { useAppStore, useAppActions } from '@/store/useAppStore';
import { todayISO, weekStudyMinutes, addDays } from '@/lib/calc';
import type { Habit, HabitLog } from '@/types';

export default function GoalsHabits() {
  const { data, actions } = useAppStore();
  const today = todayISO();

  const settings = data.settings;
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(data.settings.weeklyGoalHours || 10);

  // Goal progress
  const weekMinutes = weekStudyMinutes(data.sessions, today);
  const weekHours = weekMinutes / 60;
  const goalProgress = Math.min(100, (weekHours / weeklyGoalHours) * 100);

  const handleUpdateGoal = () => {
    actions.setSettings({ weeklyGoalHours: Number(weeklyGoalHours) });
  };

  // Habits
  const [newHabitName, setNewHabitName] = useState('');

  const handleAddHabit = () => {
    if (!newHabitName.trim()) return;
    actions.addHabit(newHabitName.trim());
    setNewHabitName('');
  };

  const handleDeleteHabit = (id: string) => {
    if (!confirm('Delete this habit?')) return;
    actions.deleteHabit(id);
  };

  const handleToggleHabit = (habitId: string, date: string) => {
    const formatted = date ? date : todayISO();
    actions.toggleHabit(habitId, formatted);
  };

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">Goals and habits</h2>
        <p className="text-muted-foreground">Weekly study-hour goal with progress ring. Daily habits checklist.</p>
      </header>

      {/* Weekly goal section */}
      <section className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Weekly study-hour goal</h3>
        <div className="flex items-center gap-4">
          <div className="relative w-28 h-28">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                fill="none"
                strokeWidth="3.5"
                stroke="#e5e7eb"
                d="M2 18a16 16 0 1 1 30.04 1.48L18 22.98a16 16 0 0 1-30.04-1.48z"
              />
              <path
                fill="none"
                strokeWidth="3.5"
                stroke="#4f46e5"
                strokeDasharray={`${goalProgress}, 100`}
                d="M2 18a16 16 0 1 1 30.04 1.48L18 22.98a16 16 0 0 1-30.04-1.48z"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{Math.round(weekHours)}</span>
              <span className="text-xs text-muted-foreground">of {weeklyGoalHours} hr</span>
            </div>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Weekly goal (hours)</label>
            <div className="flex gap-2">
              <input
                value={weeklyGoalHours}
                onChange={(e) => setWeeklyGoalHours(Number(e.target.value))}
                type="number"
                min="1"
                className="flex-1 rounded border px-3 py-2 h-12"
              />
              <button
                onClick={handleUpdateGoal}
                className="rounded bg-brand px-4 py-2 text-white self-center"
              >
                Save
              </button>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {Math.round(goalProgress)}% of goal • {Math.max(0, weeklyGoalHours - weekHours).toFixed(1)} hr to go
            </p>
          </div>
        </div>
      </section>

      {/* Habits section */}
      <section className="rounded-lg p-4 border">
        <h3 className="font-medium mb-3">Daily habits</h3>
        <div className="flex gap-2 mb-3">
          <input
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="e.g. Revise yesterday's formulas"
            className="flex-1 rounded border px-3 py-2"
          />
          <button
            onClick={handleAddHabit}
            className="rounded bg-brand px-4 py-2 text-white"
          >
            Add habit
          </button>
        </div>
        {data.habits.length === 0 && (
          <p className="text-muted-foreground">No habits yet. Add one above.</p>
        )}
        <ul className="space-y-2">
          {data.habits.map((habit) => {
            const doneToday = data.habitLogs.some((log) => log.habitId === habit.id && log.date === today);
            const streak = (() => {
              const dates = new Set(data.habitLogs.filter((log) => log.habitId === habit.id).map((log) => log.date));
              let cursor = today;
              if (!dates.has(cursor)) cursor = addDays(today, -1);
              let count = 0;
              while (dates.has(cursor)) {
                count += 1;
                cursor = addDays(cursor, -1);
              }
              return count;
            })();
            return (
              <li key={habit.id} className="flex items-center justify-between p-3 rounded border">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={doneToday}
                    onChange={() => handleToggleHabit(habit.id, today)}
                    className="w-5 h-5"
                  />
                  <div>
                    <span className="font-medium">{habit.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      streak: {streak} day{streak !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteHabit(habit.id)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Delete
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}