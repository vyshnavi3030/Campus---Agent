import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BellRing,
  CalendarDays,
  CalendarRange,
  Check,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Home,
  MapPin,
  Megaphone,
  MessageSquareText,
  Moon,
  PackageSearch,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type {
  CampusEvent,
  CampusNotice,
  DeadlineReminder,
  DoubtMessage,
  LostFoundItem,
  MainSection,
  StudentNote,
  StudyPlan,
  StudySubTab,
} from './types';
import {
  BUS_ROUTES,
  CAMPUS_BUILDINGS,
  INITIAL_EVENTS,
  INITIAL_LOST_FOUND,
  INITIAL_NOTICES,
} from './data/campusData';
import { HomeSection } from './components/HomeSection';
import { EventsSection } from './components/EventsSection';
import { LostFoundSection } from './components/LostFoundSection';
import { NoticeBoardSection } from './components/NoticeBoardSection';
import { AskDoubtTab } from './components/AskDoubtTab';
import { StudyPlanTab } from './components/StudyPlanTab';
import { RemindersTab } from './components/RemindersTab';
import { NotesTab } from './components/NotesTab';
import { QuizTab } from './components/QuizTab';
import { formatDueDateTime, playReminderChime } from './utils/reminders';

const STORAGE_KEYS = {
  theme: 'campus_agent_theme_v1',
  messages: 'campus_agent_messages_v1',
  bookmarks: 'campus_agent_bookmarks_v1',
  plans: 'campus_agent_plans_v1',
  activePlanId: 'campus_agent_active_plan_v1',
  reminders: 'campus_agent_reminders_v1',
  notes: 'campus_agent_notes_v1',
  events: 'campus_agent_events_v1',
  lostFound: 'campus_agent_lost_found_v1',
  notices: 'campus_agent_notices_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface SearchHit {
  id: string;
  label: string;
  meta: string;
  section: MainSection;
  studySubTab?: StudySubTab;
  anchorId?: string;
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  const [section, setSection] = useState<MainSection>('home');
  const [studySubTab, setStudySubTab] = useState<StudySubTab>('doubt');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [queuedDoubtPrompt, setQueuedDoubtPrompt] = useState<{
    id: string;
    text: string;
  } | null>(null);

  // Study Buddy states
  const [messages, setMessages] = useState<DoubtMessage[]>(() =>
    readStorage<DoubtMessage[]>(STORAGE_KEYS.messages, [])
  );
  const [bookmarks, setBookmarks] = useState<DoubtMessage[]>(() =>
    readStorage<DoubtMessage[]>(STORAGE_KEYS.bookmarks, [])
  );
  const [plans, setPlans] = useState<StudyPlan[]>(() =>
    readStorage<StudyPlan[]>(STORAGE_KEYS.plans, [])
  );
  const [activePlanId, setActivePlanId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.activePlanId, null)
  );
  const [reminders, setReminders] = useState<DeadlineReminder[]>(() =>
    readStorage<DeadlineReminder[]>(STORAGE_KEYS.reminders, [])
  );
  const [notes, setNotes] = useState<StudentNote[]>(() =>
    readStorage<StudentNote[]>(STORAGE_KEYS.notes, [])
  );

  // Campus Portal states
  const [events, setEvents] = useState<CampusEvent[]>(() =>
    readStorage<CampusEvent[]>(STORAGE_KEYS.events, INITIAL_EVENTS)
  );
  const [lostFoundItems, setLostFoundItems] = useState<LostFoundItem[]>(() =>
    readStorage<LostFoundItem[]>(STORAGE_KEYS.lostFound, INITIAL_LOST_FOUND)
  );
  const [notices, setNotices] = useState<CampusNotice[]>(() =>
    readStorage<CampusNotice[]>(STORAGE_KEYS.notices, INITIAL_NOTICES)
  );

  const [activeAlerts, setActiveAlerts] = useState<DeadlineReminder[]>([]);
  const reminderTitleRef = useRef<HTMLInputElement | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  // Close search dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Persist states
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
    } catch {
      // Ignore
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
    } catch {
      // Ignore
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.plans, JSON.stringify(plans));
    } catch {
      // Ignore
    }
  }, [plans]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activePlanId, JSON.stringify(activePlanId));
    } catch {
      // Ignore
    }
  }, [activePlanId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminders));
    } catch {
      // Ignore
    }
  }, [reminders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {
      // Ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
    } catch {
      // Ignore
    }
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lostFound, JSON.stringify(lostFoundItems));
    } catch {
      // Ignore
    }
  }, [lostFoundItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notices, JSON.stringify(notices));
    } catch {
      // Ignore
    }
  }, [notices]);

  // Real-time deadline reminder watcher
  useEffect(() => {
    function checkDueReminders() {
      const now = Date.now();
      const newlyTriggered: DeadlineReminder[] = [];

      setReminders((prev) => {
        let changed = false;
        const updated = prev.map((rem) => {
          if (rem.completed || rem.notified) return rem;
          const dueMs = new Date(rem.dueAt).getTime();
          if (Number.isNaN(dueMs)) return rem;
          const triggerMs = dueMs - rem.leadMinutes * 60000;
          if (now >= triggerMs) {
            changed = true;
            const triggeredRem = { ...rem, notified: true };
            newlyTriggered.push(triggeredRem);
            return triggeredRem;
          }
          return rem;
        });
        return changed ? updated : prev;
      });

      if (newlyTriggered.length > 0) {
        playReminderChime();
        setActiveAlerts((prev) => [...newlyTriggered, ...prev]);

        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          newlyTriggered.forEach((rem) => {
            new Notification(`Deadline Reminder: ${rem.title}`, {
              body: `${rem.subject} · Due ${formatDueDateTime(rem.dueAt)}`,
            });
          });
        }
      }
    }

    checkDueReminders();
    const interval = setInterval(checkDueReminders, 15000);
    return () => clearInterval(interval);
  }, []);

  // Handlers
  function openStudyTool(sub: StudySubTab) {
    setSection('study');
    setStudySubTab(sub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function jumpToMapAndBus() {
    setSection('home');
    setTimeout(() => {
      document
        .getElementById('campus-map-bus')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  function handleToggleJoinEvent(id: string) {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== id) return evt;
        const nextJoined = !evt.joined;
        return {
          ...evt,
          joined: nextJoined,
          attendees: nextJoined ? evt.attendees + 1 : Math.max(0, evt.attendees - 1),
        };
      })
    );
  }

  function handleAddLostFound(item: LostFoundItem) {
    setLostFoundItems((prev) => [item, ...prev]);
  }

  function handleToggleLostFoundResolved(id: string) {
    setLostFoundItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, resolved: !i.resolved } : i))
    );
  }

  function handleDeleteLostFound(id: string) {
    setLostFoundItems((prev) => prev.filter((i) => i.id !== id));
  }

  function handleToggleNoticePin(id: string) {
    setNotices((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  }

  function handleAddNotice(notice: CampusNotice) {
    setNotices((prev) => [notice, ...prev]);
  }

  function handleToggleBookmark(msg: DoubtMessage) {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.id === msg.id);
      if (exists) return prev.filter((b) => b.id !== msg.id);
      return [msg, ...prev];
    });
  }

  function handleCreatePlan(plan: StudyPlan) {
    setPlans((prev) => [plan, ...prev]);
    setActivePlanId(plan.id);
  }

  function handleToggleDayComplete(planId: string, dayNumber: number) {
    setPlans((prev) =>
      prev.map((plan) => {
        if (plan.id !== planId) return plan;
        return {
          ...plan,
          days: plan.days.map((d) =>
            d.dayNumber === dayNumber ? { ...d, completed: !d.completed } : d
          ),
        };
      })
    );
  }

  function handleDeletePlan(planId: string) {
    setPlans((prev) => {
      const next = prev.filter((p) => p.id !== planId);
      if (activePlanId === planId) {
        setActivePlanId(next[0]?.id ?? null);
      }
      return next;
    });
  }

  function handleAddReminder(reminder: DeadlineReminder) {
    setReminders((prev) => [reminder, ...prev]);
  }

  function handleToggleReminder(id: string) {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
    setActiveAlerts((prev) => prev.filter((a) => a.id !== id));
  }

  function handleDeleteReminder(id: string) {
    setReminders((prev) => prev.filter((r) => r.id !== id));
    setActiveAlerts((prev) => prev.filter((a) => a.id !== id));
  }

  function handleSaveNote(input: {
    id?: string;
    title: string;
    content: string;
    subject?: string;
  }) {
    const nowIso = new Date().toISOString();
    if (input.id) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === input.id
            ? {
                ...n,
                title: input.title,
                content: input.content,
                subject: input.subject,
                updatedAt: nowIso,
              }
            : n
        )
      );
      return;
    }

    const created: StudentNote = {
      id: `note-${Date.now()}`,
      title: input.title,
      content: input.content,
      subject: input.subject,
      updatedAt: nowIso,
    };
    setNotes((prev) => [created, ...prev]);
  }

  function handleDeleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }

  // Smart Search Indexing
  const q = searchQuery.trim().toLowerCase();
  const searchHits: SearchHit[] = q
    ? [
        ...events
          .filter(
            (e) =>
              e.title.toLowerCase().includes(q) ||
              e.category.toLowerCase().includes(q) ||
              e.location.toLowerCase().includes(q)
          )
          .map((e) => ({
            id: e.id,
            label: e.title,
            meta: `Event · ${e.dateLabel}`,
            section: 'events' as MainSection,
          })),
        ...notices
          .filter(
            (n) =>
              n.title.toLowerCase().includes(q) ||
              n.category.toLowerCase().includes(q) ||
              n.summary.toLowerCase().includes(q)
          )
          .map((n) => ({
            id: n.id,
            label: n.title,
            meta: `Notice · ${n.category}`,
            section: 'notices' as MainSection,
          })),
        ...lostFoundItems
          .filter(
            (l) =>
              l.title.toLowerCase().includes(q) ||
              l.location.toLowerCase().includes(q)
          )
          .map((l) => ({
            id: l.id,
            label: l.title,
            meta: `Lost & Found · ${l.location}`,
            section: 'lostfound' as MainSection,
          })),
        ...CAMPUS_BUILDINGS.filter(
          (b) =>
            b.name.toLowerCase().includes(q) ||
            b.code.toLowerCase().includes(q) ||
            b.highlights.some((h) => h.toLowerCase().includes(q))
        ).map((b) => ({
          id: b.id,
          label: `${b.name} (${b.code})`,
          meta: `Campus Map · ${b.zone}`,
          section: 'home' as MainSection,
          anchorId: 'campus-map-bus',
        })),
        ...BUS_ROUTES.filter(
          (r) =>
            r.code.toLowerCase().includes(q) ||
            r.name.toLowerCase().includes(q) ||
            r.stops.some((s) => s.toLowerCase().includes(q))
        ).map((r) => ({
          id: r.id,
          label: `${r.code} — ${r.name}`,
          meta: `Bus Timings · Every ${r.frequencyMinutes}m`,
          section: 'home' as MainSection,
          anchorId: 'campus-map-bus',
        })),
        ...notes
          .filter(
            (n) =>
              n.title.toLowerCase().includes(q) ||
              n.content.toLowerCase().includes(q)
          )
          .map((n) => ({
            id: n.id,
            label: n.title,
            meta: 'Saved Note',
            section: 'study' as MainSection,
            studySubTab: 'notes' as StudySubTab,
          })),
      ].slice(0, 6)
    : [];

  function handleSelectSearchHit(hit: SearchHit) {
    setSection(hit.section);
    if (hit.studySubTab) {
      setStudySubTab(hit.studySubTab);
    }
    setSearchFocused(false);
    setSearchQuery('');
    if (hit.anchorId) {
      setTimeout(() => {
        document
          .getElementById(hit.anchorId!)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }
  }

  function handleSearchAskAI() {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setQueuedDoubtPrompt({ id: `sq-${Date.now()}`, text: trimmed });
    setSection('study');
    setStudySubTab('doubt');
    setSearchFocused(false);
    setSearchQuery('');
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchHits.length > 0) {
      handleSelectSearchHit(searchHits[0]);
    } else if (searchQuery.trim()) {
      handleSearchAskAI();
    }
  }

  const pendingRemindersCount = reminders.filter((r) => !r.completed).length;

  const desktopNavItems: Array<{
    id: string;
    label: string;
    active: boolean;
    onClick: () => void;
    icon: typeof Home;
  }> = [
    {
      id: 'home',
      label: 'Home',
      active: section === 'home',
      onClick: () => setSection('home'),
      icon: Home,
    },
    {
      id: 'events',
      label: 'Events',
      active: section === 'events',
      onClick: () => setSection('events'),
      icon: CalendarDays,
    },
    {
      id: 'lostfound',
      label: 'Lost & Found',
      active: section === 'lostfound',
      onClick: () => setSection('lostfound'),
      icon: PackageSearch,
    },
    {
      id: 'notices',
      label: 'Notice Board',
      active: section === 'notices',
      onClick: () => setSection('notices'),
      icon: Megaphone,
    },
    {
      id: 'mapbus',
      label: 'Map & Bus',
      active: false,
      onClick: jumpToMapAndBus,
      icon: MapPin,
    },
    {
      id: 'study',
      label: 'Study Hub',
      active: section === 'study',
      onClick: () => setSection('study'),
      icon: GraduationCap,
    },
  ];

  const mobileBottomNav: Array<{
    id: MainSection;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'events', label: 'Events', icon: CalendarDays },
    { id: 'study', label: 'Study Hub', icon: GraduationCap },
    { id: 'lostfound', label: 'Lost/Found', icon: PackageSearch },
    { id: 'notices', label: 'Notices', icon: Megaphone },
  ];

  const studySubTabs: Array<{
    id: StudySubTab;
    label: string;
    icon: typeof MessageSquareText;
  }> = [
    { id: 'doubt', label: 'Ask Doubt', icon: MessageSquareText },
    { id: 'plan', label: 'Study Plan', icon: CalendarRange },
    { id: 'reminders', label: 'Reminders', icon: Bell },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'quiz', label: 'DS Quiz', icon: ClipboardCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* 1. Gradient Header with Campus Agent Logo, Tagline, Smart Search & Dark Mode Toggle */}
      <header className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 dark:from-slate-900 dark:via-blue-950 dark:to-indigo-950 text-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5 md:gap-6">
          {/* Logo & Tagline + Mobile Right Controls */}
          <div className="flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSection('home')}
              className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-xl py-0.5"
            >
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-xs">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 28 28"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6.5 8.5C6.5 7.67157 7.17157 7 8 7H13.2V21H8C7.17157 21 6.5 20.3284 6.5 19.5V8.5Z"
                    fill="white"
                  />
                  <path
                    d="M14.8 7H20C20.8284 7 21.5 7.67157 21.5 8.5V19.5C21.5 20.3284 20.8284 21 20 21H14.8V7Z"
                    fill="#93C5FD"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="font-display text-lg sm:text-xl font-bold tracking-tight text-white leading-tight whitespace-nowrap">
                  Campus Agent
                </div>
                <div className="text-[11px] sm:text-xs text-blue-100/95 leading-tight truncate">
                  Smart Campus &amp; AI Study Companion
                </div>
              </div>
            </button>

            {/* Mobile Dark Mode Toggle */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="min-h-[42px] min-w-[42px] rounded-xl bg-white/15 border border-white/20 text-white hover:bg-white/25 transition-colors flex items-center justify-center"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Smart Search Bar on Top */}
          <div ref={searchContainerRef} className="relative flex-1 max-w-xl w-full">
            <form onSubmit={handleSearchSubmit}>
              <div className="relative flex items-center">
                <Search
                  className="w-4 h-4 text-blue-100 absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search events, notices, bus timings, or ask AI..."
                  aria-label="Smart campus search"
                  className="w-full min-h-[44px] rounded-xl bg-white/15 hover:bg-white/20 focus:bg-white text-white focus:text-slate-900 placeholder:text-blue-100/90 focus:placeholder:text-slate-400 border border-white/25 pl-10 pr-4 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-white/80"
                />
              </div>
            </form>

            {/* Smart Search Instant Results Dropdown */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl overflow-hidden z-50 text-slate-900 dark:text-slate-100">
                {searchHits.length > 0 && (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                    {searchHits.map((hit) => (
                      <li key={`${hit.section}-${hit.id}`}>
                        <button
                          type="button"
                          onClick={() => handleSelectSearchHit(hit)}
                          className="w-full text-left px-4 py-3 hover:bg-blue-50/70 dark:hover:bg-slate-800 transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">
                              {hit.label}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {hit.meta}
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  type="button"
                  onClick={handleSearchAskAI}
                  className="w-full text-left px-4 py-3 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border-t border-blue-100 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    Ask AI Study Buddy: &ldquo;{searchQuery.trim()}&rdquo;
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Desktop Right Controls: Dark Mode Toggle + Quick Study Buddy CTA */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[42px] min-w-[42px] rounded-xl bg-white/15 border border-white/20 text-white hover:bg-white/25 transition-colors flex items-center justify-center"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => openStudyTool('doubt')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs"
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>AI Study Hub</span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Sticky Sub-Navigation Bar */}
      <nav
        aria-label="Campus sections"
        className="hidden md:block sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 overflow-x-auto">
            {desktopNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`relative h-12 px-1 inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    item.active
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'study' && pendingRemindersCount > 0 && (
                    <span className="text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                      ({pendingRemindersCount})
                    </span>
                  )}
                  {item.active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12">
        {/* Live Deadline Reminder Alert Banner */}
        {activeAlerts.length > 0 && (
          <div className="mb-5 space-y-2">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                role="status"
                className="bg-blue-600 text-white rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <BellRing className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                  <div className="text-sm">
                    <span className="font-semibold">Reminder: {alert.title}</span>
                    <span className="text-blue-100 ml-2 tabular-nums">
                      {alert.subject} · Due {formatDueDateTime(alert.dueAt)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleReminder(alert.id)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white text-blue-700 text-xs font-semibold hover:bg-blue-50 transition-colors inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mark done</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveAlerts((prev) => prev.filter((a) => a.id !== alert.id))
                    }
                    aria-label="Dismiss reminder alert"
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-blue-100 hover:bg-blue-700 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={section === 'study' ? `study-${studySubTab}` : section}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {section === 'home' && (
              <HomeSection
                events={events}
                notices={notices}
                lostFoundItems={lostFoundItems}
                pendingRemindersCount={pendingRemindersCount}
                notesCount={notes.length}
                onNavigateSection={setSection}
                onOpenStudyTool={openStudyTool}
                onToggleJoinEvent={handleToggleJoinEvent}
              />
            )}

            {section === 'events' && (
              <EventsSection
                events={events}
                onToggleJoin={handleToggleJoinEvent}
              />
            )}

            {section === 'lostfound' && (
              <LostFoundSection
                items={lostFoundItems}
                onAddItem={handleAddLostFound}
                onToggleResolved={handleToggleLostFoundResolved}
                onDeleteItem={handleDeleteLostFound}
              />
            )}

            {section === 'notices' && (
              <NoticeBoardSection
                notices={notices}
                onTogglePin={handleToggleNoticePin}
                onAddNotice={handleAddNotice}
              />
            )}

            {section === 'study' && (
              <div className="space-y-5">
                {/* Study Hub Sub-Tab Switcher (All 5 Existing Study Buddy Features) */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-xs flex items-center gap-1.5 overflow-x-auto">
                  {studySubTabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = studySubTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStudySubTab(tab.id)}
                        className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                        <span>{tab.label}</span>
                        {tab.id === 'reminders' && pendingRemindersCount > 0 && (
                          <span className="text-[11px] opacity-90 tabular-nums">
                            ({pendingRemindersCount})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {studySubTab === 'doubt' && (
                  <AskDoubtTab
                    messages={messages}
                    setMessages={setMessages}
                    bookmarks={bookmarks}
                    onToggleBookmark={handleToggleBookmark}
                    queuedPrompt={queuedDoubtPrompt}
                    onClearQueuedPrompt={() => setQueuedDoubtPrompt(null)}
                  />
                )}

                {studySubTab === 'plan' && (
                  <StudyPlanTab
                    plans={plans}
                    activePlanId={activePlanId}
                    onSelectPlan={setActivePlanId}
                    onCreatePlan={handleCreatePlan}
                    onToggleDayComplete={handleToggleDayComplete}
                    onDeletePlan={handleDeletePlan}
                  />
                )}

                {studySubTab === 'reminders' && (
                  <RemindersTab
                    reminders={reminders}
                    onAddReminder={handleAddReminder}
                    onToggleReminder={handleToggleReminder}
                    onDeleteReminder={handleDeleteReminder}
                    titleInputRef={reminderTitleRef}
                  />
                )}

                {studySubTab === 'notes' && (
                  <NotesTab
                    notes={notes}
                    onSaveNote={handleSaveNote}
                    onDeleteNote={handleDeleteNote}
                  />
                )}

                {studySubTab === 'quiz' && <QuizTab />}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Fixed Bottom App Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
      >
        <div className="grid grid-cols-5 h-full max-w-lg mx-auto">
          {mobileBottomNav.map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSection(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`min-h-[44px] px-0.5 flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
