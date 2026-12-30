import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Briefcase, CheckCircle2, DollarSign, Edit3, ExternalLink,
  Globe, Send, Sparkles, TrendingUp
} from 'lucide-react';
import { db } from '../db/database';
import { ACUMEN_TOPICS, INDUSTRY_CASES } from '../data/acumenData';

interface Props {
  userId: number;
  aiApiKey?: string;
}

type SubTab = 'simulators' | 'topics' | 'cases' | 'online';

export default function AcumenAndAiView({ userId, aiApiKey }: Props) {
  const [subTab, setSubTab] = useState<SubTab>('simulators');

  // Unit Economics Simulator state
  const [arpu, setArpu] = useState(90);
  const [gmPct, setGmPct] = useState(78);
  const [churnPct, setChurnPct] = useState(4);
  const [cac, setCac] = useState(750);

  // Discount Impact Simulator state
  const [basePrice, setBasePrice] = useState(100);
  const [baseMarginPct, setBaseMarginPct] = useState(35);
  const [discountPct, setDiscountPct] = useState(10);

  // Case study state
  const [selectedCaseId, setSelectedCaseId] = useState(INDUSTRY_CASES[0].id);
  const [showCaseSolution, setShowCaseSolution] = useState(false);
  const [caseNote, setCaseNote] = useState('');
  const [caseSavedMsg, setCaseSavedMsg] = useState('');

  // Online Research & AI Tutor state
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [researchQuery, setResearchQuery] = useState('Unit economics');
  const [wikiResult, setWikiResult] = useState<{ title: string; extract: string; url: string } | null>(null);
  const [wikiError, setWikiError] = useState('');
  const [wikiLoading, setWikiLoading] = useState(false);

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const progress =
    useLiveQuery(() => db.lessonProgress.where({ userId }).toArray(), [userId]) ?? [];
  const existingCaseNote = useLiveQuery(
    () => db.notes.where({ userId, lessonId: selectedCaseId }).first(),
    [userId, selectedCaseId]
  );

  useEffect(() => {
    setCaseNote(existingCaseNote?.content ?? '');
    setCaseSavedMsg('');
    setShowCaseSolution(false);
  }, [existingCaseNote, selectedCaseId]);

  const completedSet = useMemo(
    () => new Set(progress.filter((p) => p.completed).map((p) => p.lessonId)),
    [progress]
  );

  // Unit economics calculations
  const unitMetrics = useMemo(() => {
    const gm = Math.max(0, gmPct) / 100;
    const churn = Math.max(0.1, churnPct) / 100;
    const monthlyGrossProfit = arpu * gm;
    const paybackMonths = monthlyGrossProfit > 0 ? cac / monthlyGrossProfit : 0;
    const ltv = monthlyGrossProfit / churn;
    const ltvCac = cac > 0 ? ltv / cac : 0;
    return {
      monthlyGrossProfit: monthlyGrossProfit.toFixed(1),
      paybackMonths: paybackMonths.toFixed(1),
      ltv: ltv.toFixed(0),
      ltvCac: ltvCac.toFixed(2),
      healthy: ltvCac >= 3 && paybackMonths <= 12,
    };
  }, [arpu, gmPct, churnPct, cac]);

  // Discount impact calculations
  const discountMetrics = useMemo(() => {
    const unitCost = basePrice * (1 - baseMarginPct / 100);
    const oldProfit = basePrice - unitCost;
    const newPrice = basePrice * (1 - discountPct / 100);
    const newProfit = newPrice - unitCost;
    const profitDropPct = oldProfit > 0 ? ((oldProfit - newProfit) / oldProfit) * 100 : 0;
    const extraVolumePct = newProfit > 0 ? ((oldProfit / newProfit) - 1) * 100 : Infinity;
    return {
      newPrice: newPrice.toFixed(2),
      oldProfit: oldProfit.toFixed(2),
      newProfit: newProfit.toFixed(2),
      profitDropPct: profitDropPct.toFixed(1),
      extraVolumePct: Number.isFinite(extraVolumePct) ? extraVolumePct.toFixed(0) : 'Impossible (Loss)',
    };
  }, [basePrice, baseMarginPct, discountPct]);

  async function toggleAcumenComplete(id: string) {
    const existing = await db.lessonProgress.where({ userId, lessonId: id }).first();
    const now = new Date().toISOString();
    if (existing?.id) {
      await db.lessonProgress.update(existing.id, {
        completed: !existing.completed,
        masteryScore: !existing.completed ? 100 : 40,
        lastStudiedAt: now,
      });
    } else {
      await db.lessonProgress.add({
        userId,
        lessonId: id,
        moduleId: 'acumen',
        completed: true,
        timeSpentSeconds: 900,
        masteryScore: 100,
        lastStudiedAt: now,
      });
    }
  }

  async function saveCaseNote() {
    const activeCase = INDUSTRY_CASES.find((c) => c.id === selectedCaseId)!;
    const now = new Date().toISOString();
    if (existingCaseNote?.id) {
      await db.notes.update(existingCaseNote.id, { content: caseNote, updatedAt: now });
    } else {
      await db.notes.add({
        userId,
        lessonId: activeCase.id,
        title: `Case: ${activeCase.title}`,
        content: caseNote,
        updatedAt: now,
      });
    }
    setCaseSavedMsg('Saved offline!');
    setTimeout(() => setCaseSavedMsg(''), 2500);
  }

  async function runVerifiedWebLookup() {
    if (!isOnline) {
      setWikiError('You are offline. Reconnect to fetch live verified web summaries.');
      return;
    }
    setWikiLoading(true);
    setWikiError('');
    setWikiResult(null);
    try {
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(researchQuery.trim())}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('No exact Wikipedia article found. Try a broader term like "Gross margin" or "Customer lifetime value".');
      const data = await res.json();
      setWikiResult({
        title: data.title,
        extract: data.extract,
        url: data.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(researchQuery.trim())}`,
      });
    } catch (err) {
      setWikiError((err as Error).message);
    } finally {
      setWikiLoading(false);
    }
  }

  async function askAiTutor() {
    if (!isOnline) {
      setAiError('AI Tutor requires internet connectivity.');
      return;
    }
    const key = aiApiKey?.trim();
    if (!key) {
      setAiError('Add your optional OpenAI (sk-...) or Gemini (AIza...) API key inside Sync & Settings to enable AI Tutor.');
      return;
    }
    if (!aiPrompt.trim()) return;

    setAiLoading(true);
    setAiError('');
    setAiReply('');

    const systemInstruction = 'You are a Senior Principal Business Analyst mentor. Explain clearly with practical business examples, structured bullet points, and edge cases.';

    try {
      if (key.startsWith('AIza')) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemInstruction}\n\nStudent Question: ${aiPrompt}` }] }],
            }),
          }
        );
        if (!res.ok) throw new Error(`Gemini API error (${res.status}). Verify your API key.`);
        const data = await res.json();
        const txt = data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'No response returned.';
        setAiReply(txt);
      } else {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: aiPrompt },
            ],
          }),
        });
        if (!res.ok) throw new Error(`OpenAI API error (${res.status}). Verify your API key.`);
        const data = await res.json();
        setAiReply(data.choices?.[0]?.message?.content ?? 'No response returned.');
      }
    } catch (err) {
      setAiError((err as Error).message);
    } finally {
      setAiLoading(false);
    }
  }

  const activeCase = INDUSTRY_CASES.find((c) => c.id === selectedCaseId) ?? INDUSTRY_CASES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSubTab('simulators')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'simulators' ? 'bg-royal text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" /> Financial & Pricing Simulators
        </button>
        <button
          onClick={() => setSubTab('topics')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'topics' ? 'bg-royal text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" /> Strategy & P&L Playbooks
        </button>
        <button
          onClick={() => setSubTab('cases')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'cases' ? 'bg-royal text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" /> Industry Case Studies ({INDUSTRY_CASES.length})
        </button>
        <button
          onClick={() => setSubTab('online')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'online' ? 'bg-royal text-white' : 'bg-surface border border-border text-muted hover:text-ink'
          }`}
        >
          <Globe className="w-3.5 h-3.5" /> Online Web Research & AI Tutor
        </button>
      </div>

      {/* SIMULATORS */}
      {subTab === 'simulators' && (
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <span className="text-[11px] font-semibold uppercase text-royal">🟢 Offline Decision Simulator #1</span>
              <h2 className="font-serif text-xl font-semibold">SaaS / Subscription Unit Economics Lab</h2>
              <p className="text-xs text-muted">Adjust real business levers to test whether customer acquisition scales profitably.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="text-xs space-y-1">
                <span className="text-muted">Monthly ARPU ($)</span>
                <input type="number" value={arpu} onChange={(e) => setArpu(Number(e.target.value))} className="w-full p-2.5 rounded-xl bg-elevated border border-border font-mono" />
              </label>
              <label className="text-xs space-y-1">
                <span className="text-muted">Gross Margin (%)</span>
                <input type="number" value={gmPct} onChange={(e) => setGmPct(Number(e.target.value))} className="w-full p-2.5 rounded-xl bg-elevated border border-border font-mono" />
              </label>
              <label className="text-xs space-y-1">
                <span className="text-muted">Monthly Churn (%)</span>
                <input type="number" step="0.5" value={churnPct} onChange={(e) => setChurnPct(Number(e.target.value))} className="w-full p-2.5 rounded-xl bg-elevated border border-border font-mono" />
              </label>
              <label className="text-xs space-y-1">
                <span className="text-muted">CAC ($)</span>
                <input type="number" value={cac} onChange={(e) => setCac(Number(e.target.value))} className="w-full p-2.5 rounded-xl bg-elevated border border-border font-mono" />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-elevated"><div className="text-[11px] text-muted">Gross Profit / Mo</div><div className="text-lg font-bold font-mono">${unitMetrics.monthlyGrossProfit}</div></div>
              <div className="p-3.5 rounded-2xl bg-elevated"><div className="text-[11px] text-muted">CAC Payback</div><div className="text-lg font-bold font-mono">{unitMetrics.paybackMonths} mos</div></div>
              <div className="p-3.5 rounded-2xl bg-elevated"><div className="text-[11px] text-muted">Gross LTV</div><div className="text-lg font-bold font-mono text-royal">${unitMetrics.ltv}</div></div>
              <div className="p-3.5 rounded-2xl bg-elevated"><div className="text-[11px] text-muted">LTV : CAC Ratio</div><div className={`text-lg font-bold font-mono ${unitMetrics.healthy ? 'text-royal' : 'text-walnut'}`}>{unitMetrics.ltvCac}x</div></div>
            </div>

            <div className={`p-3.5 rounded-xl text-xs border ${unitMetrics.healthy ? 'bg-royal-soft border-royal/30 text-royal' : 'bg-walnut-soft border-walnut/30 text-walnut'}`}>
              <strong>BA Strategic Verdict:</strong> {unitMetrics.healthy
                ? 'Healthy Economics (LTV:CAC >= 3x and Payback <= 12m). Safe to scale acquisition spend.'
                : 'Fragile Economics! Either lower CAC, raise ARPU/Gross Margin, or reduce monthly churn before scaling ads.'}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <span className="text-[11px] font-semibold uppercase text-walnut">🟢 Offline Decision Simulator #2</span>
              <h2 className="font-serif text-xl font-semibold">Pricing & Discount Margin-Erosion Lab</h2>
              <p className="text-xs text-muted">See why careless 10–20% discounts require massive volume increases just to break even on profit.</p>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-xs space-y-1">
                <span className="text-muted">Original Selling Price ($)</span>
                <input type="number" value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))} className="w-full p-2.5 rounded-xl bg-elevated border border-border font-mono" />
              </label>
              <label className="text-xs space-y-1">
                <span className="text-muted">Base Gross Margin (%)</span>
                <input type="number" value={baseMarginPct} onChange={(e) => setBaseMarginPct(Number(e.target.value))} className="w-full p-2.5 rounded-xl bg-elevated border border-border font-mono" />
              </label>
              <label className="text-xs space-y-1">
                <span className="text-muted">Proposed Discount (%)</span>
                <input type="number" value={discountPct} onChange={(e) => setDiscountPct(Number(e.target.value))} className="w-full p-2.5 rounded-xl bg-elevated border border-border font-mono" />
              </label>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-elevated"><div className="text-[11px] text-muted">Discounted Price</div><div className="text-lg font-bold font-mono">${discountMetrics.newPrice}</div></div>
              <div className="p-3.5 rounded-2xl bg-elevated"><div className="text-[11px] text-muted">Profit / Unit Drop</div><div className="text-lg font-bold font-mono text-walnut">${discountMetrics.oldProfit} → ${discountMetrics.newProfit} (-{discountMetrics.profitDropPct}%)</div></div>
              <div className="p-3.5 rounded-2xl bg-elevated"><div className="text-[11px] text-muted">Extra Volume Needed to Break Even</div><div className="text-lg font-bold font-mono text-royal">+{discountMetrics.extraVolumePct}%</div></div>
            </div>
          </div>
        </div>
      )}

      {/* STRATEGY & FINANCIAL PLAYBOOKS */}
      {subTab === 'topics' && (
        <div className="space-y-4">
          {ACUMEN_TOPICS.map((t) => {
            const done = completedSet.has(t.id);
            return (
              <article key={t.id} className="bg-surface border border-border rounded-3xl p-5 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-walnut">{t.pillar}</span>
                    <h2 className="font-serif text-xl font-semibold">{t.title}</h2>
                  </div>
                  <button
                    onClick={() => toggleAcumenComplete(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold ${
                      done ? 'bg-royal-soft text-royal border border-royal/30' : 'bg-royal text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {done ? 'Mastered' : 'Mark Mastered'}
                  </button>
                </div>

                <p className="text-sm text-muted">{t.summary}</p>
                <div className="space-y-2.5 text-sm leading-relaxed">
                  {t.plainEnglish.map((p, i) => <p key={i}>{p}</p>)}
                </div>

                <div className="p-4 rounded-2xl bg-elevated border border-border space-y-1.5 text-xs">
                  <strong className="text-royal uppercase block">Key Takeaways</strong>
                  {t.keyTakeaways.map((k, i) => <div key={i}>• {k}</div>)}
                </div>

                <div className="p-3.5 rounded-xl bg-walnut-soft text-xs">
                  <strong className="text-walnut">BA Thinking Prompt:</strong> {t.baChecklist}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* INDUSTRY CASE STUDIES */}
      {subTab === 'cases' && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="space-y-2.5">
            {INDUSTRY_CASES.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCaseId(c.id)}
                className={`w-full text-left p-4 rounded-2xl border transition space-y-1 ${
                  c.id === activeCase.id ? 'bg-royal-soft border-royal' : 'bg-surface border-border hover:border-royal/50'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase text-walnut">
                  <span>{c.industry}</span>
                  <span>{c.difficulty}</span>
                </div>
                <div className="font-serif text-base font-semibold">{c.title}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-surface border border-border rounded-3xl p-5 sm:p-7 space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase text-walnut">{activeCase.industry} Case Study</span>
                <h2 className="font-serif text-2xl font-semibold mt-0.5">{activeCase.title}</h2>
              </div>
              <p className="text-sm leading-relaxed">{activeCase.context}</p>

              <div className="p-4 rounded-2xl bg-elevated border border-border space-y-1.5 text-xs">
                <strong className="text-royal uppercase block">Data & Operational Clues</strong>
                {activeCase.dataClues.map((d, i) => <div key={i}>• {d}</div>)}
              </div>

              <div className="p-4 rounded-2xl bg-walnut-soft border border-walnut/25 text-sm">
                <strong className="text-walnut block text-xs uppercase mb-1">Your BA Challenge</strong>
                {activeCase.challengeQuestion}
              </div>

              <button
                onClick={() => setShowCaseSolution((s) => !s)}
                className="px-4 py-2 rounded-xl border border-border bg-elevated text-xs font-semibold hover:border-royal"
              >
                {showCaseSolution ? 'Hide Model BA Solution' : 'Reveal Model BA Solution'}
              </button>

              {showCaseSolution && (
                <div className="p-4 rounded-2xl bg-royal-soft border border-royal/30 text-xs leading-relaxed">
                  <strong className="text-royal block mb-1">Principal BA Solution:</strong>
                  {activeCase.modelBaSolution}
                </div>
              )}
            </div>

            <div className="bg-surface border border-border rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-walnut" /> My Case Analysis Notes
                </h3>
                <span className="text-xs text-royal">{caseSavedMsg}</span>
              </div>
              <textarea
                rows={4}
                value={caseNote}
                onChange={(e) => setCaseNote(e.target.value)}
                placeholder="Draft your root cause diagnosis and 3 recommendations before checking the solution..."
                className="w-full p-3.5 rounded-xl bg-elevated border border-border text-sm focus:outline-none focus:border-royal"
              />
              <button onClick={saveCaseNote} className="px-4 py-2 rounded-xl bg-royal text-white text-xs font-semibold">
                Save Case Notes Offline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ONLINE WEB RESEARCH & AI TUTOR */}
      {subTab === 'online' && (
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Verified Web Source */}
          <div className="bg-surface border border-border rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold">
                🔵 Verified Web Source (Wikipedia)
              </span>
              <span className="text-xs text-muted">{isOnline ? 'Online' : 'Offline'}</span>
            </div>
            <h2 className="font-serif text-xl font-semibold">Live Concept & Industry Research</h2>
            <p className="text-xs text-muted">
              Fetches live verified encyclopedia summaries with source links when internet is available (zero API key required).
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={researchQuery}
                onChange={(e) => setResearchQuery(e.target.value)}
                placeholder="e.g., Unit economics, EBITDA, Porter's five forces..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-elevated border border-border text-xs focus:outline-none focus:border-royal"
              />
              <button
                disabled={wikiLoading}
                onClick={runVerifiedWebLookup}
                className="px-4 py-2 rounded-xl bg-royal text-white text-xs font-semibold disabled:opacity-50"
              >
                {wikiLoading ? 'Searching...' : 'Search Web'}
              </button>
            </div>

            {wikiError && <div className="p-3 rounded-xl bg-red-500/10 text-xs text-red-600">{wikiError}</div>}

            {wikiResult && (
              <div className="p-4 rounded-2xl bg-elevated border border-border space-y-2 text-xs leading-relaxed">
                <div className="font-semibold text-sm">{wikiResult.title}</div>
                <p>{wikiResult.extract}</p>
                <a
                  href={wikiResult.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-royal font-semibold underline pt-1"
                >
                  Read Verified Source <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>

          {/* AI Tutor */}
          <div className="bg-surface border border-border rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold">
                🟣 AI Tutor Explanation
              </span>
              <span className="text-xs text-muted">{aiApiKey ? 'API Key Ready' : 'No Key Set'}</span>
            </div>
            <h2 className="font-serif text-xl font-semibold">Ask Your Principal BA Mentor</h2>
            <p className="text-xs text-muted">
              Clearly separated from verified curriculum & web sources. Configure an optional OpenAI (<code>sk-...</code>) or Gemini (<code>AIza...</code>) key in <strong>Sync & Settings</strong>.
            </p>

            <textarea
              rows={3}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Ask anything: e.g., Review my BRD scope for a grocery delivery app, or explain SQL window frames..."
              className="w-full p-3 rounded-xl bg-elevated border border-border text-xs focus:outline-none focus:border-royal"
            />

            <button
              disabled={aiLoading}
              onClick={askAiTutor}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-walnut text-white text-xs font-semibold disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {aiLoading ? 'Thinking...' : 'Ask AI Tutor'}
              <Send className="w-3 h-3" />
            </button>

            {aiError && <div className="p-3 rounded-xl bg-walnut-soft text-xs text-walnut">{aiError}</div>}

            {aiReply && (
              <div className="p-4 rounded-2xl bg-elevated border border-purple-500/30 space-y-2 text-xs leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto">
                <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                  🟣 AI-Generated Explanation (Verify critical numbers & company policies)
                </div>
                {aiReply}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
