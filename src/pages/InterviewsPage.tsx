import { useMemo, useState } from "react";
import { CalendarCheck, CalendarClock, Hourglass, Plus, Users } from "lucide-react";
import usePageTitle from "@hooks/usePageTitle";
import Layout from "@components/Layout";
import PageHeader from "@components/PageHeader";
import EmptyState from "@components/EmptyState";
import PrimaryButton from "@components/PrimaryButton";
import StatCard from "@components/StatCard";
import { QuestionsListSkeleton } from "@components/Skeleton";
import { toast } from "@components/ui/sonner";
import InterviewRow from "@components/interviews/InterviewRow";
import { formatWhen } from "@lib/interviews";
import NewInterviewDialog from "@components/interviews/NewInterviewDialog";
import OutcomeDialog from "@components/interviews/OutcomeDialog";
import RescheduleDialog from "@components/interviews/RescheduleDialog";
import { CHIP_ACTIVE, CHIP_BASE, CHIP_INACTIVE } from "@lib/styles";
import type { Interview, InterviewsFilter } from "@api/interviews";
import { INTERVIEW_TYPE_LABEL } from "@api/interviews";
import { useDeleteInterview, useInterviewStats, useInterviewsList } from "@queries/useInterviews";

type Tab = "upcoming" | "awaiting" | "completed" | "all";

const TABS: { key: Tab; label: string; filter: InterviewsFilter }[] = [
  { key: "upcoming", label: "Upcoming", filter: { upcoming: true, sort: "scheduledAt" } },
  { key: "awaiting", label: "Awaiting feedback", filter: { status: "completed", outcome: "awaiting", sort: "-scheduledAt" } },
  { key: "completed", label: "Completed", filter: { status: "completed", sort: "-scheduledAt" } },
  { key: "all", label: "All", filter: { sort: "-scheduledAt" } },
];

const EMPTY_COPY: Record<Tab, { title: string; description: string }> = {
  upcoming: { title: "Nothing scheduled", description: "Add an interview to start tracking your rounds" },
  awaiting: { title: "No pending feedback", description: "Completed rounds waiting on a result show up here" },
  completed: { title: "No completed interviews yet", description: "Mark a scheduled round as completed once it's done" },
  all: { title: "No interviews yet", description: "Add your first interview to get started" },
};

const InterviewsPage = () => {
  usePageTitle("Interviews");
  const [tab, setTab] = useState<Tab>("upcoming");
  const [adding, setAdding] = useState(false);
  const [outcomeTarget, setOutcomeTarget] = useState<Interview | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<Interview | null>(null);

  const filter = TABS.find((t) => t.key === tab)!.filter;
  const { data, isLoading } = useInterviewsList(filter);
  const { data: stats } = useInterviewStats();
  const deleteMutation = useDeleteInterview();

  const interviews = useMemo(() => data?.data ?? [], [data]);
  const total = data?.pagination.total ?? 0;
  const next = stats?.upcoming[0];

  const handleDelete = async (i: Interview) => {
    if (!window.confirm(`Delete round ${i.round} at ${i.company}?`)) return;
    try {
      await deleteMutation.mutateAsync(i.id);
      toast.success("Interview deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const empty = EMPTY_COPY[tab];

  return (
    <Layout>
      <PageHeader
        icon={Users}
        iconColor="bg-stat-purple/15 text-stat-purple"
        title="Interviews"
        subtitle="Track every round, outcome and next step"
        count={stats?.total}
        countColor="bg-stat-purple/15 text-stat-purple"
        actions={
          <PrimaryButton onClick={() => setAdding(true)} size="sm" className="shrink-0">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Interview</span>
          </PrimaryButton>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatCard
          label="Upcoming"
          value={stats?.upcoming.length ?? 0}
          icon={CalendarClock}
          color="bg-stat-blue/15 text-stat-blue"
          sublabel={next ? `Next: ${next.company}, ${formatWhen(next.scheduledAt)}` : undefined}
        />
        <StatCard
          label="Awaiting feedback"
          value={stats?.awaitingFeedback ?? 0}
          icon={Hourglass}
          color="bg-stat-yellow/15 text-stat-yellow"
        />
        <StatCard
          label="Completed"
          value={stats?.byStatus.completed ?? 0}
          icon={CalendarCheck}
          color="bg-stat-green/15 text-stat-green"
          sublabel={
            stats && Object.keys(stats.byType).length
              ? Object.entries(stats.byType)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 1)
                  .map(([t, n]) => `Most: ${INTERVIEW_TYPE_LABEL[t as keyof typeof INTERVIEW_TYPE_LABEL] ?? t} (${n})`)[0]
              : undefined
          }
        />
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`${CHIP_BASE} ${t.key === tab ? CHIP_ACTIVE : CHIP_INACTIVE}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <QuestionsListSkeleton />
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={Users}
          iconBg="from-stat-purple/20 via-stat-purple/10 to-transparent"
          title={empty.title}
          description={empty.description}
          action={
            <PrimaryButton onClick={() => setAdding(true)}>
              <Plus className="h-4 w-4" />
              Add interview
            </PrimaryButton>
          }
        />
      ) : (
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="border-b border-border px-4 py-2 text-[0.6875rem] font-medium text-muted-foreground">
            {interviews.length < total ? `Showing ${interviews.length} of ${total}` : `${total} interview${total === 1 ? "" : "s"}`}
          </div>
          <div className="divide-y divide-border/50">
            {interviews.map((i) => (
              <InterviewRow
                key={i.id}
                interview={i}
                onComplete={setOutcomeTarget}
                onSetOutcome={setOutcomeTarget}
                onReschedule={setRescheduleTarget}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      )}

      <NewInterviewDialog open={adding} onOpenChange={setAdding} />
      <OutcomeDialog key={outcomeTarget?.id} interview={outcomeTarget} onClose={() => setOutcomeTarget(null)} />
      <RescheduleDialog
        key={rescheduleTarget?.id}
        interview={rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
      />
    </Layout>
  );
};

export default InterviewsPage;
