import React, { useState } from 'react';
import { useAppStore, useAppActions } from '@/store/useAppStore';
import { nanoid } from 'nanoid';
import { todayISO } from '@/lib/dates';
import { subjectStats, overallSyllabusProgress } from '@/lib/calc';

export default function Subjects() {
  const { data, actions } = useAppStore();
  const { setSettings } = useAppActions();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [credits, setCredits] = useState(2);
  const [semester, setSemester] = useState(1);
  const [type, setType] = useState<'Theory' | 'Lab'>('Theory');
  const [color, setColor] = useState('#4f46e5');

  const handleAddSubject = () => {
    if (!name.trim()) return;
    actions.addSubject({ name: name.trim(), code: code.trim(), credits: Number(credits), semester: Number(semester), type, color });
    setName('');
    setCode('');
    setCredits(2);
    setSemester(1);
    setType('Theory');
    setColor('#4f46e5');
  };

  const handleDeleteSubject = (id: string) => {
    actions.deleteSubject(id);
  };

  const stats = data.subjects.map((s) => subjectStats(s));

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">Subjects and syllabus tracker</h2>
        <p className="text-muted-foreground">Create subjects, add units and topics, track progress</p>
      </header>

      {/* Add subject form */}
      <div className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Add new subject</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mathematics"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Code</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. BSC101"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Credits</label>
            <input
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
              type="number"
              min="1"
              className="w-full rounded border px-3 py-2"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <label className="block text-sm font-medium mb-1">Semester</label>
            <input
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
              type="number"
              min="1"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'Theory' | 'Lab')}
              className="w-full rounded border px-3 py-2"
            >
              <option value="Theory">Theory</option>
              <option value="Lab">Lab</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Colour</label>
          <input
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="#4f46e5"
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <button onClick={handleAddSubject} className="mt-4 w-full rounded bg-brand px-4 py-2 text-white">
          Add subject
        </button>
      </div>

      {/* Subjects list */}
      <div className="space-y-4">
        {data.subjects.map((subject) => {
          const stats = subjectStats(subject);
          return (
            <div key={subject.id} className="rounded-lg p-4 border">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{subject.name}</h3>
                <button
                  onClick={() => handleDeleteSubject(subject.id)}
                  className="text-sm text-destructive hover:underline"
                >
                  Delete
                </button>
              </div>
              <p className="text-sm text-muted-foreground">Credits: {subject.credits} • {subject.type}</p>

              {/* Progress bar */}
              <div className="mt-3">
                <p className="text-xs font-medium mb-1">Progress: {Math.round(stats.progress)}%</p>
                <div className="h-2 rounded-full bg-muted/20 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${stats.progress >= 50 ? 'bg-brand' : 'bg-accent'}`}
                    style={{ width: `${stats.progress}%` }}
                  />
                </div>
              </div>

              {/* Units */}
              <div className="mt-3 space-y-3">
                {subject.units.map((unit) => {
                  const unitTopics = unit.topics;
                  const unitStats = {
                    total: unitTopics.length,
                    started: unitTopics.filter((t) => t.status !== 'Not started').length,
                    mastered: unitTopics.filter((t) => t.status === 'Mastered').length,
                  };
                  return (
                    <div key={unit.id} className="rounded border p-3">
                      <h4 className="font-medium small">{unit.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {unitStats.mastered} / {unitStats.started} / {unitStats.total} topics
                      </p>
                      <div className="mt-2 h-2 rounded-full bg-muted/20 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${unitStats.total > 0 ? 'bg-brand' : 'bg-transparent'}`}
                          style={{ width: unitStats.total > 0 ? `${(unitStats.mastered / unitStats.total) * 100}%` : '0%' }}
                        />
                      </div>
                    </div>
                  );
                })}
                {/* Add unit button */}
                <button
                  onClick={() => actions.addUnit(subject.id, `Unit ${subject.units.length + 1}`)}
                  className="mt-2 text-sm text-brand hover:underline"
                >
                  Add unit
                </button>
              </div>

              {/* Experiments (Lab only) */}
              {subject.type === 'Lab' && subject.experiments.length > 0 && (
                <div className="mt-3 p-3 border-t">
                  <h4 className="font-medium small">Experiments</h4>
                  <p className="text-xs text-muted-foreground">
                    {subject.experiments.length} experiments
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bulk add topics modal / area */}
      <div className="mt-6 rounded-lg p-4 border">
        <h3 className="font-medium mb-3">Bulk add topics</h3>
        <p className="text-sm text-muted-foreground mb-2">
          Paste syllabus text, split by comma, semicolon or newline
        </p>
        <textarea
          rows={3}
          placeholder="Vector spaces over R; Subspaces; Spanning set; Linear independence; Basis and dimension..."
          className="w-full rounded border px-3 py-2 resize-none mb-3"
          id="bulk-input"
        />
        <button
          onClick={() => {
            const textarea = document.getElementById('bulk-input') as HTMLTextAreaElement;
            const text = textarea?.value ?? '';
            const names = text
              .split(/[,\s;]+/)
              .map((s) => s.trim())
              .filter((s) => s.length > 0);
            if (names.length > 0) {
              const firstSubject = data.subjects[0];
              actions.bulkAddTopics(firstSubject?.id ?? '', firstSubject?.units.length > 0 ? firstSubject.units[firstSubject.units.length - 1].id : '', names);
              textarea.value = '';
            }
          }}
          className="w-full rounded bg-brand px-4 py-2 text-white"
        >
          Add topics
        </button>
      </div>
    </div>
  );
}
