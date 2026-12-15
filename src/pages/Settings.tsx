import React, { useState, useEffect } from 'react';
import { useAppStore, useAppActions } from '@/store/useAppStore';
import { nanoid } from 'nanoid';
import { todayISO, formatDate } from '@/lib/dates';
import { tasksToCSV } from '@/lib/storage';
import type { AppData } from '@/types';

export default function Settings() {
  const { data, actions } = useAppStore();
  const settings = data.settings;
  const today = todayISO();

  // Import/Export state
  const [importJson, setImportJson] = useState<string>('');
  const [importError, setImportError] = useState<string | null>(null);
  const [resetConfirm, setResetConfirm] = useState<'' | 'first' | 'second'>('');

  // University preset
  const [universityPreset, setUniversityPreset] = useState<'AKTU' | 'Custom'>('AKTU');
  const [attendanceThreshold, setAttendanceThreshold] = useState(75);
  const [gradeTable, setGradeTable] = useState<{ grade: string; points: number }[]>(
    settings.gradeTable.map((g: any) => ({ grade: g.grade, points: g.points }))
  );

  useEffect(() => {
    setUniversityPreset(settings.universityPreset);
    setAttendanceThreshold(settings.attendanceThreshold);
    setGradeTable(settings.gradeTable.map((g: any) => ({ grade: g.grade, points: g.points })));
  }, [settings]);

  const handlePresetChange = (e: any) => {
    const preset = e.target.value as 'AKTU' | 'Custom';
    setUniversityPreset(preset);
    if (preset === 'AKTU') {
      setAttendanceThreshold(75);
      const defaultGrades = [
        { grade: 'O', points: 10 },
        { grade: 'A+', points: 9 },
        { grade: 'A', points: 8 },
        { grade: 'B+', points: 7 },
        { grade: 'B', points: 6 },
        { grade: 'C', points: 5 },
        { grade: 'P', points: 4 },
        { grade: 'F', points: 0 }
      ];
      setGradeTable(defaultGrades);
    } else {
      setAttendanceThreshold(50); // custom default
    }
    actions.setSettings({ universityPreset: preset, attendanceThreshold: Number(attendanceThreshold), gradeTable });
  };

  // Export data
  const exportData = {
    schemaVersion: data.schemaVersion,
    settings: data.settings,
    subjects: data.subjects,
    tasks: data.tasks,
    sessions: data.sessions,
    timetable: data.timetable,
    attendance: data.attendance,
    exams: data.exams,
    results: data.results,
    notes: data.notes,
    flashcards: data.flashcards,
    habits: data.habits,
    habitLogs: data.habitLogs,
    demoIds: data.demoIds,
    demoLoaded: data.demoLoaded
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'engitrack-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import data
  const handleImport = (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event: any) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!parsed.schemaVersion) throw new Error('Invalid EngiTrack backup: missing schema version.');
        if (parsed.schemaVersion > data.schemaVersion) {
          setImportError('This backup comes from a newer version of EngiTrack.');
          return;
        }
        const restored = actions.replaceData(parsed);
        setImportJson('');
        setImportError(null);
        // Reset import target
        setTimeout(() => e.target.value = '', 0);
      } catch (err: any) {
        setImportError(err.message || 'Failed to import data.');
      }
    };
    reader.readAsText(file);
  };

  // Reset all data
  const handleResetStart = () => {
    setResetConfirm('first');
  };
  const handleResetConfirm = () => {
    setResetConfirm('second');
  };
  const handleResetCancel = () => {
    setResetConfirm('');
  };
  const handleResetExecute = () => {
    if (resetConfirm === 'second') {
      actions.resetAllData();
      setResetConfirm('');
    }
  };

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">Settings and data</h2>
        <p className="text-muted-foreground">Export/import, reset, university preset, PWA</p>
      </header>

      {/* University preset */}
      <section className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">University preset</h3>
        <p className="text-sm text-muted-foreground mb-3">
          Affects the grade table and the attendance threshold
        </p>
        <div className="flex gap-4">
          <button
            onClick={() => setUniversityPreset('AKTU')}
            className={universityPreset === 'AKTU' ? 'flex-1 py-2 border rounded border-primary' : 'flex-1 py-2 rounded border border-gray-300'}
          >
            AKTU (default)
          </button>
          <button
            onClick={() => setUniversityPreset('Custom')}
            className={universityPreset === 'Custom' ? 'flex-1 py-2 border rounded border-primary' : 'flex-1 py-2 rounded border border-gray-300'}
          >
            Custom
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Attendance threshold: {attendanceThreshold}%
        </p>
        <div className="mt-4">
          <label className="block text-sm font-medium mb-1">Grade table (one per line, format: grade,points)</label>
          <textarea
            value={gradeTable.map((g) => `${g.grade},${g.points}`).join('\n')}
            onChange={(e) => {
              const lines = e.target.value.split('\n').filter(Boolean);
              const parsed = lines.map((line: string) => {
                const [grade, points] = line.split(',').map((s) => s.trim());
                return ({ grade, points: Number(points) });
              });
              setGradeTable(parsed);
            }}
            rows={4}
            className="w-full rounded border px-3 py-2 resize-none mt-2"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Default (AKTU): O=10, A+=9, A=8, B+=7, B=6, C=5, P=4, F=0
          </p>
        </div>
      </section>

      {/* Import / Export */}
      <section className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Import / Export data</h3>
        <div className="grid grid-cols-1 gap-3 mb-3">
          <label className="flex items-center justify-between">
            <span>Export JSON</span>
            <button onClick={handleExport} className="rounded bg-muted px-3 py-1 text-sm cursor-pointer">
              Download
            </button>
          </label>
          <label className="flex items-center justify-between">
            <span>Import JSON</span>
            <input type="file" onChange={handleImport} className="hidden" />
            <button onClick={() => (document.querySelector('input[type=file]') as HTMLElement | null)?.click()} className="rounded bg-muted px-3 py-1 text-sm cursor-pointer">
              Browse
            </button>
          </label>
        </div>
        {importError && (
          <p className="text-sm text-red-600">{importError}</p>
        )}
      </section>

      {/* Reset data */}
      <section className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Reset all data</h3>
        <p className="text-sm text-muted-foreground mb-2">
          This will permanently delete all your data. Confirm twice to proceed.
        </p>
        {resetConfirm === 'first' && (
          <p className="text-warning">Are you sure you want to reset all data?</p>
        )}
        {resetConfirm === 'second' && (
          <p className="text-red-600">This cannot be undone. All data will be lost.</p>
        )}
        <div className="flex gap-2">
          <button
            onClick={handleResetStart}
            className={resetConfirm === '' ? 'flex-1 py-2 rounded bg-gray-200' : 'flex-1 py-2 rounded border border-red-500 text-red-600'}
          >
            Reset
          </button>
          <button
            onClick={handleResetCancel}
            className={resetConfirm === '' || resetConfirm === 'second' ? 'flex-1 py-2 rounded border border-gray-300' : 'flex-1 py-2 rounded border border-red-500 text-red-600'}
          >
            Cancel
          </button>
        </div>
        <button
          onClick={handleResetExecute}
          className={resetConfirm === 'second' ? 'w-full rounded bg-red-600 py-2 text-white' : 'w-full rounded border border-gray-300 py-2 text-gray-700'}
        >
          {resetConfirm === 'second' ? 'Yes, reset everything' : 'Confirm reset'}
        </button>
      </section>

      {/* PWA section */}
      <section className="rounded-lg p-4 border">
        <h3 className="font-medium mb-3">PWA</h3>
        <p className="text-sm text-muted-foreground">
          The app can be installed and works offline after the first load.
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          Manifest: Already configured (manifest.webmanifest).<br />
          Service worker: Registered for offline cache.
        </p>
      </section>
    </div>
  );
}
