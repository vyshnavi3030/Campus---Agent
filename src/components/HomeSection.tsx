import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  CalendarRange,
  Check,
  ClipboardCheck,
  FileText,
  MapPin,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { HERO_CAMPUS_IMAGE } from '../data/campusData';
import type {
  CampusEvent,
  CampusNotice,
  LostFoundItem,
  MainSection,
  StudySubTab,
} from '../types';
import { CampusMapBusSection } from './CampusMapBusSection';

interface HomeSectionProps {
  events: CampusEvent[];
  notices: CampusNotice[];
  lostFoundItems: LostFoundItem[];
  pendingRemindersCount: number;
  notesCount: number;
  onNavigateSection: (section: MainSection) => void;
  onOpenStudyTool: (subTab: StudySubTab) => void;
  onToggleJoinEvent: (eventId: string) => void;
}

export function HomeSection({
  events,
  notices,
  lostFoundItems,
  pendingRemindersCount,
  notesCount,
  onNavigateSection,
  onOpenStudyTool,
  onToggleJoinEvent,
}: HomeSectionProps) {
  const [heroImgBroken, setHeroImgBroken] = useState(false);
  const [brokenEventImgs, setBrokenEventImgs] = useState<Record<string, boolean>>({});

  const featuredEvents = events.slice(0, 2);
  const topNotices = notices.slice(0, 3);
  const openLostFoundCount = lostFoundItems.filter((i) => !i.resolved).length;

  const studyTools: Array<{
    id: StudySubTab;
    title: string;
    subtitle: string;
    icon: typeof MessageSquareText;
    iconBg: string;
  }> = [
    {
      id: 'doubt',
      title: 'Ask Doubt',
      subtitle: 'Instant step-by-step AI explanations',
      icon: MessageSquareText,
      iconBg: 'bg-blue-600 text-white',
    },
    {
      id: 'plan',
      title: 'Study Plan',
      subtitle: 'Daily exam schedule generator',
      icon: CalendarRange,
      iconBg: 'bg-indigo-600 text-white',
    },
    {
      id: 'reminders',
      title: 'Reminders',
      subtitle: `${pendingRemindersCount} active deadline${pendingRemindersCount === 1 ? '' : 's'}`,
      icon: Bell,
      iconBg: 'bg-amber-500 text-white',
    },
    {
      id: 'notes',
      title: 'Notes',
      subtitle: `${notesCount} saved study note${notesCount === 1 ? '' : 's'}`,
      icon: FileText,
      iconBg: 'bg-emerald-600 text-white',
    },
    {
      id: 'quiz',
      title: 'DS Quiz',
      subtitle: '3 quick practice MCQs',
      icon: ClipboardCheck,
      iconBg: 'bg-cyan-600 text-white',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Split Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 tracking-wide">
              Spring & Winter Term Hub
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white mt-2 tracking-tight leading-tight text-balance">
              Your smart campus hub and AI study partner.
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 mt-3 leading-relaxed max-w-xl">
              Discover campus events, check shuttle bus timings, track lost items, read official circulars, and get instant answers to study doubts in one place.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenStudyTool('doubt')}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                <span>Ask AI Study Buddy</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateSection('events')}
                className="min-h-[46px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:border-blue-300 dark:hover:border-blue-600 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Browse Events</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Live Real Metrics Strip */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-4">
            <div>
              <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {events.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Upcoming events
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {openLostFoundCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Lost & found open
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {pendingRemindersCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Study deadlines
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[220px] sm:min-h-[280px] bg-gradient-to-br from-blue-600 to-indigo-700">
          {!heroImgBroken ? (
            <img
              src={HERO_CAMPUS_IMAGE}
              alt="University campus quadrangle with academic buildings and walkways"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgBroken(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white p-8 text-center">
              <Sparkles className="w-10 h-10 mb-2 opacity-90" aria-hidden="true" />
              <span className="text-base font-semibold">Campus Quad</span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent"
          />
          <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-white text-xs font-medium">
            <span>Central Campus Quad · Open Daily</span>
            <a
              href="#campus-map-bus"
              className="underline underline-offset-4 hover:text-blue-200 transition-colors"
            >
              Jump to Map & Bus
            </a>
          </div>
        </div>
      </section>

      {/* AI Study Buddy Quick Launchers */}
      <section aria-labelledby="study-tools-heading">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              AI Academic Toolkit
            </p>
            <h2
              id="study-tools-heading"
              className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5 tracking-tight"
            >
              Study Buddy Tools
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenStudyTool('doubt')}
            className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Open Study Hub</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {studyTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenStudyTool(tool.id)}
                className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-blue-300 dark:hover:border-blue-600 hover:-translate-y-0.5 transition-all shadow-xs flex flex-col justify-between gap-3 min-h-[116px]"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tool.iconBg}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {tool.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {tool.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Events & Notice Board Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Featured Events (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Featured Events
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('events')}
              className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 inline-flex items-center gap-1"
            >
              <span>All events</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuredEvents.map((evt) => {
              const broken = Boolean(brokenEventImgs[evt.id]);
              return (
                <article
                  key={evt.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] w-full bg-gradient-to-br from-blue-600 to-indigo-700 overflow-hidden">
                      {!broken ? (
                        <img
                          src={evt.image}
                          alt={evt.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenEventImgs((prev) => ({ ...prev, [evt.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white text-xs font-semibold p-4">
                          {evt.title}
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-blue-600 dark:text-blue-400 font-semibold tabular-nums">
                        {evt.category} · {evt.dateLabel}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                        {evt.title}
                      </h3>
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{evt.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {evt.attendees} going
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleJoinEvent(evt.id)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1 ${
                        evt.joined
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {evt.joined ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Joined</span>
                        </>
                      ) : (
                        <span>Join</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Latest Notice Board Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Notice Board
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('notices')}
              className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 inline-flex items-center gap-1"
            >
              <span>All notices</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 shadow-xs">
            {topNotices.map((notice) => (
              <button
                key={notice.id}
                type="button"
                onClick={() => onNavigateSection('notices')}
                className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
              >
                <div className="flex items-center gap-2 text-xs tabular-nums">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {notice.category}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" aria-hidden="true" />
                    {notice.dateLabel}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                  {notice.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                  {notice.summary}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Campus Map & Bus Timings Section */}
      <CampusMapBusSection />
    </div>
  );
}
