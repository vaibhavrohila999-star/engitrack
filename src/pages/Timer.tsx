import React, { useState, useEffect, useRef } from 'react';
import { useAppStore, useAppActions } from '@/store/useAppStore';
import { nanoid } from 'nanoid';
import { todayISO, formatDateTime, durationLabel, clockLabel, diffDays } from '@/lib/dates';
import type { Topic, Subject } from '@/types';

export default function Timer() {
  const { data, actions } = useAppStore();
  const today = todayISO();
  const [mode, setMode] = useState<'pomodoro' | 'stopwatch'>('pomodoro');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | undefined>(undefined);
  const [selectedTopicId, setSelectedTopicId] = useState<string | undefined>(undefined);
  const [sessionDate, setSessionDate] = useState(today);

  // Find subject and topic from selections
  const subject = data.subjects.find((s) => s.id === selectedSubjectId);
  const topic = selectedTopicId ? data.subjects.flatMap((s) => s.units.flatMap((u) => u.topics)).find((t) => t.id === selectedTopicId) : undefined;

  // Auto-save session when timer stops or component unmounts
  const sessionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isRunning) {
      sessionTimeoutRef.current = setTimeout(() => {
        setIsRunning(false);
        // Log session when it stops
        if (selectedSubjectId && durationMinutes > 0) {
          const sessionDate = new Date().toISOString();
          actions.addSession({ date: sessionDate, durationMinutes, subjectId: selectedSubjectId, topicId: selectedTopicId, mode });
        }
      }, (durationMinutes * 60 + elapsedSeconds) * 1000);
    }
    return () => {
      if (sessionTimeoutRef.current) clearTimeout(sessionTimeoutRef.current);
    };
  }, [isRunning, durationMinutes, elapsedSeconds, selectedSubjectId, selectedTopicId, actions]);

  // Keep time correct in background using timestamps - compute remaining time from start
  const startTimeRef = useRef<number | null>(null);
  const durationRef = useRef(durationMinutes);
  const elapsedRef = useRef(elapsedSeconds);

  useEffect(() => {
    if (!isRunning) return;

    const updateTime = () => {
      const now = Date.now();
      if (startTimeRef.current === null) {
        startTimeRef.current = now;
        elapsedRef.current = 0;
      } else {
        // Compute total elapsed since start, including any previous elapsed
        const totalElapsed = now - startTimeRef.current + elapsedRef.current;
        const remaining = (durationRef.current * 60 * 1000) - totalElapsed;
        setElapsedSeconds(Math.max(0, Math.round(totalElapsed / 1000)));
        if (remaining <= 0) {
          setIsRunning(false);
          // Log session
          const sessionDate = new Date().toISOString();
          actions.addSession({ date: sessionDate, durationMinutes: durationRef.current, subjectId: selectedSubjectId, topicId: selectedTopicId, mode });
        }
      }
    };

    const timerId = setInterval(updateTime, 1000);
    return () => clearInterval(timerId);
  }, [isRunning, selectedSubjectId, selectedTopicId, actions]);

  // UI: format display
  const totalMinutes = durationMinutes * 60 + elapsedSeconds;
  const remainingLabel = clockLabel(totalMinutes - elapsedSeconds);
  const completedLabel = durationLabel(totalMinutes - elapsedSeconds);

  // Mode controls
  const [pomodoroWork, setPomodoroWork] = useState(25);
  const [pomodoroBreak, setPomodoroBreak] = useState(5);

  // Load saved settings for pomodoro durations
  useEffect(() => {
    const saved = data.settings;
    if (saved) {
      setPomodoroWork(saved.pomodoroWork ?? 25);
      setPomodoroBreak(saved.pomodoroBreak ?? 5);
    }
  }, [data.settings]);

  const startPomodoro = () => {
    setDurationMinutes(pomodoroWork);
    setElapsedSeconds(0);
    setIsRunning(true);
    setMode('pomodoro');
  };

  const startBreak = () => {
    setDurationMinutes(pomodoroBreak);
    setElapsedSeconds(0);
    setIsRunning(true);
    setMode('pomodoro'); // simplified: just start break as pomodoro mode
  };

  // Subject and topic selectors
  const handleStart = () => {
    if (!selectedSubjectId) return alert('Please select a subject');
    setIsRunning(true);
    setElapsedSeconds(0);
    setDurationMinutes(pomodoroWork);
    setMode('pomodoro');
    // Log session on start
    const sessionDate = new Date().toISOString();
    actions.addSession({ date: sessionDate, durationMinutes: pomodoroWork, subjectId: selectedSubjectId, topicId: selectedTopicId, mode });
  };

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">Study timer</h2>
        <p className="text-muted-foreground">Pomodoro (default 25/5, configurable) plus free stopwatch. Choose subject and topic before starting.</p>
      </header>

      {/* Mode selector */}
      <div className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Mode</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setMode('pomodoro')}
            className={mode === 'pomodoro' ? 'rounded bg-brand px-3 py-1 text-white' : 'rounded border px-3 py-1'}
          >
            Pomodoro
          </button>
          <button
            onClick={() => setMode('stopwatch')}
            className={mode === 'stopwatch' ? 'rounded bg-brand px-3 py-1 text-white' : 'rounded border px-3 py-1'}
          >
            Stopwatch
          </button>
        </div>
      </div>

      {/* Pomodoro durations */}
      {mode === 'pomodoro' && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Work minutes</label>
            <input
              value={pomodoroWork}
              onChange={(e) => setPomodoroWork(Number(e.target.value))}
              type="number"
              min="1"
              max="60"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Break minutes</label>
            <input
              value={pomodoroBreak}
              onChange={(e) => setPomodoroBreak(Number(e.target.value))}
              type="number"
              min="1"
              max="30"
              className="w-full rounded border px-3 py-2"
            />
          </div>
        </div>
      )}

      {/* Subject and topic selection */}
      <div className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Select subject and topic</h3>
        {data.subjects.length === 0 && <p className="text-muted-foreground">Add a subject first</p>}
        <select
          value={selectedSubjectId ?? ''}
          onChange={(e) => setSelectedSubjectId(e.target.value as string | undefined)}
          className="w-full rounded border px-3 py-2 mb-3"
        >
          <option value="">(no subject)</option>
          {data.subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        {selectedSubjectId && subject && (
          <select
            value={selectedTopicId ?? ''}
            onChange={(e) => setSelectedTopicId(e.target.value as string | undefined)}
            className="w-full rounded border px-3 py-2 mb-3"
          >
            <option value="">(no topic)</option>
            {subject.units.flatMap((u) => u.topics).map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.status})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Timer display */}
      <div className="text-4xl font-bold mt-6">{clockLabel(totalMinutes)}</div>

      {/* Controls */}
      <div className="mt-6 flex gap-4">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded px-6 py-3 ${
            isRunning ? 'bg-red-600 text-white' : 'bg-brand text-white'
          } transition`}
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={startPomodoro}
          className={`rounded px-6 py-3 ${
            !isRunning ? 'bg-brand text-white' : 'opacity-50 cursor-not-allowed'
          } transition`}
        >
          Pomodoro 25min
        </button>
        <button
          onClick={startBreak}
          className={isRunning ? 'opacity-50 cursor-not-allowed' : 'bg-green-600 text-white rounded px-6 py-3 transition'}
          disabled={isRunning}
        >
          Break 5min
        </button>
      </div>

      {/* Session log summary below */}
      {isRunning && (
        <div className="mt-4 p-3 rounded border">
          <p className="text-sm text-muted-foreground">
            Session logging: {selectedSubjectId ? subject?.name ?? '—' : '—'} • {topic?.name ?? '—'} • {completedLabel}
          </p>
        </div>
      )}
    </div>
  );
}
