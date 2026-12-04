import { useState, useEffect } from 'react';
import {
  Bell,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  AlertTriangle,
  Volume2,
} from 'lucide-react';
import type { DeadlineReminder, ReminderPriority } from '../types';
import {
  formatDueDateTime,
  formatLeadTime,
  getDeadlineStatus,
  playReminderChime,
} from '../utils/reminders';

function getTomorrowDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

type FilterView = 'all' | 'upcoming' | 'overdue' | 'completed';

interface RemindersTabProps {
  reminders: DeadlineReminder[];
  onAddReminder: (reminder: DeadlineReminder) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  titleInputRef?: React.RefObject<HTMLInputElement | null>;
}

export function RemindersTab({
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  titleInputRef,
}: RemindersTabProps) {
  const [title, setTitle] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>(getTomorrowDate());
  const [dueTime, setDueTime] = useState<string>('17:00');
  const [leadMinutes, setLeadMinutes] = useState<number>(60);
  const [priority, setPriority] = useState<ReminderPriority>('medium');
  const [formError, setFormError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterView>('all');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  async function handleRequestNotifications() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        playReminderChime();
        new Notification('Campus Agent Reminders Enabled', {
          body: 'You will receive alerts before your study deadlines.',
        });
      }
    } catch {
      // Ignore permission rejection
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a deadline or assignment title.');
      return;
    }
    if (!dueDate || !dueTime) {
      setFormError('Please select a due date and time.');
      return;
    }

    const combined = new Date(`${dueDate}T${dueTime}:00`);
    if (Number.isNaN(combined.getTime())) {
      setFormError('Invalid date or time selected.');
      return;
    }

    setFormError(null);
    const newReminder: DeadlineReminder = {
      id: `rem-${Date.now()}`,
      title: title.trim(),
      subject: subject.trim() || 'General',
      dueAt: combined.toISOString(),
      leadMinutes,
      priority,
      completed: false,
      notified: false,
      createdAt: new Date().toISOString(),
    };

    onAddReminder(newReminder);
    setTitle('');
    setSubject('');
  }

  const enriched = reminders.map((r) => ({
    reminder: r,
    status: getDeadlineStatus(r, nowMs),
  }));

  const sorted = [...enriched].sort((a, b) => {
    if (a.reminder.completed !== b.reminder.completed) {
      return a.reminder.completed ? 1 : -1;
    }
    return new Date(a.reminder.dueAt).getTime() - new Date(b.reminder.dueAt).getTime();
  });

  const filtered = sorted.filter(({ status }) => {
    if (filter === 'upcoming') {
      return status.state === 'upcoming' || status.state === 'soon' || status.state === 'urgent';
    }
    if (filter === 'overdue') {
      return status.state === 'overdue';
    }
    if (filter === 'completed') {
      return status.state === 'completed';
    }
    return true;
  });

  const activeCount = enriched.filter((x) => !x.reminder.completed).length;
  const overdueCount = enriched.filter((x) => x.status.state === 'overdue').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Add Deadline Form & Notification Permission */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Add Deadline
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track exams, assignments, and lab submissions with live countdowns.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="rem-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Deadline Title
              </label>
              <input
                ref={titleInputRef}
                id="rem-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Physics Lab Report #3"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="rem-subject" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Subject / Course
              </label>
              <input
                id="rem-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., PHYS 101"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rem-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Due Date
                </label>
                <input
                  id="rem-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label htmlFor="rem-time" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Due Time
                </label>
                <input
                  id="rem-time"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rem-lead" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Remind Me
              </label>
              <select
                id="rem-lead"
                value={leadMinutes}
                onChange={(e) => setLeadMinutes(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value={0}>At due time</option>
                <option value={15}>15 minutes before</option>
                <option value={60}>1 hour before</option>
                <option value={1440}>1 day before</option>
              </select>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Priority</span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {(['normal', 'medium', 'high'] as ReminderPriority[]).map((level) => {
                  const selected = priority === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriority(level)}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold capitalize transition-colors ${
                        selected
                          ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-xs sm:text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2.5">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Save Reminder</span>
            </button>
          </form>
        </div>

        {/* Alert Preferences Card */}
        <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 rounded-3xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-blue-100 dark:border-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Deadline Alerts</h3>
              {notificationPermission === 'granted' ? (
                <div className="mt-1 space-y-2.5">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Browser alerts and in-app chimes are active when this tab is open.
                  </p>
                  <button
                    type="button"
                    onClick={playReminderChime}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-100/50 transition-colors inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Test alert chime</span>
                  </button>
                </div>
              ) : notificationPermission === 'denied' ? (
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Browser notifications are blocked. You will still see live in-app deadline banners here.
                </p>
              ) : notificationPermission === 'unsupported' ? (
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  In-app alert banners and chimes are enabled for active deadlines.
                </p>
              ) : (
                <div className="mt-1 space-y-2.5">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Allow browser notifications so you never miss a submission window.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleRequestNotifications()}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Enable Browser Alerts
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Right Column: Deadlines List */}
      <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Upcoming Deadlines
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {activeCount} active
              {overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start sm:self-auto overflow-x-auto max-w-full">
            {(['all', 'upcoming', 'overdue', 'completed'] as FilterView[]).map((view) => {
              const active = filter === view;
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => setFilter(view)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {view}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3.5">
              <CalendarClock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">
              {reminders.length === 0
                ? 'No deadlines added yet'
                : `No ${filter} deadlines`}
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              {reminders.length === 0
                ? 'Add your next quiz, assignment, or project due date on the left to start tracking countdowns and reminders.'
                : 'Switch filter tabs above or add a new deadline to stay ahead.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
            {filtered.map(({ reminder, status }) => {
              return (
                <li
                  key={reminder.id}
                  className="py-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleReminder(reminder.id)}
                      aria-label={
                        reminder.completed
                          ? `Mark ${reminder.title} incomplete`
                          : `Mark ${reminder.title} complete`
                      }
                      className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shrink-0"
                    >
                      {reminder.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1 pt-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h4
                          className={`text-sm sm:text-base font-bold truncate ${
                            reminder.completed ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {reminder.title}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{reminder.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>Due {formatDueDateTime(reminder.dueAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span>Alert {formatLeadTime(reminder.leadMinutes)}</span>
                        {reminder.priority === 'high' && !reminder.completed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-red-700 dark:text-red-400">High priority</span>
                          </>
                        )}
                      </div>

                      <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                        {status.state === 'overdue' && (
                          <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{status.label} · {status.countdownText}</span>
                          </span>
                        )}
                        {status.state === 'urgent' && (
                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                            <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{status.label} · {status.countdownText}</span>
                          </span>
                        )}
                        {status.state === 'soon' && (
                          <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{status.label} · {status.countdownText}</span>
                          </span>
                        )}
                        {status.state === 'upcoming' && (
                          <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{status.label} · {status.countdownText}</span>
                          </span>
                        )}
                        {status.state === 'completed' && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Completed</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteReminder(reminder.id)}
                    aria-label={`Delete ${reminder.title}`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
