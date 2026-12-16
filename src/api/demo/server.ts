/**
 * Mock backend for demo mode. apiFetch routes here instead of the network, and
 * each handler mirrors the matching prep-tracker-backend controller over data
 * kept in localStorage, so every page works without an account.
 */
import { API_BASE_URL } from "../client";
import type { Question, QuestionListItem, Solution } from "../questions";
import { MULTIPLE_SOLUTIONS_CATEGORIES, SOLUTION_OPTIONAL_CATEGORIES, type PrepCategory } from "../types";
import type { Interview, InterviewOutcome } from "../interviews";
import { DEMO_USER_ID, getDb, newId, saveDb } from "./db";
import { getBatch, getInterviewStats, getStreaks } from "./stats";

type Body = Record<string, any>;
type Item = Record<string, any>;

const fail = (message: string): never => {
  throw new Error(message);
};

// ---- Helpers ----

const nowIso = () => new Date().toISOString();

/** Same pagination rules as the backend: page ≥ 1, 1 ≤ limit ≤ 100, default 50. */
const paginate = <T>(items: T[], params: URLSearchParams) => {
  const page = Math.max(1, parseInt(params.get("page") ?? "") || 1);
  const limit = Math.min(100, Math.max(1, parseInt(params.get("limit") ?? "") || 50));
  return {
    data: items.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total: items.length, totalPages: Math.ceil(items.length / limit) },
  };
};

/** Mongo-style sort on one field: "-field" is descending, missing values sort first. */
const sortBy = <T extends Item>(items: T[], param: string | null, allowed: string[], fallback: string) => {
  const raw = param && allowed.includes(param.replace(/^-/, "")) ? param : fallback;
  const dir = raw.startsWith("-") ? -1 : 1;
  const field = raw.replace(/^-/, "");
  return [...items].sort((a, b) => {
    const x = a[field];
    const y = b[field];
    if (x === y) return 0;
    if (x === undefined || x === null) return -dir;
    if (y === undefined || y === null) return dir;
    return (x < y ? -1 : 1) * dir;
  });
};

const CANONICAL_TAGS: Record<string, string> = {
  usestate: "useState",
  useeffect: "useEffect",
  usecallback: "useCallback",
  usememo: "useMemo",
  useref: "useRef",
  useid: "useId",
  intersectionobserver: "IntersectionObserver",
  "intersection observer": "IntersectionObserver",
};
const CANONICAL_COMPANIES: Record<string, string> = {
  bytedance: "ByteDance",
  linkedin: "LinkedIn",
  paypal: "PayPal",
  servicenow: "ServiceNow",
  thoughtspot: "ThoughtSpot",
  tiktok: "TikTok",
};

const normalizeTag = (t: string) => CANONICAL_TAGS[t.trim().toLowerCase()] ?? t.trim().toLowerCase();
const normalizeCompany = (t: string) =>
  CANONICAL_COMPANIES[t.trim().toLowerCase()] ??
  t.trim().replace(/[A-Za-z0-9]+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());

const dedupe = (values: string[] | undefined | null, normalize: (v: string) => string) => {
  if (!values) return values;
  const seen = new Set<string>();
  return values.map(normalize).filter((v) => v && !seen.has(v.toLowerCase()) && seen.add(v.toLowerCase()));
};

/** Validates and cleans a create/update body the way the backend's zod schemas do. */
const cleanQuestionBody = (body: Body) => {
  const out: Body = { ...body };
  if (out.title !== undefined) {
    out.title = String(out.title).trim();
    if (!out.title) fail("Title is required");
  }
  if (out.topics) out.topics = dedupe(out.topics, (t) => t.trim().toLowerCase());
  if (out.tags) out.tags = dedupe(out.tags, normalizeTag);
  if (out.companyTags) out.companyTags = dedupe(out.companyTags, normalizeCompany);
  if (out.solutions) {
    out.solutions = (out.solutions as Solution[]).map((s) => ({
      ...(s.label ? { label: s.label.trim() } : {}),
      content: s.content.trim(),
    }));
  }
  return out;
};

