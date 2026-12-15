import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { useAppActions } from './store/useAppStore';
import type { Theme } from './types';

import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import Planner from './pages/Planner';
import Timer from './pages/Timer';
import Timetable from './pages/Timetable';
import Exams from './pages/Exams';
import Marks from './pages/Marks';
import Notes from './pages/Notes';
import GoalsHabits from './pages/GoalsHabits';
import SettingsPage from './pages/Settings';

function App() {
  const { setSettings } = useAppActions();

  React.useEffect(() => {
    const saved = localStorage.getItem('engitrack:theme');
    if (saved) setSettings({ theme: saved as Theme });
    else {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      setSettings({ theme: mq.matches ? 'dark' : 'light' });
      const handler = () => setSettings({ theme: mq.matches ? 'dark' : 'light' });
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [setSettings]);

  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground antialiased">
        <nav className="border-b border-border bg-card">
          <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center gap-4">
            <h1 className="text-xl font-semibold">EngiTrack</h1>
          </div>
        </nav>

        <div className="max-w-[1600px] mx-auto p-4 md:p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/timer" element={<Timer />} />
            <Route path="/timetable" element={<Timetable />} />
            <Route path="/exams" element={<Exams />} />
            <Route path="/marks" element={<Marks />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/goals" element={<GoalsHabits />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;