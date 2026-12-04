import { useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  MapPin,
  Users,
  Sparkles,
} from 'lucide-react';
import type { CampusEvent, EventCategory } from '../types';

const CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Tech',
  'Academic',
  'Cultural',
  'Career',
];

interface EventsSectionProps {
  events: CampusEvent[];
  onToggleJoin: (id: string) => void;
}

export function EventsSection({ events, onToggleJoin }: EventsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | EventCategory>('All');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filtered = events.filter(
    (evt) => selectedCategory === 'All' || evt.category === selectedCategory
  );

  const joinedCount = events.filter((e) => e.joined).length;

  return (
    <div className="space-y-6">
      {/* Header & Category Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Student Life & Clubs
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5 tracking-tight">
            Upcoming Campus Events
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {events.length} upcoming events · {joinedCount} joined by you
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto max-w-full">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((evt) => {
          const isBroken = Boolean(brokenImages[evt.id]);
          const spotsLeft = Math.max(0, evt.capacity - evt.attendees);

          return (
            <article
              key={evt.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                {/* Event Photo */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700">
                  {!isBroken ? (
                    <img
                      src={evt.image}
                      alt={evt.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [evt.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center">
                      <Sparkles className="w-8 h-8 mb-2 opacity-90" aria-hidden="true" />
                      <span className="text-sm font-semibold">{evt.title}</span>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-white text-xs font-medium tabular-nums">
                    <span>{evt.category} · {evt.organizer}</span>
                    <span>{evt.dateLabel}</span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 sm:p-6">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                    {evt.title}
                  </h2>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      {evt.dateLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      {evt.timeLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      {evt.location}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {evt.description}
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <Users className="w-4 h-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                  <span>
                    <strong className="text-slate-800 dark:text-slate-200">{evt.attendees}</strong> going · {spotsLeft} spots left
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleJoin(evt.id)}
                  className={`min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                    evt.joined
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {evt.joined ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Joined</span>
                    </>
                  ) : (
                    <span>Join Event</span>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
