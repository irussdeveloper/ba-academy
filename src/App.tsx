import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen, Briefcase, Clock, Cloud, CloudOff, Database, Flame,
  LayoutDashboard, Lock, LogOut, Moon, RefreshCw, Search,
  Sun, Target, User, Settings, Bookmark, Wrench, Download
} from 'lucide-react';
import { db, hashPassword } from './db/database';
import { exportUserSnapshot, pullSyncFromGitHubGist, pushSyncToGitHubGist } from './services/gistSync';
import CurriculumView from './components/CurriculumView';
import SqlPlaygroundView from './components/SqlPlaygroundView';
import TechSkillsView from './components/TechSkillsView';
import PracticeView from './components/PracticeView';
import AcumenAndAiView from './components/AcumenAndAiView';
import ReportsAndBadges from './components/ReportsAndBadges';
import { BA_LESSONS } from './data/curriculum';
import { BA_GLOSSARY, BA_TEMPLATES } from './data/templatesAndGlossary';
import { SQL_CHALLENGES } from './data/sqlLabData';
import { TECH_MODULES } from './data/techModules';
import { FLASHCARDS, QUIZ_QUESTIONS } from './data/assessmentsData';
import { ACUMEN_TOPICS } from './data/acumenData';

type Tab = 'dashboard' | 'curriculum' | 'sql' | 'tech' | 'quiz' | 'acumen' | 'settings';

