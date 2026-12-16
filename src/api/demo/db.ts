import type { Question } from "../questions";
import type { ApplicationListItem, Interview } from "../interviews";
import { APPLICATIONS, BACKLOG, INTERVIEWS, SOLVED, type SeedQuestion } from "./seed";

export interface DemoApplication extends ApplicationListItem {
  createdAt: string;
  updatedAt: string;
}

export interface DemoDb {
  version: number;
  seededAt: string;
  questions: Question[];
  applications: DemoApplication[];
  interviews: Interview[];
}

/** Must match DEMO_DB_KEY in useAuthStore, which clears it on exit. */
const STORAGE_KEY = "demo-db";
const VERSION = 1;
/** Rebuild stale data so streaks, the heatmap and upcoming interviews stay current. */
const MAX_AGE_MS = 3 * 86_400_000;
const DAY_MS = 86_400_000;

export const DEMO_USER_ID = "demo-user";

export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");

/** Small seeded PRNG so every visitor gets the same sample history. */
const mulberry32 = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
};

const build = (): DemoDb => {
  const rand = mulberry32(42);
  const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  /** A time `daysAgo` days back at a random waking hour, never in the future. */
  const pastDate = (daysAgo: number) => {
    const t = startOfToday.getTime() - daysAgo * DAY_MS + int(9, 22) * 3_600_000 + int(0, 59) * 60_000;
    return new Date(Math.min(t, now - int(10, 90) * 60_000));
  };

  // Solve history: a current streak, an older longer streak, and scattered days.
  const solveDays = [
    ...Array.from({ length: 8 }, (_, i) => i),
    ...Array.from({ length: 12 }, (_, i) => 30 + i),
  ];
  while (solveDays.length < SOLVED.length) {
    solveDays.push(rand() < 0.4 ? int(9, 29) : int(43, 170));
  }
  // Shuffle which question lands on which day.
  const order = SOLVED.map((_, i) => i).sort(() => rand() - 0.5);

  const toQuestion = (seed: SeedQuestion, createdAt: Date, solvedAt?: Date): Question => ({
    id: newId(),
    userId: DEMO_USER_ID,
    category: seed.category,
    title: seed.title,
    status: solvedAt ? "solved" : "pending",
    difficulty: seed.difficulty,
    topics: seed.topics,
    source: seed.source,
    url: seed.url,
    tags: seed.tags ?? [],
    companyTags: seed.companyTags ?? [],
    starred: seed.starred ?? false,
    notes: seed.notes,
    solutions: seed.solutions?.map((content) => ({ content })),
    solvedAt: solvedAt?.toISOString(),
    createdAt: createdAt.toISOString(),
    updatedAt: (solvedAt ?? createdAt).toISOString(),
  });

  const solved = order.map((seedIndex, i) => {
    const solvedAt = pastDate(solveDays[i]);
    // Every fourth question sat in the backlog for a while before it was solved.
    const createdAt = i % 4 === 0 ? new Date(solvedAt.getTime() - int(2, 20) * DAY_MS) : solvedAt;
    return toQuestion(SOLVED[seedIndex], createdAt, solvedAt);
  });
  const pending = BACKLOG.map((seed) => toQuestion(seed, pastDate(int(1, 50))));

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const appIds = new Map(APPLICATIONS.map((a) => [a.key, newId()]));
  const interviewIds = INTERVIEWS.map(() => newId());

  const interviews: Interview[] = INTERVIEWS.map((seed, i) => {
    const scheduledAt = new Date(startOfToday.getTime() + seed.inDays * DAY_MS + seed.hour * 3_600_000);
    const app = APPLICATIONS.find((a) => a.key === seed.app)!;
    const createdAt = new Date(Math.min(scheduledAt.getTime() - 3 * DAY_MS, now));
    return {
      id: interviewIds[i],
      userId: DEMO_USER_ID,
      applicationId: appIds.get(seed.app)!,
      company: app.company,
      role: app.role,
      round: seed.round,
      type: seed.type,
      status: seed.status,
      outcome: seed.outcome ?? null,
      scheduledAt: scheduledAt.toISOString(),
      durationMins: seed.durationMins,
      timezone: tz,
      interviewers: seed.interviewers ?? [],
      location: seed.location ?? null,
      notes: seed.notes ?? null,
      outcomeNotes: seed.outcomeNotes ?? null,
      questionIds: [],
      loopId: null,
      completedAt:
        seed.status === "completed"
          ? new Date(scheduledAt.getTime() + seed.durationMins * 60_000).toISOString()
          : null,
      rescheduledToId: seed.rescheduledTo !== undefined ? interviewIds[seed.rescheduledTo] : null,
      createdAt: createdAt.toISOString(),
      updatedAt: createdAt.toISOString(),
    };
  });

  const applications: DemoApplication[] = APPLICATIONS.map((a) => {
    const first = Math.min(
      ...interviews.filter((i) => i.applicationId === appIds.get(a.key)).map((i) => Date.parse(i.createdAt)),
    );
    const createdAt = new Date(first - 5 * DAY_MS).toISOString();
    return { id: appIds.get(a.key)!, company: a.company, role: a.role, status: a.status, createdAt, updatedAt: createdAt };
  });

  return {
    version: VERSION,
    seededAt: new Date(now).toISOString(),
    questions: [...solved, ...pending],
    applications,
    interviews,
  };
};

let db: DemoDb | null = null;

export const getDb = (): DemoDb => {
  if (db) return db;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as DemoDb | null;
    if (stored?.version === VERSION && Date.now() - Date.parse(stored.seededAt) < MAX_AGE_MS) {
      db = stored;
      return db;
    }
  } catch {
    // corrupted, rebuild below
  }
  db = build();
  saveDb();
  return db;
};

export const saveDb = () => {
  if (!db) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // storage full or disabled: the demo still works for this page load
  }
};
