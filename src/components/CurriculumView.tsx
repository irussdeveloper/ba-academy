import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft, BookOpen, Bookmark, Check, CheckCircle2, ChevronRight,
  Copy, Download, Edit3, FileText, Layers, Search
} from 'lucide-react';
import { db } from '../db/database';
import { BA_LESSONS } from '../data/curriculum';
import { BA_GLOSSARY, BA_TEMPLATES, REFERENCE_SHEETS } from '../data/templatesAndGlossary';
import MermaidDiagram from './MermaidDiagram';
import { Difficulty } from '../types/academy';

interface Props {
  userId: number;
  isDark: boolean;
  initialSubTab?: 'lessons' | 'templates' | 'library';
  initialSelectedId?: string;
}

export default function CurriculumView({
  userId,
  isDark,
  initialSubTab = 'lessons',
  initialSelectedId,
}: Props) {
  const [subTab, setSubTab] = useState<'lessons' | 'templates' | 'library'>(initialSubTab);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    initialSubTab === 'lessons' && initialSelectedId ? initialSelectedId : null
  );
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | Difficulty>('all');

  const [activeTemplateId, setActiveTemplateId] = useState<string>(
    initialSubTab === 'templates' && initialSelectedId ? initialSelectedId : BA_TEMPLATES[0].id
  );
  const [templateDraft, setTemplateDraft] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const [libSearch, setLibSearch] = useState('');
  const [libCategory, setLibCategory] = useState<string>('All');

  const [noteText, setNoteText] = useState('');
  const [noteSavedMsg, setNoteSavedMsg] = useState('');

  useEffect(() => {
    setSubTab(initialSubTab);
    if (initialSubTab === 'lessons' && initialSelectedId) {
      setSelectedLessonId(initialSelectedId);
    } else if (initialSubTab === 'templates' && initialSelectedId) {
      setActiveTemplateId(initialSelectedId);
    }
  }, [initialSubTab, initialSelectedId]);

  const progressList =
    useLiveQuery(() => db.lessonProgress.where({ userId }).toArray(), [userId]) ?? [];
  const bookmarks =
    useLiveQuery(() => db.bookmarks.where({ userId }).toArray(), [userId]) ?? [];
  const existingNote = useLiveQuery(
    () =>
      selectedLessonId
        ? db.notes.where({ userId, lessonId: selectedLessonId }).first()
        : undefined,
    [userId, selectedLessonId]
  );

  useEffect(() => {
    setNoteText(existingNote?.content ?? '');
    setNoteSavedMsg('');
  }, [existingNote, selectedLessonId]);

  const activeTemplate = useMemo(
    () => BA_TEMPLATES.find((t) => t.id === activeTemplateId) ?? BA_TEMPLATES[0],
    [activeTemplateId]
  );

  useEffect(() => {
    setTemplateDraft(activeTemplate.content);
  }, [activeTemplate]);

  const completedSet = useMemo(
    () => new Set(progressList.filter((p) => p.completed).map((p) => p.lessonId)),
    [progressList]
  );

  const bookmarkSet = useMemo(
    () => new Set(bookmarks.map((b) => `${b.itemType}:${b.itemId}`)),
    [bookmarks]
  );

  const modules = useMemo(
    () => Array.from(new Set(BA_LESSONS.map((l) => l.moduleName))),
    []
  );

  const filteredLessons = useMemo(() => {
    return BA_LESSONS.filter((l) => {
      const modOk = selectedModule === 'all' || l.moduleName === selectedModule;
      const diffOk = selectedDifficulty === 'all' || l.difficulty === selectedDifficulty;
      return modOk && diffOk;
    });
  }, [selectedModule, selectedDifficulty]);

  const activeLesson = useMemo(
    () => BA_LESSONS.find((l) => l.id === selectedLessonId) ?? null,
    [selectedLessonId]
  );

  async function toggleBookmark(
    itemType: 'lesson' | 'template' | 'glossary',
    itemId: string,
    title: string
  ) {
    const existing = await db.bookmarks
      .where({ userId, itemType, itemId })
      .first();
    if (existing?.id) {
      await db.bookmarks.delete(existing.id);
    } else {
      await db.bookmarks.add({
        userId,
        itemType,
        itemId,
        title,
        createdAt: new Date().toISOString(),
      });
    }
  }

  async function toggleLessonComplete(lessonId: string, moduleId: string) {
    const existing = await db.lessonProgress
      .where({ userId, lessonId })
      .first();
    const now = new Date().toISOString();
    const today = now.split('T')[0];

    if (existing?.id) {
      const nextCompleted = !existing.completed;
      await db.lessonProgress.update(existing.id, {
        completed: nextCompleted,
        masteryScore: nextCompleted ? 100 : 40,
        lastStudiedAt: now,
      });
    } else {
      await db.lessonProgress.add({
        userId,
        lessonId,
        moduleId,
        completed: true,
        timeSpentSeconds: 900,
        masteryScore: 100,
        lastStudiedAt: now,
      });
      const act = await db.dailyActivity.where({ userId, date: today }).first();
      if (act?.id) {
        await db.dailyActivity.update(act.id, {
          lessonsCompleted: act.lessonsCompleted + 1,
        });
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

  async function saveLessonNote() {
    if (!activeLesson) return;
    const now = new Date().toISOString();
    if (existingNote?.id) {
      await db.notes.update(existingNote.id, {
        content: noteText,
        updatedAt: now,
      });
    } else {
      await db.notes.add({
        userId,
        lessonId: activeLesson.id,
        title: activeLesson.title,
        content: noteText,
        updatedAt: now,
      });
    }
    setNoteSavedMsg('Saved offline!');
    setTimeout(() => setNoteSavedMsg(''), 2500);
  }

  function downloadMarkdown(filename: string, content: string) {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadLessonPack() {
    if (!activeLesson) return;
    const md = `# ${activeLesson.title}
**Module:** ${activeLesson.moduleName} | **Level:** ${activeLesson.difficulty.toUpperCase()}

## Summary
${activeLesson.summary}

## Core Concepts
${activeLesson.plainEnglish.map((p) => p).join('\n\n')}

## Key Takeaways
${activeLesson.keyPoints.map((k) => `- ${k}`).join('\n')}

## Real Business Scenario (${activeLesson.realExample.companyContext})
- **Situation:** ${activeLesson.realExample.scenario}
- **BA Action:** ${activeLesson.realExample.baAction}

## Practical Assignment
${activeLesson.assignment}

## My Personal Notes
${noteText || '_No personal notes yet._'}
`;
    downloadMarkdown(`${activeLesson.id}-study-pack.md`, md);
  }

  const filteredGlossary = useMemo(() => {
    return BA_GLOSSARY.filter((g) => {
      const catOk = libCategory === 'All' || g.category === libCategory;
      const q = libSearch.trim().toLowerCase();
      const textOk =
        !q ||
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [libSearch, libCategory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => {
            setSubTab('lessons');
            setSelectedLessonId(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'lessons'
              ? 'bg-royal text-white'
              : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Core Syllabus ({completedSet.size}/{BA_LESSONS.length})
        </button>
        <button
          onClick={() => setSubTab('templates')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'templates'
              ? 'bg-royal text-white'
              : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          BA Template Studio (BRD / FRD / SRS)
        </button>
        <button
          onClick={() => setSubTab('library')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'library'
              ? 'bg-royal text-white'
              : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Glossary & Formula Sheets
        </button>
      </div>

      {subTab === 'lessons' && !activeLesson && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center justify-between bg-surface border border-border rounded-2xl p-4">
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="px-3 py-2 rounded-xl bg-elevated border border-border text-xs font-medium focus:outline-none focus:border-royal"
              >
                <option value="all">All Modules ({BA_LESSONS.length})</option>
                {modules.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value as 'all' | Difficulty)}
                className="px-3 py-2 rounded-xl bg-elevated border border-border text-xs font-medium focus:outline-none focus:border-royal"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="text-xs text-muted">🟢 All lessons & diagrams available offline</div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {filteredLessons.map((lesson) => {
              const isDone = completedSet.has(lesson.id);
              const isBookmarked = bookmarkSet.has(`lesson:${lesson.id}`);
              return (
                <div
                  key={lesson.id}
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className="cursor-pointer bg-surface border border-border rounded-2xl p-5 hover:border-royal transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-walnut uppercase tracking-wide">
                        {lesson.moduleName}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isBookmarked && <Bookmark className="w-3.5 h-3.5 text-walnut fill-current" />}
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-elevated border border-border capitalize font-medium">
                          {lesson.difficulty}
                        </span>
                      </div>
                    </div>
                    <h3 className="font-serif text-lg font-semibold leading-snug">{lesson.title}</h3>
                    <p className="text-xs text-muted line-clamp-2">{lesson.summary}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                    <span className="text-muted">⏱ {lesson.estimatedMinutes} min read + assignment</span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-royal font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-ink font-medium">
                        Study <ChevronRight className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'lessons' && activeLesson && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setSelectedLessonId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border border-border text-xs font-medium hover:border-royal"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Syllabus
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => toggleBookmark('lesson', activeLesson.id, activeLesson.title)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition ${
                  bookmarkSet.has(`lesson:${activeLesson.id}`)
                    ? 'bg-walnut-soft border-walnut text-walnut'
                    : 'bg-surface border-border text-muted hover:text-ink'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {bookmarkSet.has(`lesson:${activeLesson.id}`) ? 'Bookmarked' : 'Bookmark'}
              </button>

              <button
                onClick={downloadLessonPack}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border border-border text-xs font-medium hover:border-royal"
              >
                <Download className="w-3.5 h-3.5" /> Download Study Pack (.md)
              </button>

              <button
                onClick={() => toggleLessonComplete(activeLesson.id, activeLesson.moduleId)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  completedSet.has(activeLesson.id)
                    ? 'bg-royal-soft text-royal border border-royal/40'
                    : 'bg-royal text-white hover:opacity-90'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {completedSet.has(activeLesson.id) ? 'Completed' : 'Mark Complete'}
              </button>
            </div>
          </div>

          <article className="bg-surface border border-border rounded-3xl p-5 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-border pb-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-royal-soft text-royal font-semibold">
                  🟢 Offline Core Curriculum
                </span>
                <span className="text-muted">
                  {activeLesson.moduleName} • {activeLesson.difficulty.toUpperCase()} • {activeLesson.estimatedMinutes} min
                </span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold">{activeLesson.title}</h2>
              <p className="text-sm text-muted">{activeLesson.summary}</p>
            </div>

            <div className="space-y-4 text-sm leading-relaxed">
              {activeLesson.plainEnglish.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-elevated border border-border space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-royal">Key BA Takeaways</h3>
              <ul className="space-y-1.5 text-sm">
                {activeLesson.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-royal font-bold mt-0.5">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <MermaidDiagram
              chart={activeLesson.mermaidCode}
              title={activeLesson.mermaidTitle}
              isDark={isDark}
            />

            <div className="p-5 rounded-2xl bg-walnut-soft border border-walnut/25 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-walnut">
                Real Business Scenario — {activeLesson.realExample.companyContext}
              </div>
              <p className="text-sm"><strong>Situation:</strong> {activeLesson.realExample.scenario}</p>
              <p className="text-sm"><strong>How the BA Solved It:</strong> {activeLesson.realExample.baAction}</p>
            </div>

            <div className="p-5 rounded-2xl border-2 border-dashed border-royal/40 bg-royal-soft/30 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-royal">
                Practical Assignment (Write Below in Your Notes)
              </div>
              <p className="text-sm">{activeLesson.assignment}</p>
            </div>
          </article>

          <div className="bg-surface border border-border rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-walnut" />
                My Personal Notes & Assignment Response
              </h3>
              <span className="text-xs text-royal font-medium">{noteSavedMsg}</span>
            </div>
            <textarea
              rows={5}
              placeholder="Write your key insights or complete the assignment above..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-elevated border border-border text-sm focus:outline-none focus:border-royal"
            />
            <button
              onClick={saveLessonNote}
              className="px-4 py-2 rounded-xl bg-royal text-white text-xs font-semibold hover:opacity-90"
            >
              Save Notes Offline
            </button>
          </div>
        </div>
      )}

      {subTab === 'templates' && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="space-y-2.5">
            {BA_TEMPLATES.map((tpl) => {
              const active = tpl.id === activeTemplate.id;
              return (
                <button
                  key={tpl.id}
                  onClick={() => setActiveTemplateId(tpl.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition space-y-1 ${
                    active ? 'bg-royal-soft border-royal text-ink' : 'bg-surface border-border hover:border-royal/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-walnut-soft text-walnut">
                      {tpl.code}
                    </span>
                    {bookmarkSet.has(`template:${tpl.id}`) && (
                      <Bookmark className="w-3.5 h-3.5 text-walnut fill-current" />
                    )}
                  </div>
                  <div className="font-semibold text-sm pt-1">{tpl.title}</div>
                  <div className="text-xs text-muted">{tpl.purpose}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-2 bg-surface border border-border rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
              <div>
                <h2 className="font-serif text-xl font-semibold">{activeTemplate.title}</h2>
                <p className="text-xs text-muted"><strong>When to use:</strong> {activeTemplate.whenToUse}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => toggleBookmark('template', activeTemplate.id, activeTemplate.title)}
                  className="px-3 py-1.5 rounded-xl border border-border text-xs font-medium hover:bg-elevated"
                >
                  {bookmarkSet.has(`template:${activeTemplate.id}`) ? '★ Saved' : '☆ Bookmark'}
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(templateDraft);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-medium hover:bg-elevated"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-royal" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={() => downloadMarkdown(`${activeTemplate.code.toLowerCase()}-template.md`, templateDraft)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-royal text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Download .md
                </button>
              </div>
            </div>

            <textarea
              rows={18}
              value={templateDraft}
              onChange={(e) => setTemplateDraft(e.target.value)}
              className="w-full p-4 rounded-xl bg-elevated border border-border font-mono text-xs leading-relaxed focus:outline-none focus:border-royal"
            />
          </div>
        </div>
      )}

      {subTab === 'library' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            {REFERENCE_SHEETS.map((sheet) => (
              <div key={sheet.id} className="bg-surface border border-border rounded-2xl p-5 space-y-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold">{sheet.title}</h3>
                  <p className="text-xs text-muted">{sheet.subtitle}</p>
                </div>
                <div className="space-y-2 pt-2 border-t border-border">
                  {sheet.items.map((item) => (
                    <div key={item.label} className="text-xs space-y-0.5">
                      <div className="font-semibold text-royal">{item.label}</div>
                      <div className="text-muted">{item.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-surface border border-border rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif text-xl font-semibold">
                Business Analyst Glossary ({filteredGlossary.length} terms)
              </h3>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Filter terms..."
                    value={libSearch}
                    onChange={(e) => setLibSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-elevated border border-border text-xs focus:outline-none focus:border-royal"
                  />
                </div>
                <select
                  value={libCategory}
                  onChange={(e) => setLibCategory(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-elevated border border-border text-xs"
                >
                  {['All', 'BA Core', 'Agile', 'Modeling', 'Strategy', 'Technical'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {filteredGlossary.map((g) => (
                <div key={g.id} className="p-4 rounded-xl bg-elevated/70 border border-border space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm">{g.term}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface border border-border text-walnut font-medium">
                        {g.category}
                      </span>
                      <button
                        onClick={() => toggleBookmark('glossary', g.id, g.term)}
                        className="text-muted hover:text-walnut"
                        title="Bookmark term"
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            bookmarkSet.has(`glossary:${g.id}`) ? 'text-walnut fill-current' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed">{g.definition}</p>
                  <p className="text-[11px] text-muted"><strong>Example:</strong> {g.example}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
