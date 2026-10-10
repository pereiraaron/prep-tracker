import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  interviewsApi,
  applicationsApi,
  type InterviewsFilter,
  type CreateInterviewBody,
  type CompleteInterviewBody,
  type RescheduleInterviewBody,
} from "@api/interviews";
import { queryKeys } from "@lib/queryKeys";

// ---- Queries ----

export const useInterviewsList = (filter: InterviewsFilter) =>
  useQuery({
    queryKey: queryKeys.interviews.list(filter),
    queryFn: () => interviewsApi.list(filter),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const useInterviewStats = () =>
  useQuery({
    queryKey: queryKeys.interviews.stats(),
    queryFn: interviewsApi.stats,
    staleTime: 30_000,
  });

export const useApplications = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.applications.list(),
    queryFn: applicationsApi.list,
    enabled,
  });

// ---- Mutations ----

/** Every interview write can change lists, stats, and the parent application's status. */
const useInvalidateInterviews = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.interviews.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.applications.all });
  };
};

export const useCreateInterview = () => {
  const invalidate = useInvalidateInterviews();
  return useMutation({
    // Creates the application first when the user typed a new company/role.
    mutationFn: async ({
      application,
      ...body
    }: Omit<CreateInterviewBody, "applicationId"> & {
      applicationId?: string;
      application?: { company: string; role: string };
    }) => {
      let applicationId = body.applicationId;
      if (!applicationId) {
        if (!application) throw new Error("Choose or create an application");
        const created = await applicationsApi.create({ ...application, status: "applied" });
        applicationId = created.id;
      }
      return interviewsApi.create({ ...body, applicationId });
    },
    onSuccess: invalidate,
  });
};

export const useCompleteInterview = () => {
  const invalidate = useInvalidateInterviews();
  return useMutation({
    mutationFn: ({ id, ...body }: CompleteInterviewBody & { id: string }) => interviewsApi.complete(id, body),
    onSuccess: invalidate,
  });
};

export const useSetInterviewOutcome = () => {
  const invalidate = useInvalidateInterviews();
  return useMutation({
    mutationFn: ({ id, ...body }: CompleteInterviewBody & { id: string }) => interviewsApi.setOutcome(id, body),
    onSuccess: invalidate,
  });
};

export const useRescheduleInterview = () => {
  const invalidate = useInvalidateInterviews();
  return useMutation({
    mutationFn: ({ id, ...body }: RescheduleInterviewBody & { id: string }) => interviewsApi.reschedule(id, body),
    onSuccess: invalidate,
  });
};

export const useDeleteInterview = () => {
  const invalidate = useInvalidateInterviews();
  return useMutation({
    mutationFn: (id: string) => interviewsApi.delete(id),
    onSuccess: invalidate,
  });
};
