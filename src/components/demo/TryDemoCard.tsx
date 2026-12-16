import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@components/ui/button";
import { useAuthStore } from "@store/useAuthStore";

/** Auth-page prompt that opens the app on sample data, without an account. */
const TryDemoCard = () => {
  const navigate = useNavigate();
  const startDemo = useAuthStore((s) => s.startDemo);

  const handleClick = () => {
    startDemo();
    navigate("/", { replace: true });
  };

  return (
    <div className="glass-card flex flex-col items-center gap-3 rounded-2xl border border-dashed border-primary/30 p-4 text-center sm:flex-row sm:text-left">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-semibold tracking-tight">Just looking around?</p>
        <p className="text-xs text-muted-foreground">Try every feature with sample data. No account needed.</p>
      </div>
      <Button variant="outline" size="sm" className="shrink-0 gap-1.5 rounded-xl" onClick={handleClick}>
        Try the demo
        <ArrowRight className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
};

export default TryDemoCard;
