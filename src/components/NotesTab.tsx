import { useState } from 'react';
import {
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import type { StudentNote } from '../types';

interface NotesTabProps {
  notes: StudentNote[];
  onSaveNote: (note: { id?: string; title: string; content: string; subject?: string }) => void;
  onDeleteNote: (id: string) => void;
}

function formatUpdatedTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function NotesTab({ notes, onSaveNote, onDeleteNote }: NotesTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState<boolean>(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setError('Please enter a note title.');
      return;
    }
    if (!trimmedContent) {
      setError('Please enter your note content.');
      return;
    }

    setError(null);
    onSaveNote({
      id: editingId ?? undefined,
      title: trimmedTitle,
      content: trimmedContent,
      subject: subject.trim() || undefined,
    });

    setEditingId(null);
    setTitle('');
    setSubject('');
    setContent('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  }

  function handleStartEdit(note: StudentNote) {
    setEditingId(note.id);
    setTitle(note.title);
    setSubject(note.subject || '');
    setContent(note.content);
    setError(null);
  }

  function handleCancelEdit() {
    setEditingId(null);
    setTitle('');
    setSubject('');
    setContent('');
    setError(null);
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredNotes = notes.filter((n) => {
    if (!normalizedQuery) return true;
    return (
      n.title.toLowerCase().includes(normalizedQuery) ||
      n.content.toLowerCase().includes(normalizedQuery) ||
      (n.subject && n.subject.toLowerCase().includes(normalizedQuery))
    );
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Add / Edit Note Form */}
      <aside className="lg:col-span-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                {editingId ? 'Edit Note' : 'Study Notes'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {editingId
                  ? 'Update your saved study note below.'
                  : 'Write down lecture summaries, key formulas, or revision notes.'}
              </p>
            </div>
            {justSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Saved</span>
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="note-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Note Title
              </label>
              <input
                id="note-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Binary Trees Traversal Summary"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="note-subject" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Subject <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                id="note-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Data Structures"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="note-content" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Note Content
              </label>
              <textarea
                id="note-content"
                rows={7}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Type your note content here..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 leading-relaxed resize-y focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs sm:text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2.5"
              >
                {error}
              </p>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{editingId ? 'Update Note' : 'Save Note'}</span>
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </aside>

      {/* Right Column: Saved Notes List */}
      <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Saved Notes
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'} stored locally
            </p>
          </div>

          {notes.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes..."
                aria-label="Search saved notes"
                className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          )}
        </div>

        {filteredNotes.length === 0 ? (
          <div className="py-12 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3.5">
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">
              {notes.length === 0 ? 'No notes saved yet' : 'No matching notes'}
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              {notes.length === 0
                ? 'Add a title and content on the left to save your first study note.'
                : 'Try a different keyword or clear the search filter.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
            {filteredNotes.map((note) => {
              const isEditingThis = editingId === note.id;
              return (
                <article
                  key={note.id}
                  className={`py-4 first:pt-3 last:pb-1 transition-colors ${
                    isEditingThis ? 'bg-blue-50/40 dark:bg-blue-950/30 -mx-2 px-2 rounded-xl' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white break-words">
                        {note.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {note.subject && (
                          <>
                            <span className="font-semibold text-blue-700 dark:text-blue-400">{note.subject}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>Updated {formatUpdatedTime(note.updatedAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(note)}
                        aria-label={`Edit ${note.title}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingId === note.id) handleCancelEdit();
                          onDeleteNote(note.id);
                        }}
                        aria-label={`Delete ${note.title}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                    {note.content}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