export default function App() {
  const [sessionUserId, setSessionUserId] = useState<number | null>(() => {
    const saved = localStorage.getItem('ba_session_user_id');
    return saved ? Number(saved) : null;
  });

  const user = useLiveQuery(
    () => (sessionUserId ? db.users.get(sessionUserId) : undefined),
    [sessionUserId]
  );

  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [curriculumJump, setCurriculumJump] = useState<{
    subTab: 'lessons' | 'templates' | 'library';
    id?: string;
  }>({ subTab: 'lessons' });

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const [syncToken, setSyncToken] = useState('');
  const [syncGistId, setSyncGistId] = useState('');
  const [aiKeyInput, setAiKeyInput] = useState('');
  const [goalInput, setGoalInput] = useState(45);
  const [syncStatus, setSyncStatus] = useState('');
  const [syncLoading, setSyncLoading] = useState(false);

  const activities = useLiveQuery(
    () => (user?.id ? db.dailyActivity.where({ userId: user.id }).toArray() : []),
    [user?.id]
  ) ?? [];

  const lessonProgress = useLiveQuery(
    () => (user?.id ? db.lessonProgress.where({ userId: user.id }).toArray() : []),
    [user?.id]
  ) ?? [];

  const sqlSubmissions = useLiveQuery(
    () => (user?.id ? db.sqlSubmissions.where({ userId: user.id }).toArray() : []),
    [user?.id]
  ) ?? [];

  const quizAttempts = useLiveQuery(
    () => (user?.id ? db.quizAttempts.where({ userId: user.id }).toArray() : []),
    [user?.id]
  ) ?? [];

  const flashcardReviews = useLiveQuery(
    () => (user?.id ? db.flashcards.where({ userId: user.id }).toArray() : []),
    [user?.id]
  ) ?? [];

  const bookmarks = useLiveQuery(
    () => (user?.id ? db.bookmarks.where({ userId: user.id }).toArray() : []),
    [user?.id]
  ) ?? [];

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

  useEffect(() => {
    const isDark = user?.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [user?.theme]);

  useEffect(() => {
    if (user) {
      setSyncToken(user.githubSyncToken ?? '');
      setSyncGistId(user.githubGistId ?? '');
      setAiKeyInput(user.aiApiKey ?? '');
      setGoalInput(user.dailyGoalMinutes ?? 45);
    }
  }, [user]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (!timerRunning || !user?.id) return;
    const id = setInterval(() => {
      setSessionSeconds((s) => {
        const next = s + 1;
        if (next % 60 === 0) {
          logStudyMinute(user.id!);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, user?.id]);

  async function logStudyMinute(userId: number) {
    const today = new Date().toISOString().split('T')[0];
    const existing = await db.dailyActivity.where({ userId, date: today }).first();
    if (existing?.id) {
      await db.dailyActivity.update(existing.id, { minutesStudied: existing.minutesStudied + 1 });
    } else {
      await db.dailyActivity.add({
        userId,
        date: today,
        minutesStudied: 1,
        lessonsCompleted: 0,
        questionsAnswered: 0,
        sqlSolved: 0,
      });
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    const cleanUser = username.trim().toLowerCase();
    if (!cleanUser || password.length < 4) {
      setAuthError('Enter a username and password (min 4 characters).');
      return;
    }
    const hashed = await hashPassword(password);

    if (authMode === 'register') {
      const exists = await db.users.where('username').equals(cleanUser).first();
      if (exists) {
        setAuthError('Username already exists on this device. Switch to Sign In.');
        return;
      }
      const newId = await db.users.add({
        username: cleanUser,
        displayName: displayName.trim() || cleanUser,
        passwordHash: hashed,
        dailyGoalMinutes: 45,
        theme: 'light',
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('ba_session_user_id', String(newId));
      setSessionUserId(Number(newId));
    } else {
      const found = await db.users.where('username').equals(cleanUser).first();
      if (!found || found.passwordHash !== hashed) {
        setAuthError('Invalid username or password.');
        return;
      }
      localStorage.setItem('ba_session_user_id', String(found.id));
      setSessionUserId(found.id!);
    }
  }

  function logout() {
    setTimerRunning(false);
    localStorage.removeItem('ba_session_user_id');
    setSessionUserId(null);
  }

  async function toggleTheme() {
    if (!user?.id) return;
    await db.users.update(user.id, { theme: user.theme === 'dark' ? 'light' : 'dark' });
  }

  async function savePreferences() {
    if (!user?.id) return;
    await db.users.update(user.id, {
      aiApiKey: aiKeyInput.trim(),
      dailyGoalMinutes: Math.max(10, Math.min(240, Number(goalInput) || 45)),
    });
    setSyncStatus('Preferences & AI key saved locally!');
  }

  async function downloadJsonBackup() {
    if (!user?.id) return;
    const snap = await exportUserSnapshot(user.id);
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ba-academy-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handlePushSync() {
    if (!user?.id || !syncToken.trim()) {
      setSyncStatus('Please enter your GitHub Personal Access Token first.');
      return;
    }
    setSyncLoading(true);
    setSyncStatus('');
    try {
      await db.users.update(user.id, { githubSyncToken: syncToken.trim() });
      const gistId = await pushSyncToGitHubGist(user.id, syncToken.trim(), syncGistId.trim() || undefined);
      setSyncGistId(gistId);
      setSyncStatus(`Synced to private GitHub Gist! Copy this Gist ID to your phone: ${gistId}`);
    } catch (err) {
      setSyncStatus((err as Error).message);
    } finally {
      setSyncLoading(false);
    }
  }

  async function handlePullSync() {
    if (!user?.id || !syncToken.trim() || !syncGistId.trim()) {
      setSyncStatus('Enter both your GitHub Token and Gist ID to pull data.');
      return;
    }
    setSyncLoading(true);
    setSyncStatus('');
    try {
      await db.users.update(user.id, {
        githubSyncToken: syncToken.trim(),
        githubGistId: syncGistId.trim(),
      });
      await pullSyncFromGitHubGist(user.id, syncToken.trim(), syncGistId.trim());
      setSyncStatus('Successfully restored progress from GitHub Gist!');
    } catch (err) {
      setSyncStatus((err as Error).message);
    } finally {
      setSyncLoading(false);
    }
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const todayMinutes = activities.find((a) => a.date === todayStr)?.minutesStudied ?? 0;

  const coreDoneIds = new Set(
    lessonProgress.filter((p) => p.completed && p.moduleId !== 'tech-skills' && p.moduleId !== 'acumen').map((p) => p.lessonId)
  );
  const techDoneIds = new Set(
    lessonProgress.filter((p) => p.completed && p.moduleId === 'tech-skills').map((p) => p.lessonId)
  );
  const acumenDoneIds = new Set(
    lessonProgress.filter((p) => p.completed && p.moduleId === 'acumen').map((p) => p.lessonId)
  );
  const sqlSolvedCount = new Set(sqlSubmissions.filter((s) => s.passed).map((s) => s.challengeId)).size;
  const quizAccuracy = quizAttempts.length
    ? Math.round((quizAttempts.filter((a) => a.isCorrect).length / quizAttempts.length) * 100)
    : 0;

  const dueFlashcardsCount = useMemo(() => {
    const revMap = new Map(flashcardReviews.map((r) => [r.cardId, r]));
    return FLASHCARDS.filter((c) => {
      const r = revMap.get(c.id);
      return !r || r.nextReviewDate <= todayStr;
    }).length;
  }, [flashcardReviews, todayStr]);

  // Overall Job-Readiness Score across all 5 Academy pillars
  const jobReadinessScore = useMemo(() => {
    const corePct = (coreDoneIds.size / BA_LESSONS.length) * 30;
    const techPct = (techDoneIds.size / TECH_MODULES.length) * 20;
    const sqlPct = (sqlSolvedCount / SQL_CHALLENGES.length) * 20;
    const acumenPct = (acumenDoneIds.size / ACUMEN_TOPICS.length) * 15;
    const quizPct = (quizAccuracy / 100) * 15;
    return Math.round(corePct + techPct + sqlPct + acumenPct + quizPct);
  }, [coreDoneIds.size, techDoneIds.size, sqlSolvedCount, acumenDoneIds.size, quizAccuracy]);

  const nextRecommendedLesson = useMemo(
    () => BA_LESSONS.find((l) => !coreDoneIds.has(l.id)) ?? BA_LESSONS[0],
    [lessonProgress]
  );

  const heatmapDays = useMemo(() => {
    const map = new Map(activities.map((a) => [a.date, a.minutesStudied]));
    const days: { date: string; mins: number }[] = [];
    const now = new Date();
    for (let i = 181; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      days.push({ date: iso, mins: map.get(iso) ?? 0 });
    }
    return days;
  }, [activities]);

  const currentStreak = useMemo(() => {
    const activeDates = new Set(activities.filter((a) => a.minutesStudied > 0).map((a) => a.date));
    let streak = 0;
    const d = new Date();
    while (true) {
      const iso = d.toISOString().split('T')[0];
      if (activeDates.has(iso)) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else if (streak === 0 && iso === todayStr) {
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [activities, todayStr]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const lessons = BA_LESSONS.filter(
      (l) => !q || l.title.toLowerCase().includes(q) || l.moduleName.toLowerCase().includes(q)
    ).map((l) => ({ targetTab: 'curriculum' as Tab, subTab: 'lessons' as const, id: l.id, label: `Lesson: ${l.title}` }));

    const tech = TECH_MODULES.filter(
      (m) => !q || m.toolName.toLowerCase().includes(q) || m.title.toLowerCase().includes(q)
    ).map((m) => ({ targetTab: 'tech' as Tab, subTab: 'lessons' as const, id: m.id, label: `Tech (${m.toolName}): ${m.title}` }));

    const sql = SQL_CHALLENGES.filter(
      (c) => !q || c.title.toLowerCase().includes(q) || c.topic.toLowerCase().includes(q)
    ).map((c) => ({ targetTab: 'sql' as Tab, subTab: 'lessons' as const, id: c.id, label: `SQL: ${c.title}` }));

    const quiz = QUIZ_QUESTIONS.filter(
      (x) => !q || x.topicName.toLowerCase().includes(q) || x.question.toLowerCase().includes(q)
    ).map((x) => ({ targetTab: 'quiz' as Tab, subTab: 'lessons' as const, id: x.id, label: `Practice (${x.topicName}): ${x.question}` }));

    const acumen = ACUMEN_TOPICS.filter(
      (a) => !q || a.title.toLowerCase().includes(q) || a.pillar.toLowerCase().includes(q)
    ).map((a) => ({ targetTab: 'acumen' as Tab, subTab: 'lessons' as const, id: a.id, label: `Acumen: ${a.title}` }));

    const templates = BA_TEMPLATES.filter(
      (t) => !q || t.title.toLowerCase().includes(q) || t.code.toLowerCase().includes(q)
    ).map((t) => ({ targetTab: 'curriculum' as Tab, subTab: 'templates' as const, id: t.id, label: `Template (${t.code}): ${t.title}` }));

    const glossary = BA_GLOSSARY.filter(
      (g) => !q || g.term.toLowerCase().includes(q)
    ).map((g) => ({ targetTab: 'curriculum' as Tab, subTab: 'library' as const, id: g.id, label: `Glossary: ${g.term}` }));

    return [...lessons, ...tech, ...sql, ...acumen, ...quiz, ...templates, ...glossary].slice(0, 14);
  }, [searchQuery]);

  if (!sessionUserId || !user) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-surface border border-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-royal text-white flex items-center justify-center font-serif font-bold text-xl">
              BA
            </div>
            <div>
              <h1 className="font-serif text-2xl font-semibold">Business Analyst Academy</h1>
              <p className="text-xs text-muted">Offline-First Personal University</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-elevated text-xs font-medium">
            <button
              onClick={() => setAuthMode('register')}
              className={`py-2 rounded-lg transition ${authMode === 'register' ? 'bg-surface shadow-sm text-royal font-semibold' : 'text-muted'}`}
            >
              Create Account
            </button>
            <button
              onClick={() => setAuthMode('login')}
              className={`py-2 rounded-lg transition ${authMode === 'login' ? 'bg-surface shadow-sm text-royal font-semibold' : 'text-muted'}`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'register' && (
              <div>
                <label className="block text-xs text-muted mb-1">Your Name</label>
                <input
                  type="text"
                  placeholder="e.g., Alex"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-border text-sm focus:outline-none focus:border-royal"
                />
              </div>
            )}
            <div>
              <label className="block text-xs text-muted mb-1">Username</label>
              <div className="relative">
                <User className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="analyst"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-elevated border border-border text-sm focus:outline-none focus:border-royal"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-elevated border border-border text-sm focus:outline-none focus:border-royal"
                />
              </div>
            </div>

            {authError && <p className="text-xs text-red-600">{authError}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-royal text-white font-semibold text-sm hover:opacity-95 transition"
            >
              {authMode === 'register' ? 'Start My BA Journey' : 'Sign In Offline'}
            </button>
          </form>

          <p className="text-[11px] text-muted text-center">
            Credentials are hashed locally using PBKDF2 in your device's IndexedDB. Works 100% offline.
          </p>
        </div>
      </div>
    );
  }

  const navItems: { id: Tab; label: string; short: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', short: 'Home', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'curriculum', label: 'Curriculum', short: 'Core', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'sql', label: 'SQL Lab', short: 'SQL', icon: <Database className="w-4 h-4" /> },
    { id: 'tech', label: 'Tech Skills', short: 'Tech', icon: <Wrench className="w-4 h-4" /> },
    { id: 'quiz', label: 'Practice & Mock', short: 'Quiz', icon: <Target className="w-4 h-4" /> },
    { id: 'acumen', label: 'Acumen & AI', short: 'Lab', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'settings', label: 'Sync & Settings', short: 'Sync', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col md:flex-row pb-20 md:pb-0">
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-border bg-surface p-5 justify-between sticky top-0 h-screen">
        <div>
          <div className="flex items-center gap-3 mb-7">
            <div className="w-10 h-10 rounded-xl bg-royal text-white flex items-center justify-center font-serif font-bold text-lg">
              BA
            </div>
            <div>
              <div className="font-semibold text-sm">BA Academy</div>
              <div className="text-xs text-muted">Hi, {user.displayName}</div>
            </div>
          </div>

          <button
            onClick={() => setSearchOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 mb-5 rounded-xl bg-elevated border border-border text-xs text-muted hover:border-royal transition"
          >
            <span className="flex items-center gap-2"><Search className="w-3.5 h-3.5" /> Quick Search...</span>
            <kbd className="font-mono text-[10px]">Ctrl K</kbd>
          </button>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === item.id
                    ? 'bg-royal-soft text-royal font-semibold'
                    : 'text-muted hover:bg-elevated hover:text-ink'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-border">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-border text-xs font-medium hover:bg-elevated"
          >
            <span>{user.theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
            {user.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-muted hover:text-red-600 hover:bg-elevated"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-6 md:p-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${isOnline ? 'bg-royal-soft text-royal' : 'bg-walnut-soft text-walnut'}`}>
                {isOnline ? <Cloud className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
                {isOnline ? 'Online (v5.0 Full)' : 'Offline Mode (v5.0)'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-walnut-soft text-walnut font-medium">
                <Flame className="w-3.5 h-3.5" /> {currentStreak}-Day Streak
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="md:hidden p-2.5 rounded-xl border border-border bg-surface"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 bg-surface border border-border rounded-xl px-3 py-2 text-xs">
              <Clock className="w-3.5 h-3.5 text-royal" />
              <span className="font-mono font-semibold">
                {String(Math.floor(sessionSeconds / 60)).padStart(2, '0')}:
                {String(sessionSeconds % 60).padStart(2, '0')}
              </span>
              <button
                onClick={() => setTimerRunning((r) => !r)}
                className="ml-1 px-2.5 py-1 rounded-lg bg-royal text-white font-medium"
              >
                {timerRunning ? 'Pause' : 'Study'}
              </button>
            </div>
            <button onClick={toggleTheme} className="md:hidden p-2.5 rounded-xl border border-border bg-surface">
              {user.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surface border border-border rounded-2xl p-4">
                <div className="text-xs text-muted">Job-Readiness Score</div>
                <div className="text-2xl font-bold mt-1 text-royal">{jobReadinessScore}%</div>
                <div className="w-full h-2 bg-elevated rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-royal rounded-full transition-all" style={{ width: `${jobReadinessScore}%` }} />
                </div>
                <div className="text-[11px] text-muted mt-1.5">
                  {jobReadinessScore >= 80 ? 'Job-Ready Analyst' : jobReadinessScore >= 40 ? 'Intermediate Tier' : 'Foundation Tier'}
                </div>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <div className="text-xs text-muted">Daily Goal</div>
                <div className="text-2xl font-bold mt-1 text-royal">
                  {todayMinutes} / {user.dailyGoalMinutes}m
                </div>
                <div className="w-full h-2 bg-elevated rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-walnut rounded-full transition-all"
                    style={{ width: `${Math.min(100, (todayMinutes / user.dailyGoalMinutes) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <div className="text-xs text-muted">SQL & Quiz Accuracy</div>
                <div className="text-2xl font-bold mt-1 text-walnut">{quizAccuracy}%</div>
                <div className="text-[11px] text-muted mt-2">
                  SQL Solved: {sqlSolvedCount}/{SQL_CHALLENGES.length}
                </div>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <div className="text-xs text-muted">Revision & Bookmarks</div>
                <div className="text-2xl font-bold mt-1">{dueFlashcardsCount} due</div>
                <div className="text-[11px] text-muted mt-2">{bookmarks.length} saved bookmarks</div>
              </div>
            </div>

            <ReportsAndBadges
              activities={activities}
              quizAttempts={quizAttempts}
              coreCompleted={coreDoneIds.size}
              coreTotal={BA_LESSONS.length}
              techCompleted={techDoneIds.size}
              techTotal={TECH_MODULES.length}
              sqlSolved={sqlSolvedCount}
              sqlTotal={SQL_CHALLENGES.length}
              acumenCompleted={acumenDoneIds.size}
              acumenTotal={ACUMEN_TOPICS.length}
              streak={currentStreak}
            />

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-royal">
                    Recommended Next Step
                  </span>
                  <h2 className="font-serif text-xl font-semibold">{nextRecommendedLesson.title}</h2>
                  <p className="text-xs text-muted">{nextRecommendedLesson.summary}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setCurriculumJump({ subTab: 'lessons', id: nextRecommendedLesson.id });
                      setActiveTab('curriculum');
                    }}
                    className="py-2.5 rounded-xl bg-royal text-white text-xs font-semibold hover:opacity-90"
                  >
                    Open Lesson →
                  </button>
                  <button
                    onClick={() => setActiveTab('acumen')}
                    className="py-2.5 rounded-xl border border-border bg-elevated text-xs font-semibold hover:border-royal"
                  >
                    Acumen & AI Lab →
                  </button>
                </div>
              </div>

              <div className="bg-surface border border-border rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-base flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-walnut" /> Saved Bookmarks
                  </h2>
                  <button onClick={() => setActiveTab('sql')} className="text-xs text-royal font-medium underline">
                    SQL Lab
                  </button>
                </div>
                {bookmarks.length === 0 ? (
                  <p className="text-xs text-muted">
                    Bookmark any Lesson, Template, or Glossary term inside Curriculum to pin it here.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {bookmarks.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          if (b.itemType === 'lesson') {
                            setCurriculumJump({ subTab: 'lessons', id: b.itemId });
                          } else if (b.itemType === 'template') {
                            setCurriculumJump({ subTab: 'templates', id: b.itemId });
                          } else {
                            setCurriculumJump({ subTab: 'library' });
                          }
                          setActiveTab('curriculum');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl bg-elevated hover:border-royal border border-border text-xs flex items-center justify-between"
                      >
                        <span className="font-medium truncate">{b.title}</span>
                        <span className="text-[10px] uppercase text-walnut ml-2">{b.itemType}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-semibold text-base">Study Consistency Heatmap</h2>
                  <p className="text-xs text-muted">Last 26 weeks stored in offline IndexedDB</p>
                </div>
                <button
                  onClick={() => logStudyMinute(user.id!)}
                  className="px-3 py-1.5 rounded-lg bg-royal-soft text-royal text-xs font-medium hover:opacity-80"
                >
                  + Log 1m
                </button>
              </div>

              <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-2">
                {heatmapDays.map((d) => {
                  const bg =
                    d.mins === 0
                      ? 'bg-elevated border border-border'
                      : d.mins < 15
                        ? 'bg-royal/30'
                        : d.mins < 30
                          ? 'bg-royal/60'
                          : 'bg-royal';
                  return (
                    <div
                      key={d.date}
                      title={`${d.date}: ${d.mins} mins`}
                      className={`w-3.5 h-3.5 rounded-[3px] ${bg}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'curriculum' && (
          <CurriculumView
            userId={user.id!}
            isDark={user.theme === 'dark'}
            initialSubTab={curriculumJump.subTab}
            initialSelectedId={curriculumJump.id}
          />
        )}

        {activeTab === 'sql' && <SqlPlaygroundView userId={user.id!} />}

        {activeTab === 'tech' && <TechSkillsView userId={user.id!} />}

        {activeTab === 'quiz' && <PracticeView userId={user.id!} />}

        {activeTab === 'acumen' && <AcumenAndAiView userId={user.id!} aiApiKey={user.aiApiKey} />}

        {activeTab === 'settings' && (
          <div className="space-y-5 max-w-2xl">
            <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold">Study Goal & Online AI Tutor Key</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted mb-1">Daily Study Goal (minutes)</label>
                  <input
                    type="number"
                    value={goalInput}
                    onChange={(e) => setGoalInput(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-border font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">Optional AI Key (OpenAI sk-... or Gemini AIza...)</label>
                  <input
                    type="password"
                    placeholder="sk-... or AIza..."
                    value={aiKeyInput}
                    onChange={(e) => setAiKeyInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-border font-mono text-xs"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={savePreferences} className="px-4 py-2 rounded-xl bg-royal text-white text-xs font-semibold">
                  Save Goal & AI Key
                </button>
                <button onClick={downloadJsonBackup} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-elevated text-xs font-semibold">
                  <Download className="w-3.5 h-3.5" /> Export Offline JSON Backup
                </button>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="font-serif text-xl font-semibold">Phone & Laptop Sync (via Private GitHub Gist)</h2>
                <p className="text-xs text-muted mt-1">
                  Create a GitHub Personal Access Token (Classic) with only the <code>gist</code> checkbox ticked. Paste it here on both your laptop and phone to sync progress anytime.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-muted mb-1">GitHub Token (gist scope)</label>
                  <input
                    type="password"
                    placeholder="ghp_xxxxxxxxxxxx"
                    value={syncToken}
                    onChange={(e) => setSyncToken(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-border font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">
                    Gist ID (leave blank on first push; paste the generated ID on your phone)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 9f8a7b6c5d4e..."
                    value={syncGistId}
                    onChange={(e) => setSyncGistId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-border font-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  disabled={syncLoading}
                  onClick={handlePushSync}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-royal text-white text-xs font-semibold disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncLoading ? 'animate-spin' : ''}`} />
                  Push Backup to GitHub
                </button>
                <button
                  disabled={syncLoading}
                  onClick={handlePullSync}
                  className="px-4 py-2.5 rounded-xl border border-border bg-elevated text-xs font-semibold disabled:opacity-50"
                >
                  Pull Progress from GitHub
                </button>
              </div>

              {syncStatus && (
                <div className="p-3 rounded-xl bg-elevated border border-border text-xs break-all">
                  {syncStatus}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-border flex justify-around py-2 px-1 z-40 overflow-x-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-0.5 text-[10px] py-1 px-2 rounded-lg shrink-0 ${
              activeTab === item.id ? 'text-royal font-semibold' : 'text-muted'
            }`}
          >
            {item.icon}
            <span>{item.short}</span>
          </button>
        ))}
      </nav>

      {searchOpen && (
        <div
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 bg-black/50 flex items-start justify-center pt-20 p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-surface border border-border rounded-2xl p-4 space-y-3 shadow-xl"
          >
            <input
              autoFocus
              placeholder="Search lessons, SQL, Acumen, practice, templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-border text-sm focus:outline-none focus:border-royal"
            />
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {searchResults.map((res) => (
                <button
                  key={`${res.targetTab}-${res.id}`}
                  onClick={() => {
                    if (res.targetTab === 'curriculum') {
                      setCurriculumJump({ subTab: res.subTab, id: res.id });
                    }
                    setActiveTab(res.targetTab);
                    setSearchOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-elevated text-xs font-medium"
                >
                  {res.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
