import { Sparkles, X } from "lucide-react";
import { Button } from "@components/ui/button";
import { exitDemo } from "@lib/demo";

/** Shown at the top of every page while exploring on sample data. */
const DemoBanner = () => (
  <div className="glass-panel mb-6 flex flex-col gap-3 rounded-2xl border border-primary/25 px-4 py-3 sm:flex-row sm:items-center">
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">You're exploring a demo.</span> Everything here is sample
        data, and your changes are saved only in this browser.
      </p>
    </div>
    <div className="flex shrink-0 gap-2">
      <Button variant="brand" size="sm" onClick={() => exitDemo("/auth/register")}>
        Create an account
      </Button>
      <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => exitDemo()}>
        <X className="h-3.5 w-3.5" />
        Exit demo
      </Button>
    </div>
  </div>
);

export default DemoBanner;
