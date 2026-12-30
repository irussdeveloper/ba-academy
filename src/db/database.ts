import Dexie, { Table } from 'dexie';

export interface UserProfile {
  id?: number;
  username: string;
  passwordHash: string;
  displayName: string;
  dailyGoalMinutes: number;
  theme: 'light' | 'dark';
  createdAt: string;
  githubSyncToken?: string;
  githubGistId?: string;
  aiApiKey?: string;
  lastSyncedAt?: string;
}

export interface LessonProgress {
  id?: number;
  userId: number;
  lessonId: string;
  moduleId: string;
  completed: boolean;
  timeSpentSeconds: number;
  masteryScore: number;
  lastStudiedAt: string;
}

export interface StudyNote {
  id?: number;
  userId: number;
  lessonId: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface Bookmark {
  id?: number;
  userId: number;
  itemType: 'lesson' | 'template' | 'glossary' | 'sql' | 'case';
  itemId: string;
  title: string;
  createdAt: string;
}

export interface QuizAttempt {
  id?: number;
  userId: number;
  questionId: string;
  topicId: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  selectedOptionIndex: number;
  isCorrect: boolean;
  timeTakenSeconds: number;
  attemptedAt: string;
}

export interface SqlSubmission {
  id?: number;
  userId: number;
  challengeId: string;
  query: string;
  passed: boolean;
  submittedAt: string;
}

export interface FlashcardReview {
  id?: number;
  userId: number;
  cardId: string;
  topicId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewDate: string;
  lastReviewedAt: string;
}

export interface DailyActivity {
  id?: number;
  userId: number;
  date: string;
  minutesStudied: number;
  lessonsCompleted: number;
  questionsAnswered: number;
  sqlSolved: number;
}

export class BAAcademyDB extends Dexie {
  users!: Table<UserProfile>;
  lessonProgress!: Table<LessonProgress>;
  notes!: Table<StudyNote>;
  bookmarks!: Table<Bookmark>;
  quizAttempts!: Table<QuizAttempt>;
  sqlSubmissions!: Table<SqlSubmission>;
  flashcards!: Table<FlashcardReview>;
  dailyActivity!: Table<DailyActivity>;

  constructor() {
    super('BAAcademyDB');
    this.version(1).stores({
      users: '++id, &username',
      lessonProgress: '++id, [userId+lessonId], userId, moduleId',
      notes: '++id, [userId+lessonId], userId',
      bookmarks: '++id, [userId+itemType+itemId], userId',
      quizAttempts: '++id, userId, questionId, topicId, attemptedAt',
      sqlSubmissions: '++id, [userId+challengeId], userId',
      flashcards: '++id, [userId+cardId], userId, nextReviewDate',
      dailyActivity: '++id, [userId+date], userId, date',
    });
  }
}

export const db = new BAAcademyDB();

export async function hashPassword(password: string, salt = 'ba-academy-v1'): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function calculateNextSM2(
  quality: 0 | 1 | 2 | 3 | 4 | 5,
  prev?: Pick<FlashcardReview, 'easeFactor' | 'intervalDays' | 'repetitions'>
) {
  let easeFactor = prev?.easeFactor ?? 2.5;
  let intervalDays = prev?.intervalDays ?? 0;
  let repetitions = prev?.repetitions ?? 0;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  const next = new Date();
  next.setDate(next.getDate() + intervalDays);

  return {
    easeFactor,
    intervalDays,
    repetitions,
    nextReviewDate: next.toISOString().split('T')[0],
    lastReviewedAt: new Date().toISOString(),
  };
}
