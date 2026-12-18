import { DIFFICULTY_COLORS, CATEGORY_COLORS, SOURCE_COLORS, SOURCE_DOT_COLORS, capitalize } from "@lib/styles";
import { CATEGORY_LABEL, SOURCE_LABEL } from "@api/types";

export const DifficultyBadge = ({ value }: { value: string }) => (
  <span className={`inline-flex items-center rounded-md border px-2 py-1 text-[0.6875rem] font-semibold capitalize leading-none ${DIFFICULTY_COLORS[value] || ""}`}>
    {value}
  </span>
);

export const CategoryBadge = ({ value }: { value: string }) => (
  <span className={`inline-flex items-center rounded-md border px-2 py-1 text-[0.6875rem] font-semibold leading-none ${CATEGORY_COLORS[value] || ""}`}>
    {CATEGORY_LABEL[value as keyof typeof CATEGORY_LABEL] || value}
  </span>
);

export const SourceBadge = ({ value }: { value: string }) => (
  <span className={`inline-flex items-center rounded-md border px-2 py-1 text-[0.6875rem] font-semibold leading-none ${SOURCE_COLORS[value] || SOURCE_COLORS.other}`}>
    {SOURCE_LABEL[value as keyof typeof SOURCE_LABEL] || value}
  </span>
);

const PILL = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-[0.1875rem] text-[0.6875rem] font-medium leading-4";

/** Neutral pill with a brand-coloured dot for the platform a question came from. */
export const SourcePill = ({ value, className = "" }: { value: string; className?: string }) => (
  <span className={`${PILL} border-border bg-card text-foreground/80 ${className}`}>
    <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${SOURCE_DOT_COLORS[value] || SOURCE_DOT_COLORS.other}`} />
    <span className="truncate">{SOURCE_LABEL[value as keyof typeof SOURCE_LABEL] || value}</span>
  </span>
);

/** Soft grey pill for a topic. */
export const TopicPill = ({
  value,
  className = "",
  ...rest
}: { value: string; className?: string } & Omit<React.HTMLAttributes<HTMLSpanElement>, "className">) => (
  <span {...rest} className={`${PILL} border-transparent bg-secondary text-muted-foreground dark:bg-white/[0.06] ${className}`}>
    {capitalize(value)}
  </span>
);
