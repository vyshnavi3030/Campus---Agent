import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Copy,
  Check,
  Trash2,
  Bookmark,
  BookOpen,
  ArrowUpRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { DoubtMessage } from '../types';
import { buildFallbackDoubtAnswer } from '../utils/doubtFallback';

const SUBJECTS = [
  'General',
  'Mathematics',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'History',
];

const STARTER_PROMPTS = [
  {
    subject: 'Computer Science',
    question: 'Explain Big-O notation (O(1), O(log n), O(n), O(n²)) with simple real-life examples.',
  },
  {
    subject: 'Mathematics',
    question: 'How do I know when to use integration by parts vs. u-substitution?',
  },
  {
    subject: 'Chemistry',
    question: 'Walk me through balancing a redox reaction in acidic solution step by step.',
  },
  {
    subject: 'Biology',
    question: 'What are the key differences between mitosis and meiosis for an exam?',
  },
];

interface AskDoubtTabProps {
  messages: DoubtMessage[];
  setMessages: React.Dispatch<React.SetStateAction<DoubtMessage[]>>;
  bookmarks: DoubtMessage[];
  onToggleBookmark: (msg: DoubtMessage) => void;
  queuedPrompt?: { id: string; text: string } | null;
  onClearQueuedPrompt?: () => void;
}

export function AskDoubtTab({
  messages,
  setMessages,
  bookmarks,
  onToggleBookmark,
  queuedPrompt,
  onClearQueuedPrompt,
}: AskDoubtTabProps) {
  const [subject, setSubject] = useState<string>('General');
  const [question, setQuestion] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const processedPromptIdRef = useRef<string | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading]);

  useEffect(() => {
    if (queuedPrompt && queuedPrompt.id !== processedPromptIdRef.current) {
      processedPromptIdRef.current = queuedPrompt.id;
      void submitQuestion(queuedPrompt.text);
      onClearQueuedPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedPrompt]);

  const isBookmarked = (id: string) => bookmarks.some((b) => b.id === id);

  async function submitQuestion(textToAsk: string, subjectOverride?: string) {
    const trimmed = textToAsk.trim();
    if (!trimmed || isLoading) return;

    const activeSubject = subjectOverride || subject;
    if (subjectOverride) setSubject(subjectOverride);

    setError(null);
    const userMsg: DoubtMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      subject: activeSubject,
      createdAt: new Date().toISOString(),
    };

    const historySnapshot = messages.slice(-8).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ask-doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          subject: activeSubject,
          history: historySnapshot,
        }),
      });

      const data = (await res.json()) as { answer?: string; error?: string };
      const answerText =
        res.ok && data.answer && data.answer.trim().length > 0
          ? data.answer
          : buildFallbackDoubtAnswer(trimmed, activeSubject);

      const aiMsg: DoubtMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: answerText,
        subject: activeSubject,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const fallbackMsg: DoubtMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: buildFallbackDoubtAnswer(trimmed, activeSubject),
        subject: activeSubject,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitQuestion(question);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitQuestion(question);
    }
  }

  async function handleCopy(msg: DoubtMessage) {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  function formatTime(iso: string) {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Conversation Column */}
      <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs flex flex-col min-h-[540px] lg:h-[calc(100vh-14rem)]">
        {/* Workspace Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Ask Any Doubt
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Step-by-step explanations, formulas, and concept breakdowns
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="subject-select" className="sr-only">
              Subject
            </label>
            <select
              id="subject-select"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setError(null);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-800 hover:bg-red-50/50 dark:hover:bg-red-950/40 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="Clear conversation"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          {messages.length === 0 ? (
            <div className="py-6 sm:py-10 max-w-2xl mx-auto">
              <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 rounded-2xl p-5 sm:p-6 mb-6">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Stuck on a homework problem or lecture concept?
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      Pick your subject above and type your question below (even short ones like &ldquo;Wt is ds&rdquo; or &ldquo;Wt is stack&rdquo;). Follow-up questions stay in context.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                  Try a quick question
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STARTER_PROMPTS.map((starter) => (
                    <button
                      key={starter.question}
                      type="button"
                      onClick={() => void submitQuestion(starter.question, starter.subject)}
                      className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 transition-colors group flex flex-col justify-between gap-2 min-h-[44px]"
                    >
                      <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {starter.subject}
                      </span>
                      <span className="text-sm text-slate-800 dark:text-slate-200 leading-snug group-hover:text-slate-950 dark:group-hover:text-white">
                        {starter.question}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              const saved = isBookmarked(msg.id);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 ${
                      isUser
                        ? 'bg-blue-600 text-white rounded-br-xs'
                        : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-xs'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    ) : (
                      <div className="study-prose text-[15px] text-slate-800 dark:text-slate-100">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    )}
                  </div>

                  {/* Unboxed Metadata + Actions */}
                  <div className="flex items-center gap-3 mt-1.5 px-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{isUser ? 'You' : 'Campus Agent'}</span>
                    {msg.subject && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{msg.subject}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{formatTime(msg.createdAt)}</span>

                    {!isUser && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg)}
                          className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 py-1 px-1.5 rounded-md transition-colors"
                          aria-label="Copy explanation"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleBookmark(msg)}
                          className={`inline-flex items-center gap-1 py-1 px-1.5 rounded-md transition-colors ${
                            saved
                              ? 'text-blue-700 dark:text-blue-400 font-medium'
                              : 'text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400'
                          }`}
                          aria-label={saved ? 'Remove bookmark' : 'Save explanation'}
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${saved ? 'fill-blue-600 text-blue-600 dark:fill-blue-400 dark:text-blue-400' : ''}`}
                          />
                          <span>{saved ? 'Saved' : 'Save'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isLoading && (
            <div className="flex items-start">
              <div className="bg-blue-50/70 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 rounded-2xl rounded-bl-xs px-4 py-3 flex items-center gap-2.5 text-sm text-blue-900 dark:text-blue-200">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Working through your question...</span>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-300 rounded-xl px-4 py-3 flex items-start gap-2.5 text-sm"
            >
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Question Input Composer */}
        <form
          onSubmit={handleFormSubmit}
          className="p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-3xl"
        >
          <div className="flex items-end gap-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl p-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900 transition-shadow">
            <textarea
              ref={textareaRef}
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask a ${subject === 'General' ? 'study' : subject} question...`}
              aria-label="Type your study question"
              className="flex-1 bg-transparent px-2.5 py-2 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none focus:outline-none max-h-36"
            />
            <button
              type="submit"
              disabled={!question.trim() || isLoading}
              className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 transition-colors flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
            >
              <span>Ask</span>
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 px-1 hidden sm:block">
            Press Enter to send, Shift + Enter for a new line
          </p>
        </form>
      </section>

      {/* Right Column: Bookmarked Answers */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Bookmarked Answers</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {bookmarks.length} saved
            </span>
          </div>

          {bookmarks.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Tap <span className="font-medium text-slate-700 dark:text-slate-200">Save</span> under any explanation to keep key formulas and summaries handy for exam revision.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {bookmarks.map((item) => (
                <li key={item.id} className="py-3 first:pt-1 last:pb-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {item.subject || 'General'}
                      </p>
                      <p className="text-sm text-slate-800 dark:text-slate-200 line-clamp-3 mt-0.5 leading-snug">
                        {item.text.replace(/[#*`]/g, '')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item)}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors shrink-0"
                      aria-label="Remove saved note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setQuestion(`Can you give me a quick practice question based on this topic: "${item.text.slice(0, 100).replace(/\n/g, ' ')}..."?`);
                      textareaRef.current?.focus();
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    <span>Practice this</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
