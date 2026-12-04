import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Check,
  HelpCircle,
} from 'lucide-react';

interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const DATA_STRUCTURES_QUESTIONS: QuizQuestion[] = [
  {
    id: 'ds-1',
    topic: 'Stacks',
    question: 'Which principle does a Stack data structure follow when removing elements?',
    options: [
      'FIFO (First In, First Out)',
      'LIFO (Last In, First Out)',
      'Random Access by Index',
      'Priority-based Ordering',
    ],
    correctIndex: 1,
    explanation:
      'A Stack removes the most recently pushed item first, which is Last In, First Out (LIFO).',
  },
  {
    id: 'ds-2',
    topic: 'Algorithms & Arrays',
    question: 'What is the worst-case time complexity of Binary Search on a sorted array of n elements?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation:
      'Binary Search halves the search range after every comparison, giving a worst-case complexity of O(log n).',
  },
  {
    id: 'ds-3',
    topic: 'Queues',
    question: 'Which data structure is best suited for Breadth-First Search (BFS) traversal in a graph?',
    options: ['Stack', 'Queue', 'Binary Search Tree', 'Hash Set'],
    correctIndex: 1,
    explanation:
      'BFS explores neighbors level by level in the order they were discovered, which requires a FIFO Queue.',
  },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizTab() {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});

  function handleSelectOption(questionId: string, optionIndex: number) {
    if (checkedQuestions[questionId]) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  }

  function handleCheckSingle(questionId: string) {
    if (selectedAnswers[questionId] === undefined) return;
    setCheckedQuestions((prev) => ({
      ...prev,
      [questionId]: true,
    }));
  }

  function handleCheckAll() {
    const nextChecked: Record<string, boolean> = { ...checkedQuestions };
    DATA_STRUCTURES_QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] !== undefined) {
        nextChecked[q.id] = true;
      }
    });
    setCheckedQuestions(nextChecked);
  }

  function handleReset() {
    setSelectedAnswers({});
    setCheckedQuestions({});
  }

  const totalQuestions = DATA_STRUCTURES_QUESTIONS.length;
  const checkedCount = DATA_STRUCTURES_QUESTIONS.filter((q) => checkedQuestions[q.id]).length;
  const correctCount = DATA_STRUCTURES_QUESTIONS.filter(
    (q) => checkedQuestions[q.id] && selectedAnswers[q.id] === q.correctIndex
  ).length;
  const selectedCount = DATA_STRUCTURES_QUESTIONS.filter(
    (q) => selectedAnswers[q.id] !== undefined
  ).length;
  const hasAnyUncheckedSelection = DATA_STRUCTURES_QUESTIONS.some(
    (q) => selectedAnswers[q.id] !== undefined && !checkedQuestions[q.id]
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Quiz Header Summary */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span className="font-semibold text-blue-700 dark:text-blue-400">Data Structures</span>
              <span aria-hidden="true">·</span>
              <span>{totalQuestions} Questions</span>
              <span aria-hidden="true">·</span>
              <span>Multiple Choice</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
              Data Structures Quick Quiz
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Select an answer for each question and check whether you got it right.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
            <div className="text-left sm:text-right">
              <div className="text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                Score: {correctCount} / {totalQuestions}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {checkedCount} of {totalQuestions} checked
              </div>
            </div>

            {(selectedCount > 0 || checkedCount > 0) && (
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Questions List */}
      <div className="space-y-4">
        {DATA_STRUCTURES_QUESTIONS.map((q, qIdx) => {
          const selectedIdx = selectedAnswers[q.id];
          const isChecked = Boolean(checkedQuestions[q.id]);
          const isCorrect = isChecked && selectedIdx === q.correctIndex;

          return (
            <article
              key={q.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    Question {qIdx + 1} of {totalQuestions}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{q.topic}</span>
                </div>

                {isChecked && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" aria-hidden="true" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-2 leading-snug">
                {q.question}
              </h3>

              <div className="mt-4 space-y-2.5" role="radiogroup" aria-label={q.question}>
                {q.options.map((option, optIdx) => {
                  const isSelected = selectedIdx === optIdx;
                  const isRightOption = optIdx === q.correctIndex;

                  let optionStyle =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/50 text-slate-800 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30';
                  let letterStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';

                  if (isChecked) {
                    if (isRightOption) {
                      optionStyle =
                        'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200';
                      letterStyle = 'bg-emerald-600 text-white';
                    } else if (isSelected && !isRightOption) {
                      optionStyle =
                        'border-red-300 dark:border-red-700 bg-red-50/70 dark:bg-red-950/50 text-red-950 dark:text-red-200';
                      letterStyle = 'bg-red-600 text-white';
                    } else {
                      optionStyle =
                        'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30 text-slate-500 dark:text-slate-500';
                      letterStyle = 'bg-slate-200 dark:bg-slate-800 text-slate-500';
                    }
                  } else if (isSelected) {
                    optionStyle =
                      'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100';
                    letterStyle = 'bg-blue-600 text-white';
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={isChecked}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`w-full min-h-[48px] text-left px-3.5 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${optionStyle} ${
                        isChecked ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${letterStyle}`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="text-sm sm:text-[15px] font-medium leading-snug">
                          {option}
                        </span>
                      </div>

                      {isChecked && isRightOption && (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {isChecked && isSelected && !isRightOption && (
                        <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {!isChecked ? (
                  <button
                    type="button"
                    disabled={selectedIdx === undefined}
                    onClick={() => handleCheckSingle(q.id)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 transition-colors inline-flex items-center justify-center gap-2 self-start"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Check Answer</span>
                  </button>
                ) : (
                  <div
                    className={`w-full rounded-xl border px-4 py-3 text-sm leading-relaxed ${
                      isCorrect
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                        : 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-100 dark:border-blue-900 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span className="font-semibold">
                      {isCorrect
                        ? 'Great job! '
                        : `Correct answer: ${OPTION_LETTERS[q.correctIndex]} (${q.options[q.correctIndex]}). `}
                    </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Action Bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
          <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
          {checkedCount === totalQuestions ? (
            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
              Quiz complete — you scored {correctCount} out of {totalQuestions}.
            </span>
          ) : (
            <span className="tabular-nums">
              {selectedCount} of {totalQuestions} answered
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {hasAnyUncheckedSelection && (
            <button
              type="button"
              onClick={handleCheckAll}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Check Selected Answers</span>
            </button>
          )}
          {checkedCount === totalQuestions && (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retake Quiz</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
