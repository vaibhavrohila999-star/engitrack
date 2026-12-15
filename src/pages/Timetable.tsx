import React from "react";
import { useAppStore } from '@/store/useAppStore';
import type { Subject } from '@/types';

export default function Timetable() {
  const { data } = useAppStore();

  return (
    <div className="p-4">
      <h2>Timetable</h2>
      <p>Timetable placeholder – under development.</p>
      {data.subjects.map((subj) => (
        <div key={subj.id} className="mt-2">
          <strong>{subj.name}</strong>
        </div>
      ))}
    </div>
  );
}
