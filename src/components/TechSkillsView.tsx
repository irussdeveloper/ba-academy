import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, CheckCircle2, ChevronRight, Code2, Copy, Check, Edit3 } from 'lucide-react';
import { db } from '../db/database';
import { TECH_MODULES, TechModule } from '../data/techModules';

interface Props {
  userId: number;
}

export default function TechSkillsView({ userId }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteMsg, setNoteMsg] = useState('');

  const progress =
    useLiveQuery(() => db.lessonProgress.where({ userId }).toArray(), [userId]) ?? [];
  const existingNote = useLiveQuery(
    () => (selectedId ? db.notes.where({ userId, lessonId: selectedId }).first() : undefined),
    [userId, selectedId]
  );

  useEffect(() => {
    setNoteText(existingNote?.content ?? '');
    setNoteMsg('');
  }, [existingNote, selectedId]);

  const completedSet = useMemo(
    () => new Set(progress.filter((p) => p.completed).map((p) => p.lessonId)),
    [progress]
  );

  const activeModule: TechModule | null = useMemo(
    () => TECH_MODULES.find((m) => m.id === selectedId) ?? null,
    [selectedId]
  );

  async function toggleComplete(mod: TechModule) {
    const existing = await db.lessonProgress.where({ userId, lessonId: mod.id }).first();
    const now = new Date().toISOString();
    const today = now.split('T')[0];

    if (existing?.id) {
      const next = !existing.completed;
      await db.lessonProgress.update(existing.id, {
        completed: next,
        masteryScore: next ? 100 : 40,
        lastStudiedAt: now,
      });
    } else {
      await db.lessonProgress.add({
        userId,
        lessonId: mod.id,
        moduleId: 'tech-skills',
        completed: true,
        timeSpentSeconds: 900,
        masteryScore: 100,
        lastStudiedAt: now,
      });
      const act = await db.dailyActivity.where({ userId, date: today }).first();
      if (act?.id) {
        await db.dailyActivity.update(act.id, { lessonsCompleted: act.lessonsCompleted + 1 });
      } else {
        await db.dailyActivity.add({
          userId,
          date: today,
          minutesStudied: 5,
          lessonsCompleted: 1,
          questionsAnswered: 0,
          sqlSolved: 0,
        });
      }
    }
  }

  async function saveNote() {
    if (!activeModule) return;
    const now = new Date().toISOString();
    if (existingNote?.id) {
      await db.notes.update(existingNote.id, { content: noteText, updatedAt: now });
    } else {
      await db.notes.add({
        userId,
        lessonId: activeModule.id,
        title: `${activeModule.toolName}: ${activeModule.title}`,
        content: noteText,
        updatedAt: now,
      });
    }
    setNoteMsg('Saved offline!');
    setTimeout(() => setNoteMsg(''), 2500);
  }

  if (!activeModule) {
    return (
      <div className="space-y-4">
        <div className="bg-surface border border-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold text-sm">Technical BA Toolkit ({TECH_MODULES.filter((m) => completedSet.has(m.id)).length}/{TECH_MODULES.length} completed)</h2>
            <p className="text-xs text-muted">Excel, Power BI, Tableau, Python, Stats, APIs, Jira & AI Tools</p>
          </div>
          <span className="text-xs text-royal font-medium">🟢 Available Offline</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {TECH_MODULES.map((m) => {
            const done = completedSet.has(m.id);
            return (
              <button
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className="text-left bg-surface border border-border rounded-2xl p-5 hover:border-royal transition flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase text-walnut">{m.toolName}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-elevated capitalize">{m.difficulty}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold leading-snug">{m.title}</h3>
                  <p className="text-xs text-muted line-clamp-2">{m.summary}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border text-xs w-full">
                  <span className="text-muted">Formulas + Scenario + Exercise</span>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-royal font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Completed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium">
                      Open <ChevronRight className="w-4 h-4" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border border-border text-xs font-medium hover:border-royal"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All Tech Modules
        </button>
        <button
          onClick={() => toggleComplete(activeModule)}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            completedSet.has(activeModule.id)
              ? 'bg-royal-soft text-royal border border-royal/40'
              : 'bg-royal text-white'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {completedSet.has(activeModule.id) ? 'Completed' : 'Mark Complete'}
        </button>
      </div>

      <article className="bg-surface border border-border rounded-3xl p-5 sm:p-8 space-y-6">
        <div className="space-y-1.5 border-b border-border pb-4">
          <span className="text-xs font-semibold uppercase text-walnut">{activeModule.toolName} • {activeModule.difficulty}</span>
          <h2 className="font-serif text-2xl font-semibold">{activeModule.title}</h2>
          <p className="text-sm text-muted">{activeModule.summary}</p>
        </div>

        <ul className="space-y-2 text-sm">
          {activeModule.concepts.map((c, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-royal font-bold">•</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>

        <div className="rounded-2xl border border-border bg-elevated p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-royal flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" /> {activeModule.codeTitle}
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(activeModule.codeSnippet);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-royal" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed">
            {activeModule.codeSnippet}
          </pre>
        </div>

        <div className="p-4 rounded-2xl bg-walnut-soft border border-walnut/25 text-sm">
          <strong className="text-walnut block text-xs uppercase mb-1">Real Business Scenario</strong>
          {activeModule.scenario}
        </div>

        <div className="p-4 rounded-2xl border-2 border-dashed border-royal/40 bg-royal-soft/30 text-sm">
          <strong className="text-royal block text-xs uppercase mb-1">Practical Exercise</strong>
          {activeModule.assignment}
        </div>
      </article>

      <div className="bg-surface border border-border rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-walnut" /> My Practice Notes
          </h3>
          <span className="text-xs text-royal">{noteMsg}</span>
        </div>
        <textarea
          rows={4}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Write your formulas, JQL, or solution here..."
          className="w-full p-3.5 rounded-xl bg-elevated border border-border text-sm focus:outline-none focus:border-royal"
        />
        <button onClick={saveNote} className="px-4 py-2 rounded-xl bg-royal text-white text-xs font-semibold">
          Save Notes Offline
        </button>
      </div>
    </div>
  );
}
