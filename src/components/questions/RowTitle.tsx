import { useLayoutEffect, useRef, useState } from "react";
import type { QuestionListItem } from "@api/questions";
import { capitalize, sortAlpha } from "@lib/styles";
import { CategoryBadge, DifficultyBadge, SourcePill, TopicPill } from "@components/Badge";
import { formatRowDate } from "@lib/formatRowDate";

const MORE_PILL_REM = 2.125; // room kept for the "+N" pill

/**
 * One line of topic pills that never cuts a pill in half: it shows as many
 * whole pills as fit, then a "+N" pill for the rest. Pills that don't fit wrap
 * onto a second line that the fixed height hides, so even before measuring
 * nothing is shown half-clipped.
 */
const FittedTopics = ({ topics }: { topics: string[] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(topics.length);
  const [tooNarrow, setTooNarrow] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      if (el.getClientRects().length === 0) return; // display: none on small phones
      const available = el.clientWidth;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const morePill = MORE_PILL_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
      setTooNarrow(available < morePill);
      const widths = Array.from(el.querySelectorAll<HTMLElement>("[data-topic]"), (p) => p.offsetWidth);
      let used = 0;
      let count = 0;
      for (; count < widths.length; count++) {
        const next = used + (count ? gap : 0) + widths[count];
        const isLast = count === widths.length - 1;
        if (next + (isLast ? 0 : gap + morePill) > available) break;
        used = next;
      }
      setVisible(count);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hidden = topics.length - visible;
  const pill = (t: string) => <TopicPill key={t} value={t} data-topic="" className="shrink-0" />;

  return (
    <div className={`hidden min-w-0 flex-1 items-center gap-1.5 sm:flex ${tooNarrow ? "invisible" : ""}`}>
      <span aria-hidden className="mx-0.5 h-3.5 w-px shrink-0 bg-border" />
      <div ref={ref} className="flex h-6 min-w-0 flex-1 flex-wrap gap-1.5 overflow-hidden" title={topics.map(capitalize).join(", ")}>
        {topics.slice(0, visible).map(pill)}
        {hidden > 0 && (
          <>
            <TopicPill value={`+${hidden}`} className="shrink-0" />
            {/* Push the remaining (still measured) pills onto the hidden second line. */}
            <span aria-hidden className="basis-full" />
          </>
        )}
        {topics.slice(visible).map(pill)}
      </div>
    </div>
  );
};

/**
 * Title plus one meta line (category · platform · topics) shared by the
 * question and backlog lists. Difficulty and date get their own columns on
 * desktop and fold into this block on mobile.
 */
const RowTitle = ({ question: q, date }: { question: QuestionListItem; date?: string }) => {
  const topics = q.topics?.length ? sortAlpha(q.topics) : [];

  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
        <span className="truncate font-display text-sm font-semibold tracking-tight transition-colors group-hover:text-primary">
          {q.title}
        </span>
        {q.difficulty && (
          <span className="shrink-0 lg:hidden">
            <DifficultyBadge value={q.difficulty} />
          </span>
        )}
      </div>
      <div className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
        {q.category && (
          <span className="shrink-0">
            <CategoryBadge value={q.category} />
          </span>
        )}
        {q.source && <SourcePill value={q.source} className="min-w-0 lg:shrink-0" />}
        {topics.length > 0 && <FittedTopics key={topics.join("|")} topics={topics} />}
        {date && <span className="ml-auto shrink-0 pl-1 tabular-nums lg:hidden">{formatRowDate(date)}</span>}
      </div>
    </div>
  );
};

export default RowTitle;
