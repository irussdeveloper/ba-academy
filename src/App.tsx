import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen, Briefcase, Clock, Cloud, CloudOff, Database, Flame,
  LayoutDashboard, Lock, LogOut, Moon, RefreshCw, Search,
  Sun, Target, User, CheckCircle2, Settings
} from 'lucide-react';
import { db, hashPassword } from './db/database';
import { pullSyncFromGitHubGist, pushSyncToGitHubGist } from './services/gistSync';

type Tab = 'dashboard' | 'curriculum' | 'sql' | 'quiz' | 'acumen' | 'settings';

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
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const [syncToken, setSyncToken] = useState('');
  const [syncGistId, setSyncGistId] = useState('');
  const [syncStatus, setSyncStatus] = useState('');
  const [syncLoading, setSyncLoading] = useState(false);

  const activities = useLiveQuery(
    () => (user?.id ? db.dailyActivity.where({ userId: user.id }).toArray() : []),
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
      await db.dailyActivity.update(existing.id, {
        minutesStudied: existing.minutesStudied + 1,
      });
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
    await db.users.update(user.id, {
      theme: user.theme === 'dark' ? 'light' : 'dark',
    });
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

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'curriculum', label: 'Curriculum', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'sql', label: 'SQL Lab', icon: <Database className="w-4 h-4" /> },
    { id: 'quiz', label: 'Practice', icon: <Target className="w-4 h-4" /> },
    { id: 'acumen', label: 'Acumen Lab', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'settings', label: 'Sync & Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const searchableTopics = [
    'BA Fundamentals & SDLC',
    'Agile, Scrum & User Stories',
    'BRD, FRD & SRS Templates',
    'BPMN & UML Diagrams',
    'SQL Joins, CTEs & Window Functions',
    'Unit Economics & Business Acumen',
    'GitHub Gist Cross-Device Sync',
  ].filter((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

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
                {isOnline ? 'Online (PWA Ready)' : 'Offline Mode Active'}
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
                <div className="text-xs text-muted">Daily Goal</div>
                <div className="text-2xl font-bold mt-1 text-royal">
                  {todayMinutes} / {user.dailyGoalMinutes}m
                </div>
                <div className="w-full h-2 bg-elevated rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-royal rounded-full transition-all"
                    style={{ width: `${Math.min(100, (todayMinutes / user.dailyGoalMinutes) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <div className="text-xs text-muted">Active Streak</div>
                <div className="text-2xl font-bold mt-1 text-walnut">{currentStreak} Days</div>
                <div className="text-[11px] text-muted mt-2">Hit "Study" timer to log minutes</div>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <div className="text-xs text-muted">Job Readiness</div>
                <div className="text-2xl font-bold mt-1">Foundation</div>
                <div className="text-[11px] text-muted mt-2">Phase 2 adds full syllabus</div>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4">
                <div className="text-xs text-muted">Cross-Device Sync</div>
                <div className="text-sm font-semibold mt-2 text-royal">
                  {user.lastSyncedAt ? `Synced ${new Date(user.lastSyncedAt).toLocaleDateString()}` : 'Not synced yet'}
                </div>
                <button
                  onClick={() => setActiveTab('settings')}
                  className="text-[11px] text-walnut underline mt-1"
                >
                  Configure GitHub Sync →
                </button>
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
                  + Log 1m Test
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

        {['curriculum', 'sql', 'quiz', 'acumen'].includes(activeTab) && (
          <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-royal-soft text-royal font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Phase 1 Infrastructure Live
            </div>
            <h2 className="font-serif text-xl font-semibold">
              {navItems.find((n) => n.id === activeTab)?.label} Module Ready for Phase 2–5 Content
            </h2>
            <p className="text-sm text-muted">
              Your GitHub Pages deployment, Offline PWA cache, IndexedDB database, and Cross-Device GitHub Sync are active. Tell me in chat to build <strong>Phase 2 (Full Curriculum + BA Templates)</strong> or <strong>Phase 3 (Real SQLite SQL Lab)</strong> next!
            </p>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-5 max-w-2xl">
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
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-border flex justify-around py-2 px-1 z-40">
        {navItems.slice(0, 5).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-0.5 text-[10px] py-1 px-2 rounded-lg ${
              activeTab === item.id ? 'text-royal font-semibold' : 'text-muted'
            }`}
          >
            {item.icon}
            <span>{item.label.split(' ')[0]}</span>
          </button>
        ))}
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-0.5 text-[10px] py-1 px-2 rounded-lg ${
            activeTab === 'settings' ? 'text-royal font-semibold' : 'text-muted'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Sync</span>
        </button>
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
              placeholder="Search lessons, templates, SQL topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-border text-sm focus:outline-none focus:border-royal"
            />
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {searchableTopics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => setSearchOpen(false)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-elevated text-xs font-medium"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
