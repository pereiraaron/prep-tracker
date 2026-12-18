import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";

interface ColumnHeaderProps {
  currentPage: number;
  itemsPerPage: number;
  total: number;
  sort?: string;
  onSort?: (field: string) => void;
  dateField?: string;
  sticky?: boolean;
  /** Width class of the row actions column, to line the header up with the rows. */
  actionsClassName?: string;
}

const SortableColumn = ({
  label,
  field,
  sort,
  onSort,
  className = "",
}: {
  label: string;
  field: string;
  sort?: string;
  onSort?: (field: string) => void;
  className?: string;
}) => {
  const isActive = sort === field || sort === `-${field}`;
  const isAsc = sort === field;

  return (
    <button
      onClick={() => onSort?.(field)}
      className={`flex items-center justify-center gap-1 hover:text-foreground transition-colors ${
        isActive ? "text-foreground" : ""
      } ${className}`}
    >
      {label}
      {isActive ? (
        isAsc ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
      ) : (
        <ArrowUpDown className="h-3 w-3 opacity-50" />
      )}
    </button>
  );
};

const ColumnHeader = ({ currentPage, itemsPerPage, total, sort, onSort, dateField = "solvedAt", sticky, actionsClassName = "w-16" }: ColumnHeaderProps) => (
  <div
    className={`flex items-center justify-between px-4 py-2.5 text-xs font-medium text-muted-foreground ${
      sticky ? "glass-shell sticky top-0 z-10 border-b border-border/50" : "mb-1"
    }`}
  >
    <span>
      Showing {(currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, total)} of {total}
    </span>
    <div className="hidden lg:flex items-center gap-4">
      <SortableColumn label="Difficulty" field="difficulty" sort={sort} onSort={onSort} className="w-20" />
      <SortableColumn label="Date" field={dateField} sort={sort} onSort={onSort} className="w-20" />
      <span className={actionsClassName} />
    </div>
  </div>
);

export default ColumnHeader;
