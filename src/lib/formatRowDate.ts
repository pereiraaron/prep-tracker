const THIS_YEAR = new Date().getFullYear();
const SHORT_DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const LONG_DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

/** "Dec 18" for this year, "Dec 18, 2025" otherwise. */
export const formatRowDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return (d.getFullYear() === THIS_YEAR ? SHORT_DATE : LONG_DATE).format(d);
};