const hasSolutionContent = (solutions?: Solution[]) => !!solutions?.some((s) => s.content.trim());

const checkMultipleSolutions = (category: PrepCategory | null | undefined, solutions?: Solution[]) => {
  if ((solutions?.length ?? 0) > 1 && !(category && MULTIPLE_SOLUTIONS_CATEGORIES.includes(category))) {
    fail("Multiple solutions are only allowed for DSA and Machine Coding categories");
  }
};

/** List responses leave out the large notes/solutions fields. */
const toListItem = ({ notes, solutions, ...rest }: Question): QuestionListItem => {
  void notes;
  void solutions;
  return rest;
};

const findQuestion = (id: string) =>
  getDb().questions.find((q) => q.id === id) ?? fail("Question not found");

// ---- Questions ----

const QUESTION_FILTERS = (params: URLSearchParams) => {
  const topic = params.get("topic")?.trim().toLowerCase();
  const tag = params.get("tag") ? normalizeTag(params.get("tag")!) : undefined;
  const company = params.get("companyTag") ? normalizeCompany(params.get("companyTag")!) : undefined;
  const date = (key: string) => {
    const v = params.get(key);
    const t = v ? Date.parse(v) : NaN;
    return isNaN(t) ? null : t;
  };
  const solvedAfter = date("solvedAfter");
  const solvedBefore = date("solvedBefore");
  const createdAfter = date("createdAfter");
  const createdBefore = date("createdBefore");

  return (q: Question) =>
    (!params.get("category") || q.category === params.get("category")) &&
    (!params.get("difficulty") || q.difficulty === params.get("difficulty")) &&
    (!params.get("source") || q.source === params.get("source")) &&
    (!topic || q.topics.includes(topic)) &&
    (!tag || q.tags.includes(tag)) &&
    (!company || q.companyTags.includes(company)) &&
    (params.get("starred") !== "true" || q.starred) &&
    (solvedAfter === null || (!!q.solvedAt && Date.parse(q.solvedAt) >= solvedAfter)) &&
    (solvedBefore === null || (!!q.solvedAt && Date.parse(q.solvedAt) <= solvedBefore)) &&
    (createdAfter === null || Date.parse(q.createdAt) >= createdAfter) &&
    (createdBefore === null || Date.parse(q.createdAt) <= createdBefore);
};

const listQuestions = (params: URLSearchParams) => {
  // ?backlog=true → pending only, ?backlog=all → everything, default → solved only
  const backlog = params.get("backlog");
  const status = backlog === "true" ? "pending" : backlog === "all" ? params.get("status") : "solved";
  const matches = QUESTION_FILTERS(params);
  const items = getDb().questions.filter((q) => (!status || q.status === status) && matches(q));
  const sorted = sortBy(items, params.get("sort"), ["createdAt", "updatedAt", "solvedAt", "title", "difficulty"], "-createdAt");
  return paginate(sorted.map(toListItem), params);
};

const listBacklog = (params: URLSearchParams) => {
  const matches = QUESTION_FILTERS(params);
  const items = getDb().questions.filter((q) => q.status === "pending" && matches(q));
  const sorted = sortBy(items, params.get("sort"), ["createdAt", "updatedAt", "title", "difficulty"], "-createdAt");
  return paginate(sorted.map(toListItem), params);
};

const searchQuestions = (params: URLSearchParams) => {
  const q = params.get("q")?.trim() ?? "";
  if (!q) fail("Search query 'q' is required");
  if (q.length > 200) fail("Search query must be 200 characters or less");

  const filtered = getDb().questions.filter(
    (item) =>
      (!params.get("status") || item.status === params.get("status")) &&
      (!params.get("difficulty") || item.difficulty === params.get("difficulty")) &&
      (!params.get("category") || item.category === params.get("category")) &&
      (!params.get("source") || item.source === params.get("source")),
  );
  const fields = (item: Question) => [item.title, ...item.topics, ...item.tags, ...item.companyTags];

  // Substring match first (like the backend's regex search), then any whole word (like its text index).
  const needle = q.toLowerCase();
  let hits = filtered.filter((item) => fields(item).some((f) => f.toLowerCase().includes(needle)));
  if (!hits.length) {
    const words = needle.split(/\s+/).filter((w) => w.length >= 3);
    hits = filtered.filter((item) =>
      words.some((w) => fields(item).some((f) => f.toLowerCase().split(/\W+/).includes(w))),
    );
  }
  return paginate(sortBy(hits, null, [], "-createdAt").map(toListItem), params);
};

