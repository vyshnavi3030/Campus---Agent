import { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Pin,
  Plus,
  Megaphone,
} from 'lucide-react';
import type { CampusNotice, NoticeCategory } from '../types';

const NOTICE_CATEGORIES: Array<'All' | NoticeCategory> = [
  'All',
  'Academic',
  'Exam Cell',
  'Hostel & Bus',
  'Campus Life',
];

interface NoticeBoardSectionProps {
  notices: CampusNotice[];
  onTogglePin: (id: string) => void;
  onAddNotice: (notice: CampusNotice) => void;
}

export function NoticeBoardSection({
  notices,
  onTogglePin,
  onAddNotice,
}: NoticeBoardSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | NoticeCategory>('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showPostForm, setShowPostForm] = useState<boolean>(false);

  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<NoticeCategory>('Campus Life');
  const [newDept, setNewDept] = useState<string>('');
  const [newSummary, setNewSummary] = useState<string>('');

  function toggleExpand(id: string) {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handlePostSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;

    const created: CampusNotice = {
      id: `not-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      department: newDept.trim() || 'Student Council',
      dateLabel: 'Today',
      summary: newSummary.trim(),
      details: newSummary.trim(),
      pinned: false,
      urgent: false,
    };

    onAddNotice(created);
    setNewTitle('');
    setNewDept('');
    setNewSummary('');
    setShowPostForm(false);
  }

  const sorted = [...notices].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return 0;
  });

  const filtered = sorted.filter(
    (n) => categoryFilter === 'All' || n.category === categoryFilter
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Official Circulars & Updates
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5 tracking-tight">
              Campus Notice Board
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {notices.length} announcements · {notices.filter((n) => n.pinned).length} pinned
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPostForm((prev) => !prev)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{showPostForm ? 'Close Form' : 'Post Announcement'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto max-w-full">
          {NOTICE_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {showPostForm && (
          <form
            onSubmit={handlePostSubmit}
            className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Announcement title"
              aria-label="Announcement title"
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as NoticeCategory)}
                aria-label="Category"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Academic">Academic</option>
                <option value="Exam Cell">Exam Cell</option>
                <option value="Hostel & Bus">Hostel & Bus</option>
                <option value="Campus Life">Campus Life</option>
              </select>
              <input
                type="text"
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                placeholder="Department / Club"
                aria-label="Department"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <textarea
              rows={2}
              value={newSummary}
              onChange={(e) => setNewSummary(e.target.value)}
              placeholder="Write the notice details..."
              aria-label="Announcement details"
              className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={!newTitle.trim() || !newSummary.trim()}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 transition-colors"
              >
                Publish Notice
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Notices Stack */}
      <div className="space-y-3.5">
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center">
            <Megaphone className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No announcements in {categoryFilter}.
            </p>
          </div>
        ) : (
          filtered.map((notice) => {
            const isExpanded = Boolean(expandedIds[notice.id]);
            return (
              <article
                key={notice.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                      <span className="font-semibold text-blue-700 dark:text-blue-400">
                        {notice.category}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {notice.department}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {notice.dateLabel}
                      </span>
                      {notice.urgent && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Priority Circular</span>
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                      {notice.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {notice.summary}
                    </p>

                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {notice.details}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePin(notice.id)}
                    aria-label={notice.pinned ? 'Unpin notice' : 'Pin notice'}
                    className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
                      notice.pinned
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-blue-600'
                    }`}
                  >
                    <Pin className={`w-4 h-4 ${notice.pinned ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => toggleExpand(notice.id)}
                    className="min-h-[38px] inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    <span>{isExpanded ? 'Hide circular details' : 'Read full circular'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
