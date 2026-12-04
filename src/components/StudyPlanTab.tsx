import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Trash2,
  AlertCircle,
  BookMarked,
  Sparkles,
} from 'lucide-react';
import type { StudyPlan } from '../types';

const HOUR_OPTIONS = [1, 1.5, 2, 3, 4];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysToToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getDaysBetween(startStr: string, endStr: string): number {
  const s = new Date(`${startStr}T00:00:00`);
  const e = new Date(`${endStr}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  return Math.max(1, Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)));
}

interface StudyPlanTabProps {
  plans: StudyPlan[];
  activePlanId: string | null;
  onSelectPlan: (id: string) => void;
  onCreatePlan: (plan: StudyPlan) => void;
  onToggleDayComplete: (planId: string, dayNumber: number) => void;
  onDeletePlan: (planId: string) => void;
}

export function StudyPlanTab({
  plans,
  activePlanId,
  onSelectPlan,
  onCreatePlan,
  onToggleDayComplete,
  onDeletePlan,
}: StudyPlanTabProps) {
  const todayStr = getTodayDateString();

  const [subject, setSubject] = useState<string>('');
  const [examDate, setExamDate] = useState<string>(addDaysToToday(7));
  const [dailyHours, setDailyHours] = useState<number>(2);
  const [focusTopics, setFocusTopics] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0] || null;
  const daysLeftPreview = getDaysBetween(todayStr, examDate);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim()) {
      setError('Please enter a subject name.');
      return;
    }
    if (!examDate || examDate < todayStr) {
      setError('Please select today or a future exam date.');
      return;
    }

    setError(null);
    setIsGenerating(true);

    try {
      const res = await fetch('/api/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.trim(),
          examDate,
          dailyHours,
          focusTopics: focusTopics.trim(),
          currentDate: todayStr,
        }),
      });

      const data = (await res.json()) as {
        overview?: string;
        totalDays?: number;
        days?: StudyPlan['days'];
        error?: string;
      };

      if (!res.ok || !Array.isArray(data.days)) {
        throw new Error(data.error || 'Failed to generate study plan.');
      }

      const newPlan: StudyPlan = {
        id: `plan-${Date.now()}`,
        subject: subject.trim(),
        examDate,
        dailyHours,
        focusTopics: focusTopics.trim() || undefined,
        overview: data.overview || `Daily roadmap for ${subject.trim()}.`,
        totalDays: data.totalDays || data.days.length,
        days: data.days,
        createdAt: new Date().toISOString(),
      };

      onCreatePlan(newPlan);
      setSubject('');
      setFocusTopics('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create study plan. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }

  function applyPreset(presetSubject: string, offsetDays: number, topics: string) {
    setSubject(presetSubject);
    setExamDate(addDaysToToday(offsetDays));
    setFocusTopics(topics);
    setError(null);
  }

  const completedCount = activePlan
    ? activePlan.days.filter((d) => d.completed).length
    : 0;
  const totalSessions = activePlan ? activePlan.days.length : 0;
  const progressPct = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Creator Form + Saved Plans */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Study Plan Creator
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Enter your subject and exam date for a structured daily schedule.
          </p>

          <form onSubmit={handleGenerate} className="mt-5 space-y-4">
            <div>
              <label htmlFor="plan-subject" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Subject or Course
              </label>
              <input
                id="plan-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Data Structures, Calculus II"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="plan-exam-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Exam Date
                </label>
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                  {daysLeftPreview} {daysLeftPreview === 1 ? 'day' : 'days'} away
                </span>
              </div>
              <input
                id="plan-exam-date"
                type="date"
                min={todayStr}
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Daily Study Time
              </span>
              <div className="grid grid-cols-5 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {HOUR_OPTIONS.map((hrs) => {
                  const selected = dailyHours === hrs;
                  return (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setDailyHours(hrs)}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        selected
                          ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {hrs}h
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="plan-topics" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Topics or Weak Areas <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <textarea
                id="plan-topics"
                rows={2}
                value={focusTopics}
                onChange={(e) => setFocusTopics(e.target.value)}
                placeholder="e.g., Trees, Graph traversal, Dynamic Programming"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-300 rounded-xl px-3.5 py-2.5 flex items-start gap-2 text-xs sm:text-sm"
              >
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:bg-blue-400 transition-colors flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Building your daily plan...</span>
                </>
              ) : (
                <span>Create Daily Plan</span>
              )}
            </button>
          </form>
        </div>

        {/* Saved Plans Switcher */}
        {plans.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Your Study Plans</h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{plans.length} total</span>
            </div>
            <ul className="space-y-2">
              {plans.map((p) => {
                const isSelected = activePlan?.id === p.id;
                const done = p.days.filter((d) => d.completed).length;
                return (
                  <li key={p.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectPlan(p.id)}
                      className={`flex-1 min-h-[44px] text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-950 dark:text-blue-100'
                          : 'bg-white dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-sm font-semibold truncate">{p.subject}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        Exam {p.examDate} · {done}/{p.days.length} done
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePlan(p.id)}
                      aria-label={`Delete ${p.subject} plan`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </aside>

      {/* Right Column: Generated Daily Plan View */}
      <section className="lg:col-span-8">
        {!activePlan ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="max-w-xl">
              <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <BookMarked className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Your personalized exam roadmap appears here
              </h3>
              <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Tell Campus Agent what subject you are studying and when your exam is. You will get a balanced day-by-day plan with clear topics, practice exercises, and checkable milestones.
              </p>

              <div className="mt-6">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                  Quick-fill a sample subject
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        'Data Structures & Algorithms',
                        7,
                        'Recursion, Trees, BFS/DFS, Dynamic Programming'
                      )
                    }
                    className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 transition-colors min-h-[44px]"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Data Structures</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">7-day sprint</div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        'Organic Chemistry',
                        10,
                        'Stereochemistry, Substitution & Elimination reactions, Spectroscopy'
                      )
                    }
                    className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 transition-colors min-h-[44px]"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Organic Chemistry</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">10-day plan</div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        'Microeconomics',
                        5,
                        'Supply & Demand elasticity, Consumer choice, Market structures'
                      )
                    }
                    className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 transition-colors min-h-[44px]"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Microeconomics</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">5-day crash plan</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Plan Summary Header Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      Exam {activePlan.examDate}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activePlan.totalDays} days total</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePlan.dailyHours}h/day</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                    {activePlan.subject}
                  </h3>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                    {progressPct}% complete
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {completedCount} of {totalSessions} sessions
                  </div>
                </div>
              </div>

              <div className="mt-4 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activePlan.overview}
              </p>
            </div>

            {/* Day-by-Day Cards */}
            <div className="space-y-3">
              {activePlan.days.map((day) => {
                const isDone = Boolean(day.completed);
                return (
                  <article
                    key={day.dayNumber}
                    className={`rounded-3xl border p-4 sm:p-5 transition-colors ${
                      isDone
                        ? 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          <span className="font-semibold text-blue-700 dark:text-blue-400">
                            Day {day.dayNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{day.dateLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {day.estimatedMinutes} min
                          </span>
                        </div>
                        <h4
                          className={`text-base sm:text-lg font-bold mt-1 ${
                            isDone ? 'text-slate-500 line-through' : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {day.focusTitle}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleDayComplete(activePlan.id, day.dayNumber)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors ${
                          isDone
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-300 hover:text-blue-700'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            <span>Done</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-4 h-4 text-slate-400" aria-hidden="true" />
                            <span>Mark done</span>
                          </>
                        )}
                      </button>
                    </div>

                    {day.topics.length > 0 && (
                      <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                        {day.topics.map((topic, i) => (
                          <li key={i} className={isDone ? 'text-slate-500' : ''}>
                            {topic}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 px-3.5 py-2.5 text-sm text-blue-950 dark:text-blue-100">
                      <span className="font-semibold text-blue-800 dark:text-blue-300">Practice task: </span>
                      {day.practiceTask}
                    </div>

                    {day.tip && (
                      <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{day.tip}</span>
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
