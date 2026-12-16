import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@lib/queryKeys";

const CODING_CATEGORIES = new Set(["dsa", "machine_coding", "language_framework"]);

/**
 * Warm the chunk a question's detail page renders its solution with: the code
 * editor for coding categories, the Markdown renderer for the rest.
 */
export const prefetchDetailChunks = (category?: string | null) => {
  if (category && CODING_CATEGORIES.has(category)) void import("@components/CodeEditor");
  else void import("@components/MarkdownContent");
};

type Listed = { id: string; category?: string | null };

/** The questions held by one cached query: a page, an infinite list, or a single question. */
const questionsIn = (data: unknown): Listed[] => {
  if (!data || typeof data !== "object") return [];
  if ("pages" in data && Array.isArray(data.pages)) return data.pages.flatMap(questionsIn);
  if ("data" in data && Array.isArray(data.data)) return data.data as Listed[];
  if ("id" in data) return [data as Listed];
  return [];
};

/**
 * Look up a question's category in already-cached lists (questions, backlog,
 * recent activity). Returns undefined when it isn't cached, e.g. on a direct load.
 */
export const cachedCategory = (queryClient: QueryClient, id: string) => {
  for (const queryKey of [queryKeys.questions.all, queryKeys.backlog.all]) {
    for (const [, data] of queryClient.getQueriesData({ queryKey })) {
      const match = questionsIn(data).find((q) => q.id === id);
      if (match) return match.category;
    }
  }
  return undefined;
};
