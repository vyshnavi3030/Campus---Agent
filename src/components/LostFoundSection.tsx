import { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  PackageSearch,
  Plus,
  Trash2,
  Mail,
} from 'lucide-react';
import type { LostFoundItem, LostFoundType } from '../types';

interface LostFoundSectionProps {
  items: LostFoundItem[];
  onAddItem: (item: LostFoundItem) => void;
  onToggleResolved: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

export function LostFoundSection({
  items,
  onAddItem,
  onToggleResolved,
  onDeleteItem,
}: LostFoundSectionProps) {
  const [filter, setFilter] = useState<'all' | LostFoundType>('all');
  const [type, setType] = useState<LostFoundType>('lost');
  const [title, setTitle] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter the item name.');
      return;
    }
    if (!location.trim()) {
      setError('Please enter where it was lost or found.');
      return;
    }

    setError(null);
    const created: LostFoundItem = {
      id: `lf-${Date.now()}`,
      type,
      title: title.trim(),
      location: location.trim(),
      dateLabel: 'Just now',
      description:
        description.trim() || 'Reach out via the contact details below to verify.',
      contact: contact.trim() || 'Student Help Desk',
      resolved: false,
      createdAt: new Date().toISOString(),
    };

    onAddItem(created);
    setTitle('');
    setLocation('');
    setContact('');
    setDescription('');
  }

  const filtered = items.filter((item) => filter === 'all' || item.type === filter);
  const openCount = items.filter((i) => !i.resolved).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Form: Report Lost or Found Item */}
      <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          Campus Help Desk
        </p>
        <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
          Report Lost or Found
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Post missing items or items turned in so owners can recover them quickly.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(['lost', 'found'] as LostFoundType[]).map((kind) => {
              const active = type === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setType(kind)}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold capitalize transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  I {kind} an item
                </button>
              );
            })}
          </div>

          <div>
            <label htmlFor="lf-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Item Name
            </label>
            <input
              id="lf-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Black AirPods Case"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label htmlFor="lf-location" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Location
            </label>
            <input
              id="lf-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Central Library 1st Floor"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label htmlFor="lf-contact" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Contact / Pickup Point
            </label>
            <input
              id="lf-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g., Security Desk or email"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label htmlFor="lf-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Details <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="lf-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Color, sticker, or distinguishing marks..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs sm:text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Post to Lost & Found</span>
          </button>
        </form>
      </aside>

      {/* Right Column: Items Feed */}
      <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Lost & Found Board
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {openCount} active {openCount === 1 ? 'report' : 'reports'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start sm:self-auto">
            {(['all', 'lost', 'found'] as const).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3.5">
              <PackageSearch className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              No items in this view
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Report a lost or found item on the left to notify students.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
            {filtered.map((item) => (
              <article key={item.id} className="py-4 first:pt-3 last:pb-1">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                      <span
                        className={`font-semibold ${
                          item.type === 'lost'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-blue-700 dark:text-blue-400'
                        }`}
                      >
                        {item.type === 'lost' ? 'Lost Item' : 'Found Item'}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {item.dateLabel}
                      </span>
                      {item.resolved && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                            Claimed / Resolved
                          </span>
                        </>
                      )}
                    </div>

                    <h3
                      className={`text-base font-bold mt-1 ${
                        item.resolved
                          ? 'text-slate-400 dark:text-slate-500 line-through'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {item.title}
                    </h3>

                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                        {item.location}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                        {item.contact}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleResolved(item.id)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        item.resolved
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.resolved ? 'Resolved' : 'Mark Claimed'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
