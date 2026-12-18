import type { QuestionListItem } from "@api/questions";
import { questionsApi } from "@api/questions";
import { DifficultyBadge } from "@components/Badge";
import RowTitle from "@components/questions/RowTitle";
import { formatRowDate } from "@lib/formatRowDate";
import IconButton from "@components/IconButton";
import { queryKeys } from "@lib/queryKeys";
import { prefetchDetailChunks } from "@lib/prefetchDetailChunks";
import { useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { Star, Trash2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

interface QuestionRowProps {
  question: QuestionListItem;
  index: number;
  onStar: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

const QuestionRow = ({ question: q, index, onStar, onDelete }: QuestionRowProps) => {
  const queryClient = useQueryClient();

  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startPrefetch = () => {
    hoverTimer.current = setTimeout(() => {
      queryClient.prefetchQuery({
        queryKey: queryKeys.questions.detail(q.id),
        queryFn: () => questionsApi.getById(q.id),
        staleTime: 30_000,
      });
      prefetchDetailChunks(q.category);
    }, 500);
  };

  const cancelPrefetch = () => {
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  return (
    <Link
      to={`/questions/${q.id}`}
      onMouseEnter={startPrefetch}
      onMouseLeave={cancelPrefetch}
      onFocus={startPrefetch}
      onBlur={cancelPrefetch}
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

      <RowTitle question={q} date={q.solvedAt} />

      <div className="flex lg:hidden shrink-0 items-center">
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
          {q.solvedAt ? formatRowDate(q.solvedAt) : "—"}
        </span>
        <div className="flex items-center w-16 justify-end gap-0.5 opacity-60 transition-opacity group-hover:opacity-100">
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
            label="Delete question"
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

export default QuestionRow;
