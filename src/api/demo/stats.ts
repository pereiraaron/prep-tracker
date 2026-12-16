/**
 * In-browser port of the backend's stats endpoints (prep-tracker-backend
 * src/controllers/stats.ts and interviewStats.ts), computed over demo data.
 */
import type { Question } from "../questions";
import type { Interview, InterviewStats } from "../interviews";
import { CATEGORY_LABEL, PREP_CATEGORIES, QUESTION_SOURCES, type PrepCategory } from "../types";
import type { BatchStatsResponse } from "../stats";

const DAY_MS = 86_400_000;
const CATEGORIES = PREP_CATEGORIES.map((c) => c.value);
const DIFFICULTIES = ["easy", "medium", "hard"];
const SOURCES = QUESTION_SOURCES.map((s) => s.value as string);

const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Calendar date (YYYY-MM-DD) in the viewer's timezone. */
const dayKey = (date: Date | string) => new Date(date).toLocaleDateString("en-CA", { timeZone: tz });

/** Shift a YYYY-MM-DD string by whole days. */
const addDays = (ymd: string, days: number) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** ISO week label (e.g. 2026-W07), the same format as Mongo's "%G-W%V". */
const isoWeek = (ymd: string) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 3); // Thursday of this week
  const year = d.getUTCFullYear();
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const week = 1 + Math.round(((d.getTime() - jan4.getTime()) / DAY_MS - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
};

const countBy = <T>(items: T[], key: (item: T) => string | undefined | null) => {
  const map = new Map<string, number>();
  for (const item of items) {
    const k = key(item);
    if (k) map.set(k, (map.get(k) ?? 0) + 1);
  }
  return map;
};

const topCounts = (items: Question[], field: "topics" | "companyTags" | "tags", label: string) => {
  const counts = new Map<string, number>();
  for (const q of items) for (const v of q[field] ?? []) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([value, count]) => ({ [label]: value, count }));
};

const statusBreakdown = (
  questions: Question[],
  allValues: string[],
  keyName: string,
  key: (q: Question) => string | undefined | null,
) =>
  allValues.map((value) => {
    const matching = questions.filter((q) => key(q) === value);
    const solved = matching.filter((q) => q.status === "solved").length;
    const pending = matching.filter((q) => q.status === "pending").length;
    const total = solved + pending;
    return {
      [keyName]: value,
      count: solved,
      total,
      solved,
      pending,
      completionRate: total > 0 ? Math.round((solved / total) * 100) : 0,
    };
  });

// ---- Activity ----

const computeStreaks = (solved: Question[]) => {
  const dates = [...new Set(solved.map((q) => dayKey(q.solvedAt!)))].sort();
  if (!dates.length) return { currentStreak: 0, longestStreak: 0, totalActiveDays: 0 };

  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < dates.length; i++) {
    run = addDays(dates[i - 1], 1) === dates[i] ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
  }

  const today = dayKey(new Date());
  const latest = dates[dates.length - 1];
  let currentStreak = 0;
  if (latest === today || latest === addDays(today, -1)) {
    const set = new Set(dates);
    for (let d = latest; set.has(d); d = addDays(d, -1)) currentStreak++;
  }
  return { currentStreak, longestStreak, totalActiveDays: dates.length };
};

const computeHeatmap = (solved: Question[]) => {
  const year = String(new Date().getFullYear());
  const heatmap: Record<string, number> = {};
  for (const q of solved) {
    const d = dayKey(q.solvedAt!);
    if (d.startsWith(year)) heatmap[d] = (heatmap[d] ?? 0) + 1;
  }
  return heatmap;
};

const computeProgress = (solved: Question[]) => {
  const today = dayKey(new Date());
  const perDay = countBy(solved, (q) => dayKey(q.solvedAt!));

  const progress: { date: string; solved: number }[] = [];
  for (let d = addDays(today, -14); d <= today; d = addDays(d, 1)) {
    progress.push({ date: d, solved: perDay.get(d) ?? 0 });
  }

  const perWeek = countBy(solved, (q) => isoWeek(dayKey(q.solvedAt!)));
  const weeklyProgress: { week: string; startDate: string; solved: number }[] = [];
  const start84 = addDays(today, -84);
  const monday = addDays(start84, -((new Date(`${start84}T00:00:00Z`).getUTCDay() + 6) % 7));
  for (let d = monday; d <= today; d = addDays(d, 7)) {
    weeklyProgress.push({ week: isoWeek(d), startDate: d, solved: perWeek.get(isoWeek(d)) ?? 0 });
  }

  const start90 = addDays(today, -90);
  let running = solved.filter((q) => dayKey(q.solvedAt!) < start90).length;
  const cumulativeProgress: { date: string; total: number }[] = [];
  for (let d = start90; d <= today; d = addDays(d, 1)) {
    running += perDay.get(d) ?? 0;
    cumulativeProgress.push({ date: d, total: running });
  }

  return { progress, weeklyProgress, cumulativeProgress };
};

