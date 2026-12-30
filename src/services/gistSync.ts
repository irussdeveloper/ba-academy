import { db } from '../db/database';

const GIST_FILENAME = 'ba-academy-backup.json';

export interface SyncPayload {
  version: number;
  exportedAt: string;
  username: string;
  lessonProgress: unknown[];
  notes: unknown[];
  bookmarks: unknown[];
  quizAttempts: unknown[];
  sqlSubmissions: unknown[];
  flashcards: unknown[];
  dailyActivity: unknown[];
}

export async function exportUserSnapshot(userId: number): Promise<SyncPayload> {
  const user = await db.users.get(userId);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    username: user?.username ?? 'student',
    lessonProgress: await db.lessonProgress.where({ userId }).toArray(),
    notes: await db.notes.where({ userId }).toArray(),
    bookmarks: await db.bookmarks.where({ userId }).toArray(),
    quizAttempts: await db.quizAttempts.where({ userId }).toArray(),
    sqlSubmissions: await db.sqlSubmissions.where({ userId }).toArray(),
    flashcards: await db.flashcards.where({ userId }).toArray(),
    dailyActivity: await db.dailyActivity.where({ userId }).toArray(),
  };
}

export async function pushSyncToGitHubGist(userId: number, token: string, existingGistId?: string) {
  if (!navigator.onLine) {
    throw new Error('Offline: Progress is saved locally and will sync when internet returns.');
  }
  const payload = await exportUserSnapshot(userId);
  const res = await fetch(
    existingGistId ? `https://api.github.com/gists/${existingGistId}` : 'https://api.github.com/gists',
    {
      method: existingGistId ? 'PATCH' : 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        description: 'BA Academy Cross-Device Progress Sync (Private)',
        public: false,
        files: { [GIST_FILENAME]: { content: JSON.stringify(payload, null, 2) } },
      }),
    }
  );

  if (!res.ok) throw new Error(`GitHub Sync failed (${res.status}). Check that your token has "gist" scope.`);
  const data = await res.json();
  await db.users.update(userId, { githubGistId: data.id, lastSyncedAt: new Date().toISOString() });
  return data.id as string;
}

export async function pullSyncFromGitHubGist(userId: number, token: string, gistId: string) {
  if (!navigator.onLine) throw new Error('Offline: Cannot pull sync without internet.');

  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`Failed to fetch Gist (${res.status}).`);

  const data = await res.json();
  const raw = data.files?.[GIST_FILENAME]?.content;
  if (!raw) throw new Error('No BA Academy backup found in this Gist.');

  const snapshot = JSON.parse(raw) as SyncPayload;
  const attachUser = <T,>(rows: unknown[]): T[] =>
    (rows as Record<string, unknown>[]).map(({ id: _id, ...rest }) => ({ ...rest, userId })) as T[];

  await db.transaction(
    'rw',
    [db.lessonProgress, db.notes, db.bookmarks, db.quizAttempts, db.sqlSubmissions, db.flashcards, db.dailyActivity],
    async () => {
      await db.lessonProgress.where({ userId }).delete();
      await db.notes.where({ userId }).delete();
      await db.bookmarks.where({ userId }).delete();
      await db.quizAttempts.where({ userId }).delete();
      await db.sqlSubmissions.where({ userId }).delete();
      await db.flashcards.where({ userId }).delete();
      await db.dailyActivity.where({ userId }).delete();

      if (snapshot.lessonProgress?.length) await db.lessonProgress.bulkAdd(attachUser(snapshot.lessonProgress));
      if (snapshot.notes?.length) await db.notes.bulkAdd(attachUser(snapshot.notes));
      if (snapshot.bookmarks?.length) await db.bookmarks.bulkAdd(attachUser(snapshot.bookmarks));
      if (snapshot.quizAttempts?.length) await db.quizAttempts.bulkAdd(attachUser(snapshot.quizAttempts));
      if (snapshot.sqlSubmissions?.length) await db.sqlSubmissions.bulkAdd(attachUser(snapshot.sqlSubmissions));
      if (snapshot.flashcards?.length) await db.flashcards.bulkAdd(attachUser(snapshot.flashcards));
      if (snapshot.dailyActivity?.length) await db.dailyActivity.bulkAdd(attachUser(snapshot.dailyActivity));
    }
  );

  await db.users.update(userId, { lastSyncedAt: new Date().toISOString() });
}