const createQuestion = (raw: Body, asBacklog: boolean) => {
  const body = cleanQuestionBody(raw);
  checkMultipleSolutions(body.category, body.solutions);
  const now = nowIso();
  const question: Question = {
    id: newId(),
    userId: DEMO_USER_ID,
    category: body.category,
    title: body.title,
    status: asBacklog ? "pending" : "solved",
    difficulty: body.difficulty,
    topics: body.topics ?? [],
    source: body.source,
    url: body.url,
    tags: body.tags ?? [],
    companyTags: body.companyTags ?? [],
    starred: false,
    notes: body.notes,
    solutions: body.solutions,
    solvedAt: asBacklog ? undefined : now,
    createdAt: now,
    updatedAt: now,
  };
  getDb().questions.push(question);
  return toListItem(question);
};

const updateQuestion = (id: string, raw: Body) => {
  const question = findQuestion(id);
  const body = cleanQuestionBody(raw);
  if (body.solutions !== undefined) checkMultipleSolutions(body.category ?? question.category, body.solutions);

  const fields = ["title", "notes", "solutions", "difficulty", "topics", "source", "url", "tags", "companyTags", "category"] as const;
  for (const field of fields) {
    const value = body[field];
    if (value === undefined) continue;
    // null clears an optional field (difficulty, topics, source, category)
    (question as Item)[field] = value !== null ? value : field === "topics" ? [] : field === "category" ? null : undefined;
  }
  if (hasSolutionContent(body.solutions)) {
    question.status = "solved";
    question.solvedAt ??= nowIso();
  }
  question.updatedAt = nowIso();
  return toListItem(question);
};

const solveQuestion = (id: string, raw: Body = {}) => {
  const question = findQuestion(id);
  if (question.status === "solved") fail("Question is already solved");
  const body = cleanQuestionBody(raw);
  const required = !(question.category && SOLUTION_OPTIONAL_CATEGORIES.includes(question.category));
  if (required && !hasSolutionContent(body.solutions)) fail("Solution is required for this category");
  checkMultipleSolutions(question.category, body.solutions);

  question.status = "solved";
  question.solvedAt = nowIso();
  if (body.solutions?.length) question.solutions = body.solutions;
  question.updatedAt = nowIso();
  return toListItem(question);
};

const resetQuestion = (id: string) => {
  const question = findQuestion(id);
  if (question.status !== "solved") fail("Question is not solved");
  question.status = "pending";
  question.solvedAt = undefined;
  question.updatedAt = nowIso();
  return toListItem(question);
};

const toggleStar = (id: string) => {
  const question = findQuestion(id);
  question.starred = !question.starred;
  return toListItem(question);
};

const deleteQuestions = (ids: string[]) => {
  const db = getDb();
  const before = db.questions.length;
  db.questions = db.questions.filter((q) => !ids.includes(q.id));
  return before - db.questions.length;
};

const DEFAULT_TAGS = [
  "revisit",
  "tricky",
  "important",
  "weak-area",
  "interview-ready",
  "needs-review",
  "top-interview",
  "asked-in-interview",
  "follow-up",
];

/** Most-used values first, then the default tags not already present. */
const ranked = (values: string[], limit: number) => {
  const counts = new Map<string, { value: string; count: number }>();
  for (const v of values) {
    const key = v.toLowerCase();
    const entry = counts.get(key) ?? { value: v, count: 0 };
    entry.count++;
    counts.set(key, entry);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)).slice(0, limit).map((e) => e.value);
};
const withDefaults = (values: string[]) => {
  const seen = new Set(values.map((v) => v.toLowerCase()));
  return [...values, ...DEFAULT_TAGS.filter((t) => !seen.has(t))];
};

