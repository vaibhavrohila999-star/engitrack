import React, { useState } from 'react';
import { useAppStore, useAppActions } from '@/store/useAppStore';
import { nanoid } from 'nanoid';
import { todayISO } from '@/lib/dates';

export default function Notes() {
  const { data, actions } = useAppStore();
  const today = todayISO();

  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteSubjectId, setNewNoteSubjectId] = useState<string | undefined>(undefined);
  const [newNoteTopicId, setNewNoteTopicId] = useState<string | undefined>(undefined);
  const [newNoteContent, setNewNoteContent] = useState('');

  const handleAddNote = () => {
    if (!newNoteTitle.trim()) return;
    const note: any = {
      id: nanoid(),
      title: newNoteTitle.trim(),
      content: newNoteContent.trim(),
      subjectId: newNoteSubjectId,
      topicId: newNoteTopicId,
      updatedAt: today,
    };
    actions.addNote(note);
    setNewNoteTitle('');
    setNewNoteContent('');
  };

  // Flashcards
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const flashcards = data.flashcards;
  const currentFlashcard = flashcards[flashcardIndex];

  const handleNextFlashcard = () => {
    setFlashcardIndex((flashcardIndex + 1) % Math.max(1, flashcards.length));
  };

  const handlePrevFlashcard = () => {
    setFlashcardIndex(
      flashcardIndex - 1 < 0 ? flashcards.length - 1 : flashcardIndex - 1
    );
  };

  return (
    <div className="bg-card min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">Notes and formula sheet</h2>
        <p className="text-muted-foreground">Markdown notes per subject or topic, with search. Flashcard review mode.</p>
      </header>

      {/* Add note form */}
      <div className="rounded-lg p-4 border mb-6">
        <h3 className="font-medium mb-3">Add note</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              placeholder="e.g. Basis and dimension — quick notes"
              className="w-full rounded border px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <select
              value={newNoteSubjectId ?? ''}
              onChange={(e) => setNewNoteSubjectId(e.target.value as string | undefined)}
              className="w-full rounded border px-3 py-2"
            >
              <option value="">(select subject)</option>
              {data.subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Topic</label>
            <select
              value={newNoteTopicId ?? ''}
              onChange={(e) => setNewNoteTopicId(e.target.value as string | undefined)}
              className="w-full rounded border px-3 py-2"
            >
              <option value="">(select topic)</option>
              {data.subjects.flatMap((s) => s.units.flatMap((u) => u.topics)).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>
        <textarea
          rows={3}
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          placeholder="Write your notes in markdown..."
          className="w-full rounded border px-3 py-2 resize-none mt-3 h-24"
        />
        <button onClick={handleAddNote} className="mt-3 w-full rounded bg-brand px-4 py-2 text-white">
          Save note
        </button>
      </div>

      {/* Notes list */}
      <section className="rounded-lg p-4 border">
        <h3 className="font-medium mb-3">Notes</h3>
        {data.notes.length === 0 && <p className="text-muted-foreground">No notes yet</p>}
        <ul className="space-y-2">
          {data.notes.map((note) => {
            const subject = data.subjects.find((s) => s.id === note.subjectId);
            const topic = note.topicId
              ? data.subjects.flatMap((s) => s.units.flatMap((u) => u.topics)).find((t) => t.id === note.topicId)
              : undefined;
            return (
              <li key={note.id} className="p-2 rounded border">
                <div className="font-medium">{note.title}</div>
                <p className="text-xs text-muted-foreground">
                  {subject?.name ?? '—'} {topic?.name ? `- ${topic.name}` : ''}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Flashcard review mode */}
      {flashcards.length > 0 && (
        <section className="mt-6 rounded-lg p-4 border">
          <h3 className="font-medium mb-3">Flashcard review</h3>
          <div className="p-4 rounded border">
            {currentFlashcard ? (
              <>
                <h4 className="font-medium mb-2">{currentFlashcard.title}</h4>
                <p>{currentFlashcard.content}</p>
                <div className="mt-4 flex gap-2">
                  <button onClick={handlePrevFlashcard} className="flex-1 rounded border px-2 py-1 text-sm">
                    Prev
                  </button>
                  <button onClick={handleNextFlashcard} className="flex-1 rounded border px-2 py-1 text-sm">
                    Next
                  </button>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">No flashcards yet</p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
