import { API_BASE_URL, apiFetch } from "./client";

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ---- Enums ----

export type InterviewType =
  | "recruiter_screen"
  | "phone"
  | "technical"
  | "system_design"
  | "behavioral"
  | "hiring_manager"
  | "onsite"
  | "final"
  | "other";

export type InterviewStatus = "scheduled" | "completed" | "cancelled" | "no_show" | "rescheduled";

export type InterviewOutcome = "awaiting" | "advanced" | "offer" | "rejected" | "ghosted" | "withdrawn";

export const INTERVIEW_TYPES: InterviewType[] = [
  "recruiter_screen",
  "phone",
  "technical",
  "system_design",
  "behavioral",
  "hiring_manager",
  "onsite",
  "final",
  "other",
];

export const INTERVIEW_OUTCOMES: InterviewOutcome[] = [
  "awaiting",
  "advanced",
  "offer",
  "rejected",
  "ghosted",
  "withdrawn",
];

export const INTERVIEW_TYPE_LABEL: Record<InterviewType, string> = {
  recruiter_screen: "Recruiter screen",
  phone: "Phone",
  technical: "Technical",
  system_design: "System design",
  behavioral: "Behavioral",
  hiring_manager: "Hiring manager",
  onsite: "Onsite",
  final: "Final",
  other: "Other",
};

export const INTERVIEW_OUTCOME_LABEL: Record<InterviewOutcome, string> = {
  awaiting: "Awaiting",
  advanced: "Advanced",
  offer: "Offer",
  rejected: "Rejected",
  ghosted: "Ghosted",
  withdrawn: "Withdrawn",
};

// ---- Models ----

export interface Interview {
  id: string;
  userId: string;
  applicationId: string;
  company: string;
  role: string;
  round: number;
  type: InterviewType;
  status: InterviewStatus;
  outcome?: InterviewOutcome | null;
  scheduledAt?: string | null;
  durationMins?: number | null;
  timezone?: string | null;
  interviewers?: string[];
  location?: string | null;
  notes?: string | null;
  outcomeNotes?: string | null;
  questionIds?: string[];
  loopId?: string | null;
  completedAt?: string | null;
  rescheduledToId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InterviewsPage {
  data: Interview[];
  pagination: Pagination;
}

export interface InterviewsFilter {
  status?: InterviewStatus;
  outcome?: InterviewOutcome;
  upcoming?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface CreateInterviewBody {
  applicationId: string;
  type: InterviewType;
  scheduledAt?: string;
  durationMins?: number;
  timezone?: string;
  interviewers?: string[];
  location?: string;
  notes?: string;
}

export interface CompleteInterviewBody {
  outcome: InterviewOutcome;
  outcomeNotes?: string;
  createNextRound?: boolean;
}

export interface RescheduleInterviewBody {
  scheduledAt: string;
  durationMins?: number;
  location?: string;
  notes?: string;
}

export interface InterviewStats {
  total: number;
  awaitingFeedback: number;
  byStatus: Record<string, number>;
  byOutcome: Record<string, number>;
  byType: Record<string, number>;
  upcoming: Pick<
    Interview,
    "id" | "applicationId" | "company" | "role" | "round" | "type" | "scheduledAt" | "loopId"
  >[];
}

// ---- Applications (minimal — enough to attach interviews) ----

export interface ApplicationListItem {
  id: string;
  company: string;
  role: string;
  status: string;
}

export interface CreateApplicationBody {
  company: string;
  role: string;
  status?: string;
}

// ---- API ----

const base = `${API_BASE_URL}/interviews`;
const json = (body: unknown) => ({ body: JSON.stringify(body) });

export const interviewsApi = {
  list: (filter: InterviewsFilter = {}) => {
    const params = new URLSearchParams();
    if (filter.status) params.set("status", filter.status);
    if (filter.outcome) params.set("outcome", filter.outcome);
    if (filter.upcoming) params.set("upcoming", "true");
    if (filter.sort) params.set("sort", filter.sort);
    params.set("page", String(filter.page ?? 1));
    params.set("limit", String(filter.limit ?? 50));
    return apiFetch<InterviewsPage>(`${base}?${params}`);
  },

  stats: () => apiFetch<InterviewStats>(`${API_BASE_URL}/stats/interviews`),

  create: (body: CreateInterviewBody) => apiFetch<Interview>(base, { method: "POST", ...json(body) }),

  complete: (id: string, body: CompleteInterviewBody) =>
    apiFetch<{ interview: Interview; nextRound: Interview | null }>(`${base}/${id}/complete`, {
      method: "PATCH",
      ...json(body),
    }),

  setOutcome: (id: string, body: CompleteInterviewBody) =>
    apiFetch<{ interview: Interview; nextRound: Interview | null }>(`${base}/${id}/outcome`, {
      method: "PATCH",
      ...json(body),
    }),

  reschedule: (id: string, body: RescheduleInterviewBody) =>
    apiFetch<{ previous: Interview; interview: Interview }>(`${base}/${id}/reschedule`, {
      method: "PATCH",
      ...json(body),
    }),

  delete: (id: string) => apiFetch<{ id: string; deleted: true }>(`${base}/${id}`, { method: "DELETE" }),
};

export const applicationsApi = {
  list: () =>
    apiFetch<{ data: ApplicationListItem[]; pagination: Pagination }>(
      `${API_BASE_URL}/applications?limit=100&sort=company`
    ),

  create: (body: CreateApplicationBody) =>
    apiFetch<ApplicationListItem>(`${API_BASE_URL}/applications`, { method: "POST", ...json(body) }),
};
