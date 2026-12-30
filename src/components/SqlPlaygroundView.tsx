import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import initSqlJs, { QueryExecResult, SqlDatabase } from 'sql.js';
import {
  CheckCircle2, Database, HelpCircle, Play, RotateCcw, Sparkles, Table as TableIcon
} from 'lucide-react';
import { db } from '../db/database';
import { SCHEMA_TABLES, SQL_CHALLENGES, SQL_SEED_SCRIPT, SqlChallenge } from '../data/sqlLabData';
import { Difficulty } from '../types/academy';

interface Props {
  userId: number;
}

export default function SqlPlaygroundView({ userId }: Props) {
  const [sqlDb, setSqlDb] = useState<SqlDatabase | null>(null);
  const [engineError, setEngineError] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [activeChallengeId, setActiveChallengeId] = useState<string>(SQL_CHALLENGES[0].id);

  const [queryText, setQueryText] = useState<string>(SQL_CHALLENGES[0].starterQuery);
  const [queryResult, setQueryResult] = useState<QueryExecResult | null>(null);
  const [queryError, setQueryError] = useState('');
  const [checkFeedback, setCheckFeedback] = useState<{ passed: boolean; msg: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showSchema, setShowSchema] = useState(true);

  const submissions =
    useLiveQuery(() => db.sqlSubmissions.where({ userId }).toArray(), [userId]) ?? [];

  const solvedSet = useMemo(
    () => new Set(submissions.filter((s) => s.passed).map((s) => s.challengeId)),
    [submissions]
  );

  const activeChallenge: SqlChallenge = useMemo(
    () => SQL_CHALLENGES.find((c) => c.id === activeChallengeId) ?? SQL_CHALLENGES[0],
    [activeChallengeId]
  );

  const filteredChallenges = useMemo(
    () =>
      SQL_CHALLENGES.filter(
        (c) => difficultyFilter === 'all' || c.difficulty === difficultyFilter
      ),
    [difficultyFilter]
  );

  async function initDatabase() {
    try {
      setEngineError('');
      const SQL = await initSqlJs({
        locateFile: (file: string) => `${import.meta.env.BASE_URL}${file}`,
      });
      const instance = new SQL.Database();
      instance.run(SQL_SEED_SCRIPT);
      setSqlDb((prev) => {
        prev?.close();
        return instance;
      });
    } catch (err) {
      setEngineError('Failed to load SQLite WebAssembly engine: ' + (err as Error).message);
    }
  }

  useEffect(() => {
    initDatabase();
    return () => {
      setSqlDb((prev) => {
        prev?.close();
        return null;
      });
    };
  }, []);

  function selectChallenge(c: SqlChallenge) {
    setActiveChallengeId(c.id);
    setQueryText(c.starterQuery);
    setQueryResult(null);
    setQueryError('');
    setCheckFeedback(null);
    setShowHint(false);
    setShowSolution(false);
  }

  function runQuery(): QueryExecResult | null {
    if (!sqlDb) return null;
    setQueryError('');
    setCheckFeedback(null);
    try {
      const results = sqlDb.exec(queryText);
      const first = results[0] ?? { columns: ['Result'], values: [['Query executed (0 rows returned)']] };
      setQueryResult(first);
      return results[0] ?? { columns: [], values: [] };
    } catch (err) {
      setQueryError((err as Error).message);
      setQueryResult(null);
      return null;
    }
  }

  function normalizeRows(res: QueryExecResult, ordered: boolean) {
    const rows = res.values.map((r) =>
      r.map((cell) => {
        if (cell === null) return 'NULL';
        if (typeof cell === 'number') return Number(cell.toFixed(2)).toString();
        return String(cell).trim();
      })
    );
    if (!ordered) {
      rows.sort((a, b) => a.join('|').localeCompare(b.join('|')));
    }
    return JSON.stringify(rows);
  }

  async function checkSolution() {
    if (!sqlDb) return;
    const userRes = runQuery();
    if (!userRes) return;

    try {
      const expectedList = sqlDb.exec(activeChallenge.solutionQuery);
      const expected = expectedList[0] ?? { columns: [], values: [] };

      const colMatch = userRes.columns.length === expected.columns.length;
      const rowMatch =
        normalizeRows(userRes, Boolean(activeChallenge.ordered)) ===
        normalizeRows(expected, Boolean(activeChallenge.ordered));

      const passed = colMatch && rowMatch;
      await db.sqlSubmissions.add({
        userId,
        challengeId: activeChallenge.id,
        query: queryText,
        passed,
        submittedAt: new Date().toISOString(),
      });

      if (passed) {
        const today = new Date().toISOString().split('T')[0];
        const act = await db.dailyActivity.where({ userId, date: today }).first();
        if (act?.id) {
          await db.dailyActivity.update(act.id, { sqlSolved: act.sqlSolved + 1 });
        } else {
          await db.dailyActivity.add({
            userId,
            date: today,
            minutesStudied: 3,
            lessonsCompleted: 0,
            questionsAnswered: 0,
            sqlSolved: 1,
          });
        }
        setCheckFeedback({
          passed: true,
          msg: 'Correct! Your output matches the expected business result.',
        });
      } else {
        setCheckFeedback({
          passed: false,
          msg: `Not quite yet — expected ${expected.values.length} row(s) and ${expected.columns.length} column(s). Check filters, joins, rounding, or sorting.`,
        });
      }
    } catch (err) {
      setCheckFeedback({ passed: false, msg: (err as Error).message });
    }
  }

  function previewTable(tableName: string) {
    const q = `SELECT * FROM ${tableName} LIMIT 10;`;
    setQueryText(q);
    if (sqlDb) {
      setQueryError('');
      setCheckFeedback(null);
      const res = sqlDb.exec(q);
      setQueryResult(res[0] ?? null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Status & Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-royal-soft text-royal font-semibold">
            <Database className="w-3.5 h-3.5" />
            {sqlDb ? 'SQLite WASM Ready (Offline)' : 'Loading SQLite...'}
          </span>
          <span className="text-xs text-muted">
            Solved: <strong className="text-ink">{solvedSet.size} / {SQL_CHALLENGES.length}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSchema((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-medium hover:bg-elevated"
          >
            <TableIcon className="w-3.5 h-3.5" />
            {showSchema ? 'Hide Schema' : 'Show Schema'}
          </button>
          <button
            onClick={initDatabase}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-medium hover:bg-elevated"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset DB
          </button>
        </div>
      </div>

      {engineError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-600">
          {engineError}
        </div>
      )}

      {/* Schema Quick Viewer */}
      {showSchema && (
        <div className="bg-surface border border-border rounded-2xl p-4 space-y-2.5">
          <div className="text-xs font-semibold text-walnut uppercase tracking-wider">
            Business Database Schema (Tap any table to preview rows)
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {SCHEMA_TABLES.map((t) => (
              <button
                key={t.name}
                onClick={() => previewTable(t.name)}
                className="text-left p-2.5 rounded-xl bg-elevated border border-border hover:border-royal transition"
              >
                <div className="font-mono text-xs font-bold text-royal">{t.name}</div>
                <div className="font-mono text-[11px] text-muted mt-0.5 truncate" title={t.cols}>
                  {t.cols}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Challenge Selector */}
        <div className="space-y-3">
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'all' | Difficulty)}
            className="w-full px-3 py-2 rounded-xl bg-surface border border-border text-xs font-medium"
          >
            <option value="all">All SQL Challenges ({SQL_CHALLENGES.length})</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced (CTEs & Window Fns)</option>
          </select>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {filteredChallenges.map((c, idx) => {
              const active = c.id === activeChallenge.id;
              const solved = solvedSet.has(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => selectChallenge(c)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition space-y-1 ${
                    active ? 'bg-royal-soft border-royal' : 'bg-surface border-border hover:border-royal/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase text-walnut">{c.topic}</span>
                    <div className="flex items-center gap-1.5">
                      {solved && <CheckCircle2 className="w-3.5 h-3.5 text-royal" />}
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-elevated capitalize">
                        {c.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-semibold">
                    {idx + 1}. {c.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-surface border border-border rounded-2xl p-5 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase text-royal">
                  {activeChallenge.difficulty} • {activeChallenge.topic}
                </span>
                {solvedSet.has(activeChallenge.id) && (
                  <span className="text-xs text-royal font-semibold">✓ Solved</span>
                )}
              </div>
              <h2 className="font-serif text-xl font-semibold">{activeChallenge.title}</h2>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">{activeChallenge.prompt}</p>
            </div>

            <textarea
              rows={7}
              spellCheck={false}
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-elevated border border-border font-mono text-xs leading-relaxed focus:outline-none focus:border-royal"
            />

            <div className="flex flex-wrap gap-2">
              <button
                disabled={!sqlDb}
                onClick={runQuery}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-elevated text-xs font-semibold hover:border-royal disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" /> Run Query
              </button>
              <button
                disabled={!sqlDb}
                onClick={checkSolution}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-royal text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Submit & Verify
              </button>
              <button
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-medium hover:bg-elevated"
              >
                <HelpCircle className="w-3.5 h-3.5" /> Hint
              </button>
              <button
                onClick={() => setShowSolution((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-medium hover:bg-elevated"
              >
                <Sparkles className="w-3.5 h-3.5" /> Solution
              </button>
            </div>

            {showHint && (
              <div className="p-3.5 rounded-xl bg-walnut-soft border border-walnut/25 text-xs">
                <strong>Hint:</strong> {activeChallenge.hint}
              </div>
            )}

            {showSolution && (
              <div className="p-4 rounded-xl bg-elevated border border-border space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-royal">Reference Solution</strong>
                  <button
                    onClick={() => setQueryText(activeChallenge.solutionQuery)}
                    className="underline text-walnut font-medium"
                  >
                    Load into Editor
                  </button>
                </div>
                <pre className="font-mono text-[11px] whitespace-pre-wrap bg-surface p-2.5 rounded-lg border border-border">
                  {activeChallenge.solutionQuery}
                </pre>
                <p className="text-muted">
                  <strong>Why it works:</strong> {activeChallenge.explanation}
                </p>
              </div>
            )}

            {checkFeedback && (
              <div
                className={`p-3.5 rounded-xl text-xs font-medium border ${
                  checkFeedback.passed
                    ? 'bg-royal-soft border-royal/40 text-royal'
                    : 'bg-walnut-soft border-walnut/40 text-walnut'
                }`}
              >
                {checkFeedback.passed ? '✅ ' : '❌ '}
                {checkFeedback.msg}
              </div>
            )}

            {queryError && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 font-mono">
                SQL Error: {queryError}
              </div>
            )}

            {queryResult && (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-xs text-left">
                  <thead className="bg-elevated border-b border-border">
                    <tr>
                      {queryResult.columns.map((col, idx) => (
                        <th key={idx} className="p-2.5 font-mono font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {queryResult.values.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-border last:border-0">
                        {row.map((val, cIdx) => (
                          <td key={cIdx} className="p-2.5 font-mono">
                            {val === null ? <span className="text-muted">NULL</span> : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
