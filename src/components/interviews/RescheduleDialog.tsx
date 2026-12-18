import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@components/ui/dialog";
import { Button } from "@components/ui/button";
import { Label } from "@components/ui/label";
import { toast } from "@components/ui/sonner";
import { FORM_INPUT } from "@lib/styles";
import type { Interview } from "@api/interviews";
import { useRescheduleInterview } from "@queries/useInterviews";

interface RescheduleDialogProps {
  interview: Interview | null;
  onClose: () => void;
}

const RescheduleDialog = ({ interview, onClose }: RescheduleDialogProps) => {
  const mutation = useRescheduleInterview();
  const [scheduledAt, setScheduledAt] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interview || !scheduledAt) {
      toast.error("Pick a new date and time");
      return;
    }
    try {
      await mutation.mutateAsync({
        id: interview.id,
        scheduledAt: new Date(scheduledAt).toISOString(),
        location: location.trim() || undefined,
      });
      toast.success("Interview rescheduled");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reschedule");
    }
  };

  return (
    <Dialog open={!!interview} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <div className="mb-4">
          <DialogTitle>Reschedule Interview</DialogTitle>
          <DialogDescription className="mt-0.5 line-clamp-1">
            {interview ? `${interview.company} — round ${interview.round}` : ""}
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="rs-when">New date & time</Label>
            <input
              id="rs-when"
              type="datetime-local"
              className={FORM_INPUT}
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rs-location">Location / link (optional)</Label>
            <input
              id="rs-location"
              className={FORM_INPUT}
              value={location}
              maxLength={2000}
              placeholder={interview?.location ?? ""}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <p className="text-[0.6875rem] text-muted-foreground/70">
            The current slot is marked rescheduled and a new one is created with the same round and notes.
          </p>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Reschedule
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RescheduleDialog;
