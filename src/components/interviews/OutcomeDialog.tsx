import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@components/ui/dialog";
import { Button } from "@components/ui/button";
import { Label } from "@components/ui/label";
import { toast } from "@components/ui/sonner";
import { CHIP_ACTIVE, CHIP_BASE, CHIP_INACTIVE, FORM_TEXTAREA } from "@lib/styles";
import {
  INTERVIEW_OUTCOMES,
  INTERVIEW_OUTCOME_LABEL,
  type Interview,
  type InterviewOutcome,
} from "@api/interviews";
import { useCompleteInterview, useSetInterviewOutcome } from "@queries/useInterviews";

interface OutcomeDialogProps {
  /** The interview being completed (status scheduled) or re-graded (status completed). */
  interview: Interview | null;
  onClose: () => void;
}

const OutcomeDialog = ({ interview, onClose }: OutcomeDialogProps) => {
  const completeMutation = useCompleteInterview();
  const outcomeMutation = useSetInterviewOutcome();
  const [outcome, setOutcome] = useState<InterviewOutcome>("awaiting");
  const [outcomeNotes, setOutcomeNotes] = useState("");
  const [createNextRound, setCreateNextRound] = useState(true);

  const isCompleting = interview?.status !== "completed";
  const mutation = isCompleting ? completeMutation : outcomeMutation;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interview) return;
    const body = {
      id: interview.id,
      outcome,
      outcomeNotes: outcomeNotes.trim() || undefined,
      createNextRound: outcome === "advanced" ? createNextRound : undefined,
    };
    try {
      await mutation.mutateAsync(body);
      toast.success(isCompleting ? "Interview completed" : "Outcome updated");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save outcome");
    }
  };

  return (
    <Dialog open={!!interview} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <div className="mb-4">
          <DialogTitle>{isCompleting ? "Complete Interview" : "Update Outcome"}</DialogTitle>
          <DialogDescription className="mt-0.5 line-clamp-1">
            {interview ? `${interview.company} — round ${interview.round}` : ""}
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Outcome</Label>
            <div className="flex flex-wrap gap-1.5">
              {INTERVIEW_OUTCOMES.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOutcome(o)}
                  className={`${CHIP_BASE} ${o === outcome ? CHIP_ACTIVE : CHIP_INACTIVE}`}
                >
                  {INTERVIEW_OUTCOME_LABEL[o]}
                </button>
              ))}
            </div>
            <p className="text-[0.6875rem] text-muted-foreground/70">
              Offer, rejected, ghosted and withdrawn also close the application.
            </p>
          </div>

          {outcome === "advanced" && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={createNextRound}
                onChange={(e) => setCreateNextRound(e.target.checked)}
              />
              Create the next round
            </label>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="oc-notes">Notes</Label>
            <textarea
              id="oc-notes"
              rows={3}
              className={FORM_TEXTAREA}
              value={outcomeNotes}
              placeholder="How did it go? Feedback, follow-ups…"
              onChange={(e) => setOutcomeNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default OutcomeDialog;