const computeDailyByCategory = (solved: Question[]) => {
  const today = dayKey(new Date());
  const start = addDays(today, -14);
  const recent = solved.filter((q) => q.category && dayKey(q.solvedAt!) >= start);
  const present = new Set(recent.map((q) => q.category));
  const categories = CATEGORIES.filter((c) => present.has(c));

  const days: Record<string, string | number>[] = [];
  for (let d = start; d <= today; d = addDays(d, 1)) {
    const entry: Record<string, string | number> = { date: d };
    for (const c of categories) {
      entry[c] = recent.filter((q) => q.category === c && dayKey(q.solvedAt!) === d).length;
    }
    days.push(entry);
  }
  return { categories, days };
};

// ---- Insights (same rules as the backend's buildTips / buildMilestones) ----

interface DimensionEntry {
  count: number;
  lastSolved: Date | null;
}

const byDimension = (solved: Question[], key: (q: Question) => string | undefined | null, init: string[]) => {
  const map = new Map<string, DimensionEntry>(init.map((k) => [k, { count: 0, lastSolved: null }]));
  for (const q of solved) {
    const k = key(q);
    if (!k) continue;
    const entry = map.get(k) ?? { count: 0, lastSolved: null };
    entry.count++;
    const at = new Date(q.solvedAt!);
    if (!entry.lastSolved || at > entry.lastSolved) entry.lastSolved = at;
    map.set(k, entry);
  }
  return map;
};

type Tip = { text: string; priority: "high" | "medium" | "low" };

