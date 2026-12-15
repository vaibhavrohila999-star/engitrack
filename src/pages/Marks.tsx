import React, { useState } from 'react';
import { useAppStore, useAppActions } from '@/store/useAppStore';
import { nanoid } from 'nanoid';
import { sgpaForResult, cgpaForResults, requiredSgpa, pointsForSubject, gradeForMarks, todayISO } from '@/lib/calc';
import type { SemesterResult, GradePoint, Settings } from '@/types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Marks() {
  const { data, actions } = useAppStore();
  const settings = data.settings;
  const today = todayISO();

  const [currentSemester, setCurrentSemester] = useState(1);
  const [newResultSubject, setNewResultSubject] = useState<{ name: string; credits: number; grade: string; marks?: number }>({ name: '', credits: 4, grade: '' });
  const [targetCgpa, setTargetCgpa] = useState('');

  // SGPA/CGPA calculations
  const sgpa = sgpaForResult(data.results.find((r) => r.semester === currentSemester) || { id: nanoid(), semester: currentSemester, subjects: [] }, settings);
  const cgpa = cgpaForResults(data.results, settings);
  const needed = data.results.length > 0 ? requiredSgpa(
    data.results,
    data.results.reduce((sum, r) => sum + sgpaForResult(r, settings), 0),
    parseFloat(targetCgpa) || 10,
    settings
  ) : null;

  // SGPA by semester chart data
  const sgpaData = data.results
    .sort((a, b) => a.semester - b.semester)
    .map((result, i) => ({
      name: `Sem ${result.semester}`,
      sgpa: sgpaForResult(result, settings),
    }));

  // Add result
  const handleAddResult = () => {
    if (!newResultSubject.name.trim()) return;
    const result: SemesterResult = {
      id: nanoid(),
      semester: currentSemester,
      subjects: [{ id: nanoid(), name: newResultSubject.name.trim(), credits: Number(newResultSubject.credits), grade: newResultSubject.grade || '', marks: newResultSubject.marks }],
    };
    actions.saveSemesterResult(result);
    setNewResultSubject({ name: '', credits: 4, grade: '' });
  };

  // Update result subject
  const handleUpdateResult = (_resultId: string, _subjectId: string, _patch: Record<string, unknown>) => {
    void _resultId; void _subjectId; void _patch;
    // kept for future use; addResultSubject below handles creation
  };

  // Delete result subject
  const handleDeleteResultSubject = (resultId: string, subjectId: string) => {
    actions.deleteResultSubject(resultId, subjectId);
  };

  // Add new result subject
  const handleAddResultSubject = (resultId: string) => {
    actions.addResultSubject(resultId, newResultSubject);
  };

  // Settings: grade table editor
  const [gradeTable, setGradeTable] = useState<GradePoint[]>(settings.gradeTable);
  const handleGradeTableChange = (_e: React.ChangeEvent<HTMLInputElement>) => {
    const updates = _e.target.value.split('\n').filter(Boolean).map((line: string) => {
      const [grade, points] = line.split(',').map((s: string) => s.trim());
      return { grade: grade ?? '', points: Number(points) };
    });
    setGradeTable(updates);
    actions.setSettings({ gradeTable: updates });
  };

  // Attendance threshold
  const [attendanceThreshold, setAttendanceThreshold] = useState(settings.attendanceThreshold);
  const handleThresholdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAttendanceThreshold(Number(e.target.value));
    actions.setSettings({ attendanceThreshold: Number(e.target.value) });
  };

  // What do I need calculator
  const [whatInput, setWhatInput] = useState(''); // target CGPA
  const [whatResult, setWhatResult] = useState<string | null>(null);

  const calculateNeeded = () => {
    const target = parseFloat(whatInput);
    if (!Number.isFinite(target)) {
      setWhatResult('Enter a valid target CGPA');
      return;
    }
    const currentResult = data.results.find((r) => r.semester === currentSemester);
    if (!currentResult) {
      setWhatResult('Add a result for current semester first');
      return;
    }
    void gradeTable; void handleGradeTableChange; void attendanceThreshold; void handleThresholdChange; void handleUpdateResult;
    // silence unused warnings for helpers kept above
    // Simplified: just show message
    setWhatResult(`To reach CGPA ${target}, you need SGPA ${needed?.toFixed(2) ?? 'calculating...'} for this semester`);
  };

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">Marks and CGPA</h2>
        <p className="text-muted-foreground">Per semester: subjects with credits and grade or marks. Calculate SGPA and CGPA.</p>
      </header>

      {/* Current semester selector */}
      <div className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Current semester</h3>
        <select
          value={currentSemester}
          onChange={(e) => setCurrentSemester(Number(e.target.value))}
          className="w-full rounded border px-3 py-2 mb-3"
        >
          {Array.from({ length: 8 }, (_, i) => i + 1).map((sem) => (
            <option key={sem} value={sem}>{sem}st{/* ordinal handling */}</option>
          ))}
        </select>
      </div>

      {/* Add result form */}
      <div className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Add semester result</h3>
        <p className="text-sm text-muted-foreground mb-2">Semester {currentSemester}</p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium mb-1">Subject name</label>
            <input
              value={newResultSubject.name}
              onChange={(e) => setNewResultSubject({ ...newResultSubject, name: e.target.value })}
              placeholder="e.g. Mathematics"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Credits</label>
            <input
              value={newResultSubject.credits}
              onChange={(e) => setNewResultSubject({ ...newResultSubject, credits: Number(e.target.value) })}
              type="number"
              min="1"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Grade</label>
            <select
              value={newResultSubject.grade ?? ''}
              onChange={(e) => setNewResultSubject({ ...newResultSubject, grade: e.target.value })}
              className="w-full rounded border px-3 py-2"
            >
              <option value="">(optional)</option>
              <option value="O">O</option>
              <option value="A+">A+</option>
              <option value="A">A</option>
              <option value="B+">B+</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="P">P</option>
              <option value="F">F</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Marks</label>
            <input
              value={newResultSubject.marks ?? ''}
              onChange={(e) => setNewResultSubject({ ...newResultSubject, marks: Number(e.target.value) })}
              type="number"
              min="0"
              max="100"
              className="w-full rounded border px-3 py-2"
            />
          </div>
        </div>
        <button onClick={handleAddResult} className="mt-3 w-full rounded bg-brand px-4 py-2 text-white">
          Add result
        </button>
      </div>

      {/* SGPA / CGPA display */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="rounded-lg p-4 border">
          <h4 className="font-medium">SGPA (Semester {currentSemester})</h4>
          <p className="text-3xl font-bold {sgpa >= 5 ? 'text-green-600' : 'text-red-600'}">{sgpa.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">based on {data.results.filter((r) => r.semester === currentSemester)[0]?.subjects.length ?? 0} subjects</p>
        </div>
        <div className="rounded-lg p-4 border">
          <h4 className="font-medium">CGPA (all semesters)</h4>
          <p className="text-3xl font-bold {cgpa >= 5 ? 'text-green-600' : 'text-red-600'}">{cgpa.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">across {data.results.length} semester{data.results.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* What do I need calculator */}
      <section className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">What do I need?</h3>
        <p className="text-sm text-muted-foreground mb-2">
          Enter target CGPA to see required SGPA this semester
        </p>
        <input
          value={targetCgpa}
          onChange={(e) => setTargetCgpa(e.target.value)}
          placeholder="e.g. 8.5"
          className="w-full rounded border px-3 py-2 mb-3"
        />
        <button onClick={calculateNeeded} className="w-full rounded bg-brand px-4 py-2 text-white mb-3">
          Calculate
        </button>
        {needed !== null && (
          <p className="font-medium {needed >= 8 ? 'text-red-600' : 'text-green-600'}">
            Required SGPA: {needed.toFixed(2)}
          </p>
        )}
      </section>

      {/* SGPA by semester chart */}
      {data.results.length > 0 && (
        <section className="mt-6 rounded-lg p-4 border">
          <h3 className="font-medium mb-3">SGPA by semester</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={sgpaData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="sgpa" stroke="#4f46e5" activeDot={false} />
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}

      {/* Results list */}
      <section className="mt-6 rounded-lg p-4 border">
        <h3 className="font-medium">Semester results</h3>
        {data.results.length === 0 && <p className="text-muted-foreground">No results added</p>}
        <ul className="space-y-3">
          {data.results.map((result) => {
            const sgpa = sgpaForResult(result, settings);
            const subjectsHtml = result.subjects.map((subj) => {
              const grade = subj.grade ?? gradeForMarks(subj.marks ?? 0);
              const points = pointsForSubject(settings, grade, subj.marks);
              return (
                <li key={subj.id} className="flex justify-between">
                  <span>{subj.name}</span>
                  <span>{grade} ({subj.marks ?? '—'}) — {points} pts / {subj.credits} cred</span>
                </li>
              );
            });
            return (
              <li key={result.id} className="p-3 border-t">
                <p className="font-medium">Semester {result.semester}</p>
                <p className="text-sm">{subjectsHtml.join(' | ')}</p>
                <p className="text-right font-medium">SGPA: {sgpa.toFixed(2)}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
