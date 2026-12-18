import { CalendarClock, CheckCircle2, Trash2, MapPin, Flag } from "lucide-react";
import type { Interview } from "@api/interviews";
import IconButton from "@components/IconButton";
import { formatWhen } from "@lib/interviews";
import { InterviewStateBadge, InterviewTypeBadge } from "./InterviewBadges";

interface InterviewRowProps {
  interview: Interview;
  onComplete: (i: Interview) => void;
  onSetOutcome: (i: Interview) => void;
  onReschedule: (i: Interview) => void;
  onDelete: (i: Interview) => void;
}

const ACTION_CLS =
  "flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

const InterviewRow = ({ interview: i, onComplete, onSetOutcome, onReschedule, onDelete }: InterviewRowProps) => {
  const canComplete = i.status === "scheduled" || i.status === "no_show";
  const canReschedule = i.status === "scheduled";
  const canSetOutcome = i.status === "completed";

  return (
    <div className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/30">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold">{i.company}</span>
          <span className="truncate text-xs text-muted-foreground">{i.role}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[0.6875rem] font-medium tabular-nums text-muted-foreground">Round {i.round}</span>
          <InterviewTypeBadge value={i.type} />
          <InterviewStateBadge status={i.status} outcome={i.outcome} />
          <span className="text-[0.6875rem] text-muted-foreground/80">{formatWhen(i.scheduledAt)}</span>
          {i.durationMins ? (
            <span className="text-[0.6875rem] text-muted-foreground">{i.durationMins} min</span>
          ) : null}
          {i.location ? (
            <span className="inline-flex items-center gap-1 truncate text-[0.6875rem] text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {i.location}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {canComplete && (
          <IconButton label="Mark completed" className={ACTION_CLS} onClick={() => onComplete(i)}>
            <CheckCircle2 className="h-4 w-4" />
          </IconButton>
        )}
        {canSetOutcome && (
          <IconButton label="Update outcome" className={ACTION_CLS} onClick={() => onSetOutcome(i)}>
            <Flag className="h-4 w-4" />
          </IconButton>
        )}
        {canReschedule && (
          <IconButton label="Reschedule" className={ACTION_CLS} onClick={() => onReschedule(i)}>
            <CalendarClock className="h-4 w-4" />
          </IconButton>
        )}
        <IconButton label="Delete" className={`${ACTION_CLS} hover:text-destructive`} onClick={() => onDelete(i)}>
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );
};

export default InterviewRow;
