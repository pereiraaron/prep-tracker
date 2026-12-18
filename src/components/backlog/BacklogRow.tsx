import type { QuestionListItem } from "@api/questions";
import { DifficultyBadge } from "@components/Badge";
import RowTitle from "@components/questions/RowTitle";
import { formatRowDate } from "@lib/formatRowDate";
import IconButton from "@components/IconButton";
import { Star, Trash2, ExternalLink, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

interface BacklogRowProps {
  item: QuestionListItem;
  index: number;
  onStar: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onSolve: (id: string) => void;
}

const BacklogRow = ({ item: q, index, onStar, onDelete, onSolve }: BacklogRowProps) => {
  return (
    <Link
      to={`/questions/${q.id}`}
      className="list-row group flex items-center gap-3 px-3 sm:px-4 py-3 animate-list-in"
      style={{ animationDelay: `${Math.min(index, 12) * 22}ms` }}
    >
      <IconButton
        label={q.starred ? "Remove from favorites" : "Add to favorites"}
        onClick={(e) => {
          e.preventDefault();
          onStar(q.id);
        }}
        className={`shrink-0 rounded p-0.5 transition-colors ${
          q.starred ? "text-stat-orange" : "text-muted-foreground/40 hover:text-stat-orange"
        }`}
      >
        <Star className={`h-4 w-4 ${q.starred ? "fill-stat-orange" : ""}`} />
      </IconButton>

      <RowTitle question={q} date={q.createdAt} />

      <div className="flex lg:hidden shrink-0 items-center gap-0.5">
        <IconButton
          label="Solve this question"
          onClick={(e) => {
            e.preventDefault();
            onSolve(q.id);
          }}
          className="rounded-md p-2 text-muted-foreground hover:text-stat-green"
        >
          <CheckCircle className="h-4 w-4" />
        </IconButton>
        {q.url && (
          <IconButton
            label="Open problem"
            onClick={(e) => {
              e.preventDefault();
              window.open(q.url, "_blank");
            }}
            className="rounded-md p-2 text-muted-foreground"
          >
            <ExternalLink className="h-4 w-4" />
          </IconButton>
        )}
      </div>

      <div className="hidden lg:flex items-center gap-4 shrink-0">
        <span className="w-20 flex justify-center">
          {q.difficulty ? <DifficultyBadge value={q.difficulty} /> : <span className="text-xs text-muted-foreground">—</span>}
        </span>
        <span className="w-20 text-center text-xs text-muted-foreground tabular-nums">
          {formatRowDate(q.createdAt)}
        </span>
        <div className="flex items-center w-24 justify-end gap-0.5 opacity-60 transition-opacity group-hover:opacity-100">
          <IconButton
            label="Solve this question"
            onClick={(e) => {
              e.preventDefault();
              onSolve(q.id);
            }}
            className="rounded-md p-1.5 text-muted-foreground hover:text-stat-green hover:bg-stat-green/10 transition-colors"
          >
            <CheckCircle className="h-4 w-4" />
          </IconButton>
          {q.url && (
            <IconButton
              label="Open problem"
              onClick={(e) => {
                e.preventDefault();
                window.open(q.url, "_blank");
              }}
              className="rounded-md p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
            </IconButton>
          )}
          <IconButton
            label="Remove from backlog"
            onClick={(e) => onDelete(q.id, e)}
            className="rounded-md p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
    </Link>
  );
};

export default BacklogRow;
