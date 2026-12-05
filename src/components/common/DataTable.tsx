import React from 'react';
import { TableSkeleton } from './Loading';

export interface Column<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyTitle = 'No records available',
  emptyDescription = 'Add a new record to populate this table.',
  emptyAction,
}: DataTableProps<T>) {
  if (loading) {
    return <TableSkeleton rows={5} cols={columns.length} />;
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-[#E5E5E5] bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-[#111111]">{emptyTitle}</p>
        <p className="mt-1 text-xs text-[#737373] max-w-md mx-auto">{emptyDescription}</p>
        {emptyAction && <div className="mt-4 flex justify-center">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#E5E5E5] bg-white">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-[#E5E5E5] bg-[#F7F7F7]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-xs font-medium text-[#737373] whitespace-nowrap ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5E5E5]">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-[#F7F7F7]/60 transition-colors">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 text-sm text-[#111111] ${
                    col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                  }`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