const computeInsights = (questions: Question[]) => {
  const now = new Date();
  const solved = questions.filter((q) => q.status === "solved");
  const pending = questions.filter((q) => q.status === "pending");
  const categoryMap = byDimension(solved, (q) => q.category, CATEGORIES);
  const difficultyMap = byDimension(solved, (q) => q.difficulty, DIFFICULTIES);
  const sixtyDaysAgo = addDays(dayKey(now), -60);
  const dailySolves = countBy(
    solved.filter((q) => dayKey(q.solvedAt!) >= sixtyDaysAgo),
    (q) => dayKey(q.solvedAt!),
  );
  const weekAgo = now.getTime() - 7 * DAY_MS;
  const backlogCleared = solved.filter(
    (q) => Date.parse(q.solvedAt!) >= weekAgo && Date.parse(q.solvedAt!) - Date.parse(q.createdAt) > 60_000,
  ).length;
  const backlogAdded = pending.filter((q) => Date.parse(q.createdAt) >= weekAgo).length;
  const oldestPending = pending.reduce<Date | null>((oldest, q) => {
    const d = new Date(q.createdAt);
    return !oldest || d < oldest ? d : oldest;
  }, null);

  // Tips
  const tips: Tip[] = [];
  const daysAgo = (d: Date | null) => (d ? Math.floor((now.getTime() - d.getTime()) / DAY_MS) : null);
  for (const [name, e] of categoryMap) {
    if (e.count === 0) continue;
    const label = CATEGORY_LABEL[name as PrepCategory] || name;
    const d = daysAgo(e.lastSolved);
    if (d !== null && d > 14)
      tips.push({ text: `${label} is getting rusty — last practiced ${d} days ago. Time for a refresher!`, priority: "high" });
    else if (d !== null && d > 7)
      tips.push({ text: `It's been ${d} days since you solved a ${label} question. Keep the streak alive!`, priority: "medium" });
  }

  const totalSolved = solved.length;
  const categorised = [...categoryMap.values()].reduce((s, e) => s + e.count, 0);
  if (categorised > 0) {
    let weakest: { label: string; count: number } | null = null;
    for (const [name, e] of categoryMap) {
      if (!weakest || e.count < weakest.count) weakest = { label: CATEGORY_LABEL[name as PrepCategory] || name, count: e.count };
    }
    if (weakest && weakest.count === 0)
      tips.push({ text: `${weakest.label} needs attention — no questions solved yet`, priority: "medium" });
  }

  const hardSolved = difficultyMap.get("hard")?.count ?? 0;
  if (categorised > 0 && hardSolved / categorised < 0.15) {
    tips.push(
      hardSolved === 0
        ? { text: "No Hard problems solved yet — try one to level up your problem-solving skills", priority: "medium" }
        : { text: `Only ${hardSolved} of your ${categorised} solves are Hard — mix in a few more to build confidence`, priority: "medium" },
    );
  }
  const mediumSolved = difficultyMap.get("medium")?.count ?? 0;
  if (categorised > 10 && mediumSolved / categorised < 0.2) {
    tips.push({ text: "Medium problems are underrepresented — try adding more to balance your practice", priority: "low" });
  }

  let weekSolved = 0;
  for (let i = 0; i < 7; i++) weekSolved += dailySolves.get(addDays(dayKey(now), -i)) ?? 0;

  const backlogCount = pending.length;
  if (backlogCount > 0) {
    const s = (n: number) => (n === 1 ? "" : "s");
    if (backlogCount >= 20) {
      if (backlogCleared > 0 && backlogCleared - backlogAdded > 0)
        tips.push({ text: `You've cleared ${backlogCleared} backlog item${s(backlogCleared)} this week — ${backlogCount} left, keep going!`, priority: "low" });
      else if (backlogCleared > 0)
        tips.push({ text: `${backlogCleared} backlog item${s(backlogCleared)} cleared this week, but ${backlogAdded} new one${s(backlogAdded)} added — try to stay ahead!`, priority: "medium" });
      else
        tips.push({ text: `You have ${backlogCount} items in your backlog — consider picking one to tackle today`, priority: "medium" });
    } else if (backlogCount >= 5) {
      tips.push(
        backlogCleared > 0
          ? { text: `Down to ${backlogCount} in your backlog after clearing ${backlogCleared} this week — solid progress!`, priority: "low" }
          : { text: `${backlogCount} questions in your backlog — a quick session could knock a few out`, priority: "low" },
      );
    } else {
      tips.push({ text: `Only ${backlogCount} item${s(backlogCount)} left in your backlog — you're almost at zero!`, priority: "low" });
    }

    const oldestDays = daysAgo(oldestPending) ?? 0;
    if (oldestDays > 30)
      tips.push({ text: `Your oldest backlog item has been waiting ${oldestDays} days — maybe it's time to revisit or remove it`, priority: "low" });
    else if (oldestDays > 14)
      tips.push({ text: "Some backlog items are over 2 weeks old — a good time to review what's still relevant", priority: "low" });
  }
  if (weekSolved >= 5)
    tips.push({ text: `${weekSolved} questions solved this week — you're on fire! Keep it going`, priority: "low" });

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  tips.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  // Milestones
  const milestones: { name: string; achieved: boolean; progress: string }[] = [];
  const m = (name: string, value: number, goal: number) =>
    milestones.push({ name, achieved: value >= goal, progress: `${Math.min(value, goal)}/${goal}` });
  m("First Question", totalSolved, 1);
  m("Getting Started", totalSolved, 10);
  m("Half Century", totalSolved, 50);
  m("Century", totalSolved, 100);
  m("First Hard", hardSolved, 1);
  m("Hard Grinder", hardSolved, 10);
  const catsWithSolves = [...categoryMap.values()].filter((e) => e.count > 0).length;
  m("Category Explorer", catsWithSolves, 3);
  milestones.push({
    name: "Well Rounded",
    achieved: catsWithSolves >= categoryMap.size,
    progress: `${catsWithSolves}/${categoryMap.size}`,
  });
  let run = 0;
  let maxRun = 0;
  for (let i = 0; i < 60; i++) {
    run = (dailySolves.get(addDays(dayKey(now), -i)) ?? 0) > 0 ? run + 1 : 0;
    maxRun = Math.max(maxRun, run);
  }
  m("Streak: 7 Days", maxRun, 7);
  m("Streak: 30 Days", maxRun, 30);

  return { tips: tips.slice(0, 5), milestones };
};

