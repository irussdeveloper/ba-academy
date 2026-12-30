import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle, Award, Brain, CheckCircle2, Clock,
  HelpCircle, RefreshCw, Shuffle, Sparkles, Target, XCircle
} from 'lucide-react';
import { calculateNextSM2, db } from '../db/database';
import { FLASHCARDS, INTERVIEW_QA, QUIZ_QUESTIONS, QuizQuestion } from '../data/assessmentsData';
import { Difficulty } from '../types/academy';

interface Props {
  userId: number;
}

type Mode = 'quiz' | 'mock' | 'revision' | 'flashcards' | 'interview';

export default function PracticeView({ userId }: Props) {
  const [mode, setMode] = useState<Mode>('quiz');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');

  // Active quiz state
  const [quizList, setQuizList] = useState<QuizQuestion[]>(QUIZ_QUESTIONS);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [qStartTime, setQStartTime] = useState<number>(Date.now());

  // Mock Exam state
  const [mockStarted, setMockStarted] = useState(false);
  const [mockFinished, setMockFinished] = useState(false);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [mockSecondsLeft, setMockSecondsLeft] = useState(15 * 60);

  // Flashcards state
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  const attempts =
    useLiveQuery(() => db.quizAttempts.where({ userId }).toArray(), [userId]) ?? [];
  const cardReviews =
    useLiveQuery(() => db.flashcards.where({ userId }).toArray(), [userId]) ?? [];

  const today = new Date().toISOString().split('T')[0];

  // Topic stats & Weak-area detector
  const topicStats = useMemo(() => {
    const map = new Map<string, { name: string; total: number; correct: number }>();
    const qLookup = new Map(QUIZ_QUESTIONS.map((q) => [q.id, q]));
    for (const a of attempts) {
      const q = qLookup.get(a.questionId);
      const name = q?.topicName ?? a.topicId;
      const cur = map.get(a.topicId) ?? { name, total: 0, correct: 0 };
      cur.total += 1;
      if (a.isCorrect) cur.correct += 1;
      map.set(a.topicId, cur);
    }
    return Array.from(map.entries()).map(([id, s]) => ({
      topicId: id,
      name: s.name,
      total: s.total,
      accuracy: Math.round((s.correct / s.total) * 100),
    }));
  }, [attempts]);

  const missedQuestionIds = useMemo(() => {
    const latest = new Map<string, boolean>();
    for (const a of attempts) {
      latest.set(a.questionId, a.isCorrect);
    }
    return new Set(
      Array.from(latest.entries())
        .filter(([, ok]) => !ok)
        .map(([id]) => id)
    );
  }, [attempts]);

  const dueFlashcards = useMemo(() => {
    const reviewMap = new Map(cardReviews.map((r) => [r.cardId, r]));
    return FLASHCARDS.filter((c) => {
      const r = reviewMap.get(c.id);
      return !r || r.nextReviewDate <= today;
    });
  }, [cardReviews, today]);

  // Filter normal quiz list
  useEffect(() => {
    if (mode !== 'quiz') return;
    const filtered = QUIZ_QUESTIONS.filter((q) => {
      const diffOk = difficultyFilter === 'all' || q.difficulty === difficultyFilter;
      const topOk = topicFilter === 'all' || q.topicName === topicFilter;
      return diffOk && topOk;
    });
    setQuizList(filtered.length ? filtered : QUIZ_QUESTIONS);
    setQIdx(0);
    setSelectedOpt(null);
    setQStartTime(Date.now());
  }, [difficultyFilter, topicFilter, mode]);

  // Timed Mock Exam countdown
  useEffect(() => {
    if (!mockStarted || mockFinished) return;
    const id = setInterval(() => {
      setMockSecondsLeft((s) => {
        if (s <= 1) {
          setMockFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [mockStarted, mockFinished]);

  async function submitSingleAnswer(q: QuizQuestion, optIdx: number) {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    const isCorrect = optIdx === q.correctIndex;
    const elapsed = Math.max(1, Math.round((Date.now() - qStartTime) / 1000));

    await db.quizAttempts.add({
      userId,
      questionId: q.id,
      topicId: q.topicId,
      difficulty: q.difficulty,
      selectedOptionIndex: optIdx,
      isCorrect,
      timeTakenSeconds: elapsed,
      attemptedAt: new Date().toISOString(),
    });

    const act = await db.dailyActivity.where({ userId, date: today }).first();
    if (act?.id) {
      await db.dailyActivity.update(act.id, { questionsAnswered: act.questionsAnswered + 1 });
    } else {
      await db.dailyActivity.add({
        userId,
        date: today,
        minutesStudied: 2,
        lessonsCompleted: 0,
        questionsAnswered: 1,
        sqlSolved: 0,
      });
    }
  }

  function startRandomQuiz() {
    const shuffled = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
    setMode('quiz');
    setQuizList(shuffled);
    setQIdx(0);
    setSelectedOpt(null);
    setQStartTime(Date.now());
  }

  function startDailyChallenge() {
    const seed = Number(today.replace(/-/g, ''));
    const picks = [
      QUIZ_QUESTIONS[seed % QUIZ_QUESTIONS.length],
      QUIZ_QUESTIONS[(seed + 5) % QUIZ_QUESTIONS.length],
      QUIZ_QUESTIONS[(seed + 11) % QUIZ_QUESTIONS.length],
    ];
    setMode('quiz');
    setQuizList(picks);
    setQIdx(0);
    setSelectedOpt(null);
    setQStartTime(Date.now());
  }

  function startSmartRevision() {
    const weakTopicIds = new Set(
      topicStats.filter((t) => t.accuracy < 75).map((t) => t.topicId)
    );
    const targeted = QUIZ_QUESTIONS.filter(
      (q) => missedQuestionIds.has(q.id) || weakTopicIds.has(q.topicId)
    );
    setMode('revision');
    setQuizList(targeted.length ? targeted : QUIZ_QUESTIONS.slice(0, 5));
    setQIdx(0);
    setSelectedOpt(null);
    setQStartTime(Date.now());
  }

  async function finishMockExam() {
    setMockFinished(true);
    for (const q of QUIZ_QUESTIONS) {
      const picked = mockAnswers[q.id];
      if (picked !== undefined) {
        await db.quizAttempts.add({
          userId,
          questionId: q.id,
          topicId: q.topicId,
          difficulty: q.difficulty,
          selectedOptionIndex: picked,
          isCorrect: picked === q.correctIndex,
          timeTakenSeconds: 45,
          attemptedAt: new Date().toISOString(),
        });
      }
    }
  }

  async function rateFlashcard(quality: 1 | 3 | 4 | 5) {
    const pool = dueFlashcards.length ? dueFlashcards : FLASHCARDS;
    const card = pool[fcIndex % pool.length];
    const existing = await db.flashcards.where({ userId, cardId: card.id }).first();
    const next = calculateNextSM2(quality, existing);
    if (existing?.id) {
      await db.flashcards.update(existing.id, next);
    } else {
      await db.flashcards.add({
        userId,
        cardId: card.id,
        topicId: card.topicId,
        ...next,
      });
    }
    setFcFlipped(false);
    setFcIndex((i) => i + 1);
  }

  const currentQ = quizList[qIdx] ?? QUIZ_QUESTIONS[0];
  const topicNames = Array.from(new Set(QUIZ_QUESTIONS.map((q) => q.topicName)));
  const totalAccuracy = attempts.length
    ? Math.round((attempts.filter((a) => a.isCorrect).length / attempts.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Mode Navigation Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setMode('quiz')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            mode === 'quiz' ? 'bg-royal text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <Target className="w-3.5 h-3.5" /> Practice Quizzes
        </button>
        <button
          onClick={startSmartRevision}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            mode === 'revision' ? 'bg-walnut text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Smart Revision ({missedQuestionIds.size} missed)
        </button>
        <button
          onClick={() => {
            setMode('mock');
            setMockStarted(false);
            setMockFinished(false);
            setMockAnswers({});
            setMockSecondsLeft(15 * 60);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            mode === 'mock' ? 'bg-royal text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <Award className="w-3.5 h-3.5" /> Certification Mock Exam
        </button>
        <button
          onClick={() => {
            setMode('flashcards');
            setFcFlipped(false);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            mode === 'flashcards' ? 'bg-royal text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <Brain className="w-3.5 h-3.5" /> Flashcards ({dueFlashcards.length} due)
        </button>
        <button
          onClick={() => setMode('interview')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            mode === 'interview' ? 'bg-royal text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" /> Interview Prep
        </button>
      </div>

      {/* MODE 1 & 2: QUIZ + SMART REVISION */}
      {(mode === 'quiz' || mode === 'revision') && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-surface border border-border rounded-2xl p-4">
            {mode === 'quiz' ? (
              <div className="flex flex-wrap gap-2">
                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value as 'all' | Difficulty)}
                  className="px-3 py-1.5 rounded-xl bg-elevated border border-border text-xs font-medium"
                >
                  <option value="all">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-elevated border border-border text-xs font-medium"
                >
                  <option value="all">All Topics</option>
                  {topicNames.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="text-xs font-semibold text-walnut">
                Smart Revision Queue — Targeting missed questions & topics under 75% accuracy
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={startDailyChallenge}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-walnut-soft text-walnut text-xs font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5" /> Daily 3
              </button>
              <button
                onClick={startRandomQuiz}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border text-xs font-medium hover:bg-elevated"
              >
                <Shuffle className="w-3.5 h-3.5" /> Randomize
              </button>
              <span className="text-xs text-muted self-center ml-1">
                Accuracy: <strong className="text-royal">{totalAccuracy}%</strong>
              </span>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-walnut-soft text-walnut font-semibold capitalize">
                {currentQ.difficulty} • {currentQ.kind} • {currentQ.topicName}
              </span>
              <span className="text-muted font-mono">
                Question {qIdx + 1} / {quizList.length}
              </span>
            </div>

            <h2 className="font-serif text-lg sm:text-xl font-semibold leading-snug">
              {currentQ.question}
            </h2>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const answered = selectedOpt !== null;
                const isRight = idx === currentQ.correctIndex;
                const isPicked = idx === selectedOpt;

                let cls = 'border-border bg-elevated/40 hover:border-royal';
                if (answered) {
                  if (isRight) cls = 'border-royal bg-royal-soft text-ink';
                  else if (isPicked) cls = 'border-red-500 bg-red-500/10';
                  else cls = 'border-border opacity-70';
                }

                return (
                  <button
                    key={idx}
                    disabled={answered}
                    onClick={() => submitSingleAnswer(currentQ, idx)}
                    className={`w-full text-left p-3.5 rounded-xl border text-sm transition flex items-start gap-2.5 ${cls}`}
                  >
                    <span className="font-mono font-bold text-xs mt-0.5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="flex-1">{opt}</span>
                    {answered && isRight && <CheckCircle2 className="w-4 h-4 text-royal shrink-0 mt-0.5" />}
                    {answered && isPicked && !isRight && <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="p-4 sm:p-5 rounded-2xl bg-elevated border border-border space-y-3 text-xs leading-relaxed">
                <div className={`font-semibold text-sm ${selectedOpt === currentQ.correctIndex ? 'text-royal' : 'text-walnut'}`}>
                  {selectedOpt === currentQ.correctIndex ? '✅ Correct!' : `❌ Incorrect — Option ${String.fromCharCode(65 + currentQ.correctIndex)} is right.`}
                </div>
                <p><strong>Core Reasoning:</strong> {currentQ.reasoning}</p>
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <strong className="block text-ink">Option-by-Option Breakdown:</strong>
                  {currentQ.optionExplanations.map((exp, idx) => (
                    <div key={idx} className={idx === currentQ.correctIndex ? 'text-royal font-medium' : 'text-muted'}>
                      <strong>{String.fromCharCode(65 + idx)}:</strong> {exp}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-2">
                  <button
                    disabled={qIdx === 0}
                    onClick={() => { setQIdx((i) => i - 1); setSelectedOpt(null); setQStartTime(Date.now()); }}
                    className="px-3.5 py-2 rounded-xl border border-border bg-surface font-medium disabled:opacity-40"
                  >
                    ← Previous
                  </button>
                  <button
                    onClick={() => {
                      setQIdx((i) => (i + 1) % quizList.length);
                      setSelectedOpt(null);
                      setQStartTime(Date.now());
                    }}
                    className="px-4 py-2 rounded-xl bg-royal text-white font-semibold"
                  >
                    Next Question →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 3: TIMED CERTIFICATION MOCK EXAM */}
      {mode === 'mock' && (
        <div className="bg-surface border border-border rounded-3xl p-5 sm:p-7 space-y-5">
          {!mockStarted ? (
            <div className="space-y-4 max-w-xl">
              <span className="text-xs font-semibold uppercase text-royal">Certification-Style Mock Exam</span>
              <h2 className="font-serif text-2xl font-semibold">16-Question Timed BA Readiness Exam (15 Minutes)</h2>
              <p className="text-sm text-muted">
                Simulates IIBA / CBAP / Product BA interview assessments across Elicitation, Documentation, BPMN, SQL, Stats, APIs & Business Acumen. Passing benchmark: <strong>75% (12/16)</strong>.
              </p>
              <button
                onClick={() => setMockStarted(true)}
                className="px-5 py-3 rounded-xl bg-royal text-white text-sm font-semibold"
              >
                Start Timed Exam →
              </button>
            </div>
          ) : !mockFinished ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-border sticky top-0 bg-surface py-2">
                <div className="text-xs font-semibold">
                  Answered: {Object.keys(mockAnswers).length} / {QUIZ_QUESTIONS.length}
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-walnut">
                    <Clock className="w-4 h-4" />
                    {String(Math.floor(mockSecondsLeft / 60)).padStart(2, '0')}:
                    {String(mockSecondsLeft % 60).padStart(2, '0')}
                  </span>
                  <button
                    onClick={finishMockExam}
                    className="px-4 py-1.5 rounded-xl bg-royal text-white text-xs font-semibold"
                  >
                    Submit Exam
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                {QUIZ_QUESTIONS.map((q, idx) => (
                  <div key={q.id} className="p-4 rounded-2xl bg-elevated/50 border border-border space-y-3">
                    <div className="text-xs font-semibold text-walnut">
                      Q{idx + 1}. ({q.topicName} • {q.difficulty})
                    </div>
                    <div className="text-sm font-medium">{q.question}</div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          onClick={() => setMockAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`text-left p-3 rounded-xl border text-xs transition ${
                            mockAnswers[q.id] === oIdx
                              ? 'border-royal bg-royal-soft font-semibold'
                              : 'border-border bg-surface hover:border-royal/50'
                          }`}
                        >
                          <strong>{String.fromCharCode(65 + oIdx)}.</strong> {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            (() => {
              const score = QUIZ_QUESTIONS.filter((q) => mockAnswers[q.id] === q.correctIndex).length;
              const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100);
              return (
                <div className="space-y-5">
                  <div className="p-5 rounded-2xl bg-elevated border border-border flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-xs uppercase font-semibold text-walnut">Mock Exam Results</div>
                      <h2 className="font-serif text-2xl font-semibold mt-1">
                        Score: {score} / {QUIZ_QUESTIONS.length} ({pct}%) — {pct >= 75 ? 'PASSED 🎉' : 'Needs Revision'}
                      </h2>
                    </div>
                    <button
                      onClick={() => {
                        setMockStarted(true);
                        setMockFinished(false);
                        setMockAnswers({});
                        setMockSecondsLeft(15 * 60);
                      }}
                      className="px-4 py-2 rounded-xl bg-royal text-white text-xs font-semibold"
                    >
                      Retake Exam
                    </button>
                  </div>

                  <div className="space-y-3">
                    {QUIZ_QUESTIONS.map((q, idx) => {
                      const picked = mockAnswers[q.id];
                      const ok = picked === q.correctIndex;
                      return (
                        <div key={q.id} className="p-4 rounded-2xl border border-border space-y-1.5 text-xs">
                          <div className="font-semibold">
                            {ok ? '✅' : '❌'} Q{idx + 1}: {q.question}
                          </div>
                          <div className="text-muted">
                            Your answer: {picked !== undefined ? String.fromCharCode(65 + picked) : 'Skipped'} • Correct: <strong>{String.fromCharCode(65 + q.correctIndex)}</strong>
                          </div>
                          <p>{q.reasoning}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* MODE 4: SPACED-REPETITION FLASHCARDS (SM-2) */}
      {mode === 'flashcards' && (
        (() => {
          const pool = dueFlashcards.length ? dueFlashcards : FLASHCARDS;
          const card = pool[fcIndex % pool.length];
          return (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{dueFlashcards.length ? `${dueFlashcards.length} due today (SM-2)` : 'All caught up! Practicing full deck'}</span>
                <span>Card {(fcIndex % pool.length) + 1} / {pool.length}</span>
              </div>

              <div
                onClick={() => setFcFlipped((f) => !f)}
                className="cursor-pointer min-h-[240px] bg-surface border border-border rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-sm hover:border-royal transition"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-walnut-soft text-walnut font-semibold">
                    {card.topicName}
                  </span>
                  <span className="text-muted inline-flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Tap to flip
                  </span>
                </div>

                <div className="py-6 text-center">
                  <p className="font-serif text-xl sm:text-2xl font-semibold leading-snug">
                    {fcFlipped ? card.back : card.front}
                  </p>
                </div>

                <div className="text-center text-[11px] text-muted">
                  {fcFlipped ? 'Rate recall below to schedule next SM-2 interval' : 'Think of your answer before flipping'}
                </div>
              </div>

              {fcFlipped && (
                <div className="grid grid-cols-4 gap-2">
                  <button onClick={() => rateFlashcard(1)} className="py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-semibold">
                    Forgot (1d)
                  </button>
                  <button onClick={() => rateFlashcard(3)} className="py-2.5 rounded-xl bg-walnut-soft border border-walnut/30 text-xs font-semibold">
                    Hard
                  </button>
                  <button onClick={() => rateFlashcard(4)} className="py-2.5 rounded-xl bg-royal-soft border border-royal/30 text-xs font-semibold text-royal">
                    Good
                  </button>
                  <button onClick={() => rateFlashcard(5)} className="py-2.5 rounded-xl bg-royal text-white text-xs font-semibold">
                    Easy
                  </button>
                </div>
              )}
            </div>
          );
        })()
      )}

      {/* MODE 5: INTERVIEW PREP */}
      {mode === 'interview' && (
        <div className="space-y-4">
          {INTERVIEW_QA.map((item) => (
            <div key={item.id} className="bg-surface border border-border rounded-2xl p-5 space-y-3">
              <span className="text-[11px] font-semibold uppercase text-walnut">{item.category}</span>
              <h3 className="font-serif text-lg font-semibold">{item.question}</h3>
              <p className="text-xs text-muted">
                <strong>What Interviewers Look For:</strong> {item.whatTheyLookFor}
              </p>
              <div className="p-3.5 rounded-xl bg-elevated border border-border text-xs leading-relaxed">
                <strong className="text-royal block mb-1">High-Scoring Sample Answer:</strong>
                {item.sampleAnswer}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
