import type { ReactNode } from "react";

export function Table({ columns, children }: { columns: string[]; children: ReactNode }) {
  return (
    <div className="scroll-panel relative overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-y border-line text-muted">
            {columns.map((column, index) => (
              <th key={column || index} scope="col" className="px-4 py-2.5 font-normal whitespace-nowrap">
                {column || <span className="sr-only">Actions</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-0 [&_td]:px-4 [&_td]:py-2.5">{children}</tbody>
      </table>
    </div>
  );
}

export function Pager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages === 1) return null;
  const button = "cursor-pointer rounded-lg border border-line px-3 py-1.5 hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-muted">
      <span>Page {page} of {pages}</span>
      <span className="flex gap-2">
        <button type="button" className={button} disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        <button type="button" className={button} disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
      </span>
    </div>
  );
}
