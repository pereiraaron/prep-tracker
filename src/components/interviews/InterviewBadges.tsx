import {
  INTERVIEW_OUTCOME_LABEL,
  INTERVIEW_TYPE_LABEL,
  type InterviewOutcome,
  type InterviewStatus,
  type InterviewType,
} from "@api/interviews";

const BASE = "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[0.6875rem] font-semibold leading-none";

const OUTCOME_COLORS: Record<InterviewOutcome, string> = {
  awaiting: "bg-stat-yellow/10 text-stat-yellow border-stat-yellow/20",
  advanced: "bg-stat-blue/10 text-stat-blue border-stat-blue/20",
  offer: "bg-stat-green/10 text-stat-green border-stat-green/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
  ghosted: "bg-muted text-muted-foreground border-border",
  withdrawn: "bg-muted text-muted-foreground border-border",
};

const STATUS_COLORS: Record<Exclude<InterviewStatus, "completed">, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/20",
  cancelled: "bg-muted text-muted-foreground border-border",
  no_show: "bg-destructive/10 text-destructive border-destructive/20",
  rescheduled: "bg-muted text-muted-foreground border-border",
};

export const InterviewTypeBadge = ({ value }: { value: InterviewType }) => (
  <span className={`${BASE} bg-stat-purple/10 text-stat-purple border-stat-purple/20`}>
    {INTERVIEW_TYPE_LABEL[value] ?? value}
  </span>
);

/** Shows the outcome for completed rounds, otherwise the lifecycle status. */
export const InterviewStateBadge = ({
  status,
  outcome,
}: {
  status: InterviewStatus;
  outcome?: InterviewOutcome | null;
}) => {
  if (status === "completed") {
    const key = outcome ?? "awaiting";
    return <span className={`${BASE} ${OUTCOME_COLORS[key]}`}>{INTERVIEW_OUTCOME_LABEL[key]}</span>;
  }
  return (
    <span className={`${BASE} capitalize ${STATUS_COLORS[status]}`}>{status.replace("_", " ")}</span>
  );
};
