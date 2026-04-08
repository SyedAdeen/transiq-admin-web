import { cn } from "@/lib/utils/cn";

export type Column<T> = {
  key: string;
  header: string;
  className?: string;
  render: (item: T) => React.ReactNode;
};

export function DataTable<T>({
  columns,
  data,
  rowKey,
  empty,
}: {
  columns: Column<T>[];
  data: T[];
  rowKey: (item: T) => string;
  empty?: React.ReactNode;
}) {
  if (!data.length && empty) {
    return empty;
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-[var(--color-surface-muted)]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-500"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((item) => (
              <tr key={rowKey(item)} className="align-top">
                {columns.map((column) => (
                  <td key={column.key} className={cn("px-4 py-4 text-sm text-slate-700", column.className)}>
                    {column.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
