import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@components/ui/dialog";
import { Button } from "@components/ui/button";
import { Label } from "@components/ui/label";
import { toast } from "@components/ui/sonner";
import { FORM_INPUT, FORM_TEXTAREA } from "@lib/styles";
import { INTERVIEW_TYPES, INTERVIEW_TYPE_LABEL, type InterviewType } from "@api/interviews";
import { useApplications, useCreateInterview } from "@queries/useInterviews";

const NEW_APPLICATION = "__new__";

interface NewInterviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NewInterviewDialog = ({ open, onOpenChange }: NewInterviewDialogProps) => {
  const { data: apps, isLoading } = useApplications(open);
  const createMutation = useCreateInterview();

  const [applicationId, setApplicationId] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [type, setType] = useState<InterviewType>("recruiter_screen");
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMins, setDurationMins] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  const applications = apps?.data ?? [];
  // With no applications yet, creating a new one is the only option.
  const creatingNew = applicationId === NEW_APPLICATION || (!isLoading && applications.length === 0);

  const reset = () => {
    setApplicationId("");
    setCompany("");
    setRole("");
    setType("recruiter_screen");
    setScheduledAt("");
    setDurationMins("");
    setLocation("");
    setNotes("");
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingNew ? !company.trim() || !role.trim() : !applicationId) {
      toast.error(creatingNew ? "Company and role are required" : "Choose an application");
      return;
    }
    try {
      await createMutation.mutateAsync({
        applicationId: creatingNew ? undefined : applicationId,
        application: creatingNew ? { company: company.trim(), role: role.trim() } : undefined,
        type,
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        durationMins: durationMins ? Number(durationMins) : undefined,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        location: location.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      toast.success("Interview added");
      handleOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add interview");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <div className="mb-4">
          <DialogTitle>Add Interview</DialogTitle>
          <DialogDescription className="mt-0.5">Track a round for an application</DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="iv-app">Application</Label>
            {applications.length > 0 && (
              <select
                id="iv-app"
                className={FORM_INPUT}
                value={creatingNew ? NEW_APPLICATION : applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
              >
                <option value="">Select an application…</option>
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.company} — {a.role}
                  </option>
                ))}
                <option value={NEW_APPLICATION}>+ New application</option>
              </select>
            )}
          </div>

          {creatingNew && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="iv-company">Company</Label>
                <input
                  id="iv-company"
                  className={FORM_INPUT}
                  value={company}
                  maxLength={200}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="iv-role">Role</Label>
                <input
                  id="iv-role"
                  className={FORM_INPUT}
                  value={role}
                  maxLength={200}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="iv-type">Type</Label>
              <select
                id="iv-type"
                className={FORM_INPUT}
                value={type}
                onChange={(e) => setType(e.target.value as InterviewType)}
              >
                {INTERVIEW_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {INTERVIEW_TYPE_LABEL[t]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="iv-duration">Duration (mins)</Label>
              <input
                id="iv-duration"
                type="number"
                min={1}
                max={1440}
                className={FORM_INPUT}
                value={durationMins}
                onChange={(e) => setDurationMins(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="iv-when">When</Label>
            <input
              id="iv-when"
              type="datetime-local"
              className={FORM_INPUT}
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="iv-location">Location / link</Label>
            <input
              id="iv-location"
              className={FORM_INPUT}
              value={location}
              maxLength={2000}
              placeholder="Zoom link, office address…"
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="iv-notes">Notes</Label>
            <textarea
              id="iv-notes"
              rows={3}
              className={FORM_TEXTAREA}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" size="sm" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm" disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Add interview
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NewInterviewDialog;