const getSuggestions = () => {
  const questions = getDb().questions;
  const topicsByCategory: Record<string, string[]> = {};
  const tagsByCategory: Record<string, string[]> = {};
  for (const category of ["dsa", "system_design", "machine_coding", "language_framework", "theory"]) {
    const inCategory = questions.filter((q) => q.category === category);
    topicsByCategory[category] = ranked(inCategory.flatMap((q) => q.topics.map((t) => t.toLowerCase())), 40);
    tagsByCategory[category] = withDefaults(ranked(inCategory.flatMap((q) => q.tags), 40));
  }
  return {
    topicsByCategory,
    tagsByCategory,
    tags: withDefaults(ranked(questions.flatMap((q) => q.tags), 50)),
    companyTags: ranked(questions.flatMap((q) => q.companyTags), 1000),
  };
};

// ---- Interviews and applications ----

const TERMINAL_OUTCOMES: InterviewOutcome[] = ["offer", "rejected", "ghosted", "withdrawn"];
const TERMINAL_APP_STATUSES = ["offer", "rejected", "withdrawn", "ghosted"];
const OUTCOME_TO_APP_STATUS: Record<InterviewOutcome, string | null> = {
  awaiting: null,
  advanced: "interviewing",
  offer: "offer",
  rejected: "rejected",
  ghosted: "ghosted",
  withdrawn: "withdrawn",
};

const findInterview = (id: string) =>
  getDb().interviews.find((i) => i.id === id) ?? fail("Interview not found");

const findApplication = (id: string) =>
  getDb().applications.find((a) => a.id === id) ?? fail("Application not found");

const cascadeOutcome = (applicationId: string, outcome: InterviewOutcome) => {
  const next = OUTCOME_TO_APP_STATUS[outcome];
  const app = getDb().applications.find((a) => a.id === applicationId);
  if (!next || !app) return;
  // A closed application isn't reopened by a non-final outcome.
  if (TERMINAL_APP_STATUSES.includes(app.status) && !TERMINAL_OUTCOMES.includes(outcome)) return;
  app.status = next;
  app.updatedAt = nowIso();
};

const nextRound = (applicationId: string) =>
  Math.max(0, ...getDb().interviews.filter((i) => i.applicationId === applicationId).map((i) => i.round)) + 1;

const createNextRoundIfRequested = (interview: Interview, outcome: InterviewOutcome, createNext?: boolean) => {
  if (!createNext || outcome !== "advanced") return null;
  const now = nowIso();
  const next: Interview = {
    id: newId(),
    userId: DEMO_USER_ID,
    applicationId: interview.applicationId,
    company: interview.company,
    role: interview.role,
    round: nextRound(interview.applicationId),
    type: interview.type,
    status: "scheduled",
    outcome: null,
    scheduledAt: null,
    timezone: interview.timezone,
    interviewers: [],
    questionIds: [],
    loopId: interview.loopId,
    createdAt: now,
    updatedAt: now,
  };
  getDb().interviews.push(next);
  return next;
};

/** List responses leave out the notes fields, like the backend's projection. */
const toInterviewListItem = ({ notes, outcomeNotes, ...rest }: Interview) => {
  void notes;
  void outcomeNotes;
  return rest;
};

const listInterviews = (params: URLSearchParams) => {
  const now = Date.now();
  const upcoming = params.get("upcoming") === "true";
  const items = getDb().interviews.filter(
    (i) =>
      (!params.get("status") || i.status === params.get("status")) &&
      (!params.get("outcome") || i.outcome === params.get("outcome")) &&
      (!params.get("type") || i.type === params.get("type")) &&
      (!upcoming || (i.status === "scheduled" && !!i.scheduledAt && Date.parse(i.scheduledAt) >= now)),
  );
  const sorted = sortBy(items, params.get("sort"), ["scheduledAt", "round", "createdAt", "updatedAt", "company"], "scheduledAt");
  const page = paginate(sorted.map(toInterviewListItem), params);
  page.pagination.totalPages ||= 1;
  return page;
};

