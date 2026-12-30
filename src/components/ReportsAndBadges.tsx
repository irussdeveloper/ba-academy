import { useMemo } from 'react';
import { Award, BarChart3, ShieldAlert } from 'lucide-react';
import { DailyActivity, QuizAttempt } from '../db/database';
import { QUIZ_QUESTIONS } from '../data/assessmentsData';

interface Props {
  activities: DailyActivity[];
  quizAttempts: QuizAttempt[];
  coreCompleted: number;
  coreTotal: number;
  techCompleted: number;
  techTotal: number;
  sqlSolved: number;
  sqlTotal: number;
  acumenCompleted: number;
  acumenTotal: number;
  streak: number;
}

export default function ReportsAndBadges({
  activities,
  quizAttempts,
  coreCompleted,
  coreTotal,
  techCompleted,
  techTotal,
  sqlSolved,
  sqlTotal,
  acumenCompleted,
  acumenTotal,
  streak,
}: Props) {
  const report = useMemo(() => {
    const now = new Date();
    const d7 = new Date(now);
    d7.setDate(now.getDate() - 7);
    const d30 = new Date(now);
    d30.setDate(now.getDate() - 30);
    const iso7 = d7.toISOString().split('T')[0];
    const iso30 = d30.toISOString().split('T')[0];

    let weekMins = 0, weekQ = 0, monthMins = 0, monthLessons = 0;
    for (const a of activities) {
      if (a.date >= iso7) {
        weekMins += a.minutesStudied;
        weekQ += a.questionsAnswered;
      }
      if (a.date >= iso30) {
        monthMins += a.minutesStudied;
        monthLessons += a.lessonsCompleted;
      }
    }
    return { weekMins, weekQ, monthMins, monthLessons };
  }, [activities]);

  const weakTopics = useMemo(() => {
    const map = new Map<string, { name: string; ok: number; tot: number }>();
    const qMap = new Map(QUIZ_QUESTIONS.map((q) => [q.id, q]));
    for (const a of quizAttempts) {
      const name = qMap.get(a.questionId)?.topicName ?? a.topicId;
      const cur = map.get(a.topicId) ?? { name, ok: 0, tot: 0 };
      cur.tot += 1;
      if (a.isCorrect) cur.ok += 1;
      map.set(a.topicId, cur);
    }
    return Array.from(map.values())
      .map((t) => ({ name: t.name, acc: Math.round((t.ok / t.tot) * 100), tot: t.tot }))
      .filter((t) => t.acc < 75);
  }, [quizAttempts]);

  const pillars = [
    { label: 'BA Core & Documentation', pct: Math.round((coreCompleted / coreTotal) * 100) },
    { label: 'Technical Toolkit (Excel/BI/APIs)', pct: Math.round((techCompleted / techTotal) * 100) },
    { label: 'SQL Query Mastery', pct: Math.round((sqlSolved / sqlTotal) * 100) },
    { label: 'Business Acumen Playbooks', pct: Math.round((acumenCompleted / acumenTotal) * 100) },
  ];

  const badges = [
    { name: 'First Discovery', unlocked: coreCompleted >= 1 || report.monthMins >= 5, desc: 'Started learning' },
    { name: '3-Day Consistency', unlocked: streak >= 3, desc: '3-day study streak' },
    { name: 'SQL Explorer', unlocked: sqlSolved >= 3, desc: 'Solved 3+ SQL labs' },
    { name: 'Quiz Sharpshooter', unlocked: quizAttempts.filter((a) => a.isCorrect).length >= 8, desc: '8+ correct answers' },
    { name: 'Tech-Savvy BA', unlocked: techCompleted >= 3, desc: '3+ tech modules' },
    { name: 'Strategy Mind', unlocked: acumenCompleted >= 2, desc: '2+ acumen playbooks' },
  ];

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="bg-surface border border-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-royal" /> Weekly & Monthly Report
          </h2>
          <span className="text-[11px] text-muted">Live Offline Analytics</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div className="p-2.5 rounded-xl bg-elevated"><div className="text-[10px] text-muted">7-Day Study</div><div className="font-bold text-sm mt-0.5">{report.weekMins}m</div></div>
          <div className="p-2.5 rounded-xl bg-elevated"><div className="text-[10px] text-muted">7-Day Quizzes</div><div className="font-bold text-sm mt-0.5">{report.weekQ}</div></div>
          <div className="p-2.5 rounded-xl bg-elevated"><div className="text-[10px] text-muted">30-Day Study</div><div className="font-bold text-sm mt-0.5 text-royal">{report.monthMins}m</div></div>
          <div className="p-2.5 rounded-xl bg-elevated"><div className="text-[10px] text-muted">30-Day Lessons</div><div className="font-bold text-sm mt-0.5 text-walnut">{report.monthLessons}</div></div>
        </div>

        <div className="space-y-2.5 pt-1">
          {pillars.map((p) => (
            <div key={p.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>{p.label}</span>
                <span className="font-mono font-semibold text-royal">{p.pct}%</span>
              </div>
              <div className="h-2 bg-elevated rounded-full overflow-hidden">
                <div className="h-full bg-royal rounded-full transition-all" style={{ width: `${p.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        {weakTopics.length > 0 && (
          <div className="p-3 rounded-xl bg-walnut-soft border border-walnut/25 text-xs flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-walnut shrink-0 mt-0.5" />
            <div>
              <strong className="text-walnut">Weak-Area Alert:</strong>{' '}
              {weakTopics.map((w) => `${w.name} (${w.acc}%)`).join(', ')} — open Practice → Smart Revision.
            </div>
          </div>
        )}
      </div>

      <div className="bg-surface border border-border rounded-2xl p-5 space-y-3">
        <h2 className="font-semibold text-base flex items-center gap-2">
          <Award className="w-4 h-4 text-walnut" /> Achievements ({badges.filter((b) => b.unlocked).length}/{badges.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {badges.map((b) => (
            <div
              key={b.name}
              className={`p-3 rounded-xl border text-xs space-y-1 ${
                b.unlocked
                  ? 'bg-royal-soft border-royal/40 text-ink'
                  : 'bg-elevated/50 border-border opacity-55'
              }`}
            >
              <div className="font-semibold">{b.unlocked ? '🏅 ' : '🔒 '}{b.name}</div>
              <div className="text-[11px] text-muted">{b.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