// ---- Endpoints ----

export const getStreaks = (questions: Question[]) =>
  computeStreaks(questions.filter((q) => q.status === "solved" && q.solvedAt));

export const getBatch = (questions: Question[], keys: string[] | null, category?: string): BatchStatsResponse => {
  const want = (key: string) => !keys || keys.includes(key);
  const solved = questions.filter((q) => q.status === "solved" && q.solvedAt);
  const solvedInCategory = category ? solved.filter((q) => q.category === category) : solved;
  const result: Record<string, unknown> = {};

  if (want("overview")) {
    const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    const byDifficulty = Object.fromEntries(DIFFICULTIES.map((d) => [d, 0]));
    for (const q of solved) {
      if (q.category) byCategory[q.category]++;
      if (q.difficulty) byDifficulty[q.difficulty]++;
    }
    result.overview = {
      totalSolved: solved.length,
      backlogCount: questions.filter((q) => q.status === "pending").length,
      byCategory,
      byDifficulty,
    };
  }
  if (want("categories")) result.categories = statusBreakdown(questions, CATEGORIES, "category", (q) => q.category);
  if (want("difficulties"))
    result.difficulties = statusBreakdown(questions, DIFFICULTIES, "difficulty", (q) => q.difficulty);
  if (want("sources")) result.sources = statusBreakdown(questions, SOURCES, "source", (q) => q.source);
  if (want("difficultyByCategory")) {
    result.difficultyByCategory = CATEGORIES.map((category) => {
      const inCat = solved.filter((q) => q.category === category);
      const easy = inCat.filter((q) => q.difficulty === "easy").length;
      const medium = inCat.filter((q) => q.difficulty === "medium").length;
      const hard = inCat.filter((q) => q.difficulty === "hard").length;
      return { category, easy, medium, hard, total: easy + medium + hard };
    });
  }
  if (want("topics")) result.topics = topCounts(solvedInCategory, "topics", "topic");
  if (want("companyTags")) result.companyTags = topCounts(solvedInCategory, "companyTags", "companyTag");
  if (want("tags")) result.tags = topCounts(solved, "tags", "tag");
  if (want("progress") || want("weeklyProgress") || want("cumulativeProgress")) {
    const p = computeProgress(solvedInCategory);
    if (want("progress")) result.progress = p.progress;
    if (want("weeklyProgress")) result.weeklyProgress = p.weeklyProgress;
    if (want("cumulativeProgress")) result.cumulativeProgress = p.cumulativeProgress;
  }
  if (want("heatmap")) result.heatmap = computeHeatmap(solved);
  if (want("streaks")) result.streaks = computeStreaks(solved);
  if (want("dailyByCategory")) result.dailyByCategory = computeDailyByCategory(solvedInCategory);
  if (want("insights")) result.insights = computeInsights(questions);

  return result as BatchStatsResponse;
};

export const getInterviewStats = (interviews: Interview[]): InterviewStats => {
  const now = Date.now();
  const byStatus = Object.fromEntries(
    ["scheduled", "completed", "cancelled", "no_show", "rescheduled"].map((s) => [s, 0]),
  );
  const byOutcome = Object.fromEntries(
    ["awaiting", "advanced", "offer", "rejected", "ghosted", "withdrawn"].map((o) => [o, 0]),
  );
  const byType: Record<string, number> = {};
  for (const i of interviews) {
    byStatus[i.status]++;
    if (i.outcome) byOutcome[i.outcome]++;
    byType[i.type] = (byType[i.type] ?? 0) + 1;
  }
  const upcoming = interviews
    .filter((i) => i.status === "scheduled" && i.scheduledAt && Date.parse(i.scheduledAt) >= now)
    .sort((a, b) => Date.parse(a.scheduledAt!) - Date.parse(b.scheduledAt!))
    .slice(0, 10)
    .map(({ id, applicationId, company, role, round, type, scheduledAt, loopId }) => ({
      id, applicationId, company, role, round, type, scheduledAt, loopId,
    }));
  return {
    total: interviews.length,
    awaitingFeedback: interviews.filter((i) => i.status === "completed" && i.outcome === "awaiting").length,
    byStatus,
    byOutcome,
    byType,
    upcoming,
  };
};