const createInterview = (body: Body) => {
  const app = findApplication(body.applicationId);
  const now = nowIso();
  const interview: Interview = {
    id: newId(),
    userId: DEMO_USER_ID,
    applicationId: app.id,
    company: app.company,
    role: app.role,
    round: body.round ?? nextRound(app.id),
    type: body.type,
    status: "scheduled",
    outcome: null,
    scheduledAt: body.scheduledAt ?? null,
    durationMins: body.durationMins ?? null,
    timezone: body.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    interviewers: body.interviewers ?? [],
    location: body.location ?? null,
    notes: body.notes ?? null,
    questionIds: [],
    loopId: null,
    createdAt: now,
    updatedAt: now,
  };
  getDb().interviews.push(interview);
  // First interview moves a wishlist/applied application to interviewing.
  if (["wishlist", "applied"].includes(app.status)) {
    app.status = "interviewing";
    app.updatedAt = now;
  }
  return interview;
};

const completeInterview = (id: string, body: Body) => {
  const interview = findInterview(id);
  if (interview.status === "rescheduled") fail("Cannot complete a rescheduled interview");
  if (interview.status === "completed") fail("Interview is already completed; use the outcome endpoint to update it");
  interview.status = "completed";
  interview.outcome = body.outcome ?? "awaiting";
  interview.completedAt = nowIso();
  if (body.outcomeNotes !== undefined) interview.outcomeNotes = body.outcomeNotes;
  interview.updatedAt = nowIso();
  cascadeOutcome(interview.applicationId, interview.outcome!);
  return { interview, nextRound: createNextRoundIfRequested(interview, interview.outcome!, body.createNextRound) };
};

const setOutcome = (id: string, body: Body) => {
  const interview = findInterview(id);
  if (interview.status !== "completed") fail("Outcome can only be set on completed interviews");
  interview.outcome = body.outcome;
  if (body.outcomeNotes !== undefined) interview.outcomeNotes = body.outcomeNotes;
  interview.updatedAt = nowIso();
  cascadeOutcome(interview.applicationId, body.outcome);
  return { interview, nextRound: createNextRoundIfRequested(interview, body.outcome, body.createNextRound) };
};

const rescheduleInterview = (id: string, body: Body) => {
  const previous = findInterview(id);
  if (previous.status === "rescheduled" || previous.status === "cancelled") fail("Interview cannot be rescheduled");
  const now = nowIso();
  const replacement: Interview = {
    ...previous,
    id: newId(),
    status: "scheduled",
    outcome: null,
    completedAt: null,
    rescheduledToId: null,
    scheduledAt: body.scheduledAt,
    durationMins: body.durationMins ?? previous.durationMins,
    location: body.location ?? previous.location,
    notes: body.notes ?? previous.notes,
    createdAt: now,
    updatedAt: now,
  };
  getDb().interviews.push(replacement);
  previous.status = "rescheduled";
  previous.outcome = null;
  previous.rescheduledToId = replacement.id;
  previous.updatedAt = now;
  return { previous, interview: replacement };
};

const deleteInterview = (id: string) => {
  findInterview(id);
  const db = getDb();
  db.interviews = db.interviews.filter((i) => i.id !== id);
  return { id, deleted: true };
};

const listApplications = (params: URLSearchParams) => {
  const sorted = sortBy(getDb().applications, params.get("sort"), ["updatedAt", "createdAt", "company", "status"], "company");
  const page = paginate(
    sorted.map(({ id, company, role, status }) => ({ id, company, role, status })),
    params,
  );
  page.pagination.totalPages ||= 1;
  return page;
};

const createApplication = (body: Body) => {
  const company = String(body.company ?? "").trim();
  const role = String(body.role ?? "").trim();
  if (!company || !role) fail("Company and role are required");
  const now = nowIso();
  const app = { id: newId(), company: normalizeCompany(company), role, status: body.status ?? "wishlist", createdAt: now, updatedAt: now };
  getDb().applications.push(app);
  return { id: app.id, company: app.company, role: app.role, status: app.status };
};

// ---- Router ----

