import type { QuestionsFilter } from "@api/questions";

interface QuestionListParams extends QuestionsFilter {
  search?: string;
}

// Stable key from params: strips undefined values, sorts keys for consistency.
// Cheaper than JSON.parse(JSON.stringify(params)).
const stableKey = (params: object): string => {
  const entries = Object.entries(params as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify(entries);
};

export const queryKeys = {
  stats: {
    all: ["stats"] as const,
    overview: () => [...queryKeys.stats.all, "overview"] as const,
    categories: () => [...queryKeys.stats.all, "categories"] as const,
    difficulties: () => [...queryKeys.stats.all, "difficulties"] as const,
    progress: () => [...queryKeys.stats.all, "progress"] as const,
    weekly: () => [...queryKeys.stats.all, "weekly"] as const,
    cumulative: () => [...queryKeys.stats.all, "cumulative"] as const,
    topics: () => [...queryKeys.stats.all, "topics"] as const,
    sources: () => [...queryKeys.stats.all, "sources"] as const,
    companyTags: () => [...queryKeys.stats.all, "companyTags"] as const,
    heatmap: () => [...queryKeys.stats.all, "heatmap"] as const,
    difficultyByCategory: () => [...queryKeys.stats.all, "difficultyByCategory"] as const,
    streaks: () => [...queryKeys.stats.all, "streaks"] as const,
    insights: () => [...queryKeys.stats.all, "insights"] as const,
  },
  questions: {
    all: ["questions"] as const,
    list: (params: QuestionListParams) =>
      [...queryKeys.questions.all, "list", stableKey(params)] as const,
    infinite: (params: QuestionListParams) =>
      [...queryKeys.questions.all, "infinite", stableKey(params)] as const,
    detail: (id: string) => [...queryKeys.questions.all, "detail", id] as const,
    recent: () => [...queryKeys.questions.all, "recent"] as const,
    suggestions: () => [...queryKeys.questions.all, "suggestions"] as const,
  },
  backlog: {
    all: ["backlog"] as const,
    list: (params: object) =>
      [...queryKeys.backlog.all, "list", stableKey(params)] as const,
    infinite: (params: object) =>
      [...queryKeys.backlog.all, "infinite", stableKey(params)] as const,
  },
  interviews: {
    all: ["interviews"] as const,
    list: (params: object) => [...queryKeys.interviews.all, "list", stableKey(params)] as const,
    stats: () => [...queryKeys.interviews.all, "stats"] as const,
  },
  applications: {
    all: ["applications"] as const,
    list: () => [...queryKeys.applications.all, "list"] as const,
  },
};
