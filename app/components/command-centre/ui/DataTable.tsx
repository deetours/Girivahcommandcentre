import React from "react";
import { CcIcon } from "./CommandIcons";

export function EmptyBox({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-line bg-surface px-6 py-10 text-center">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-muted">
        <CcIcon name="search" className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-basalt">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export interface ColumnDef<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  render: (row: T) => React.ReactNode;
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  onRowClick,
  selectedId,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your filters or create a new demo record.",
}: {
  rows: T[];
  columns: ColumnDef<T>[];
  onRowClick?: (row: T) => void;
  selectedId?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (rows.length === 0) {
    return <EmptyBox title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-x-auto rounded-[10px] border border-line bg-surface shadow-sm">
      <table className="w-full min-w-[640px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-line bg-canvas/70 text-[11px] font-semibold uppercase tracking-wider text-muted">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 ${
                  col.align === "right" ? "text-right" : "text-left"
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => {
            const isSelected = selectedId === row.id;
            return (
              <tr
                key={row.id}
                className={`transition-colors duration-150 ${
                  isSelected
                    ? "bg-mineral-soft/60"
                    : onRowClick
                    ? "hover:bg-canvas/60"
                    : ""
                }`}
              >
                {columns.map((col, idx) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-middle ${
                      col.align === "right" ? "text-right" : "text-left"
                    }`}
                  >
                    {idx === 0 && onRowClick ? (
                      <button
                        type="button"
                        onClick={() => onRowClick(row)}
                        className="text-left font-medium text-basalt hover:text-mineral-dark underline-offset-2 hover:underline cursor-pointer"
                      >
                        {col.render(row)}
                      </button>
                    ) : (
                      col.render(row)
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