type Handler = (ctx: { params: URLSearchParams; body: Body; id: string }) => unknown;

const routes: [method: string, pattern: RegExp, handler: Handler, writes?: boolean][] = [
  ["GET", /^\/questions$/, ({ params }) => listQuestions(params)],
  ["POST", /^\/questions$/, ({ body }) => createQuestion(body, false), true],
  ["GET", /^\/questions\/search$/, ({ params }) => searchQuestions(params)],
  ["GET", /^\/questions\/suggestions$/, () => getSuggestions()],
  ["GET", /^\/questions\/backlog$/, ({ params }) => listBacklog(params)],
  ["POST", /^\/questions\/backlog$/, ({ body }) => createQuestion(body, true), true],
  [
    "POST",
    /^\/questions\/bulk-delete$/,
    ({ body }) => {
      if (!Array.isArray(body.ids) || !body.ids.length) fail("ids must be a non-empty array");
      const deletedCount = deleteQuestions(body.ids);
      return { message: `Deleted ${deletedCount} questions`, deletedCount };
    },
    true,
  ],
  ["PATCH", /^\/questions\/([^/]+)\/solve$/, ({ id, body }) => solveQuestion(id, body), true],
  ["PATCH", /^\/questions\/([^/]+)\/reset$/, ({ id }) => resetQuestion(id), true],
  ["PATCH", /^\/questions\/([^/]+)\/star$/, ({ id }) => toggleStar(id), true],
  ["GET", /^\/questions\/([^/]+)$/, ({ id }) => findQuestion(id)],
  ["PUT", /^\/questions\/([^/]+)$/, ({ id, body }) => updateQuestion(id, body), true],
  [
    "DELETE",
    /^\/questions\/([^/]+)$/,
    ({ id }) => {
      if (!deleteQuestions([id])) fail("Question not found");
      return { message: "Question deleted" };
    },
    true,
  ],

  ["GET", /^\/stats\/batch$/, ({ params }) =>
    getBatch(getDb().questions, params.get("keys")?.split(",").map((k) => k.trim()) ?? null, params.get("category") ?? undefined)],
  ["GET", /^\/stats\/streaks$/, () => getStreaks(getDb().questions)],
  ["GET", /^\/stats\/interviews$/, () => getInterviewStats(getDb().interviews)],

  ["GET", /^\/interviews$/, ({ params }) => listInterviews(params)],
  ["POST", /^\/interviews$/, ({ body }) => createInterview(body), true],
  ["PATCH", /^\/interviews\/([^/]+)\/complete$/, ({ id, body }) => completeInterview(id, body), true],
  ["PATCH", /^\/interviews\/([^/]+)\/outcome$/, ({ id, body }) => setOutcome(id, body), true],
  ["PATCH", /^\/interviews\/([^/]+)\/reschedule$/, ({ id, body }) => rescheduleInterview(id, body), true],
  ["DELETE", /^\/interviews\/([^/]+)$/, ({ id }) => deleteInterview(id), true],

  ["GET", /^\/applications$/, ({ params }) => listApplications(params)],
  ["POST", /^\/applications$/, ({ body }) => createApplication(body), true],
];

/** A short pause so loading states look the same as against the real API. */
const latency = () => new Promise((r) => setTimeout(r, 120 + Math.random() * 180));

export const demoFetch = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const relative = url.startsWith(API_BASE_URL) ? url.slice(API_BASE_URL.length) : url;
  const { pathname, searchParams } = new URL(relative, "http://demo.local");
  const method = (init?.method ?? "GET").toUpperCase();
  const body: Body = typeof init?.body === "string" ? JSON.parse(init.body) : {};

  await latency();

  for (const [routeMethod, pattern, handler, writes] of routes) {
    const match = method === routeMethod ? pattern.exec(pathname) : null;
    if (!match) continue;
    const result = handler({ params: searchParams, body, id: match[1] ?? "" });
    if (writes) saveDb();
    // Copy so cached query data can never mutate the demo database.
    return structuredClone(result) as T;
  }
  throw new Error(`Not available in demo mode: ${method} ${pathname}`);
};
