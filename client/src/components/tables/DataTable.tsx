import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Pagination } from './Pagination.tsx';

export interface SortState {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  sortableColumns?: string[];
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function DataTable<TData>({
  data,
  columns,
  sort,
  onSortChange,
  sortableColumns = [],
  page,
  totalPages,
  totalItems,
  onPageChange,
}: DataTableProps<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const handleSort = (columnId: string) => {
    if (!onSortChange || !sortableColumns.includes(columnId)) return;
    if (sort?.sortBy === columnId) {
      onSortChange({
        sortBy: columnId,
        sortOrder: sort.sortOrder === 'asc' ? 'desc' : 'asc',
      });
    } else {
      onSortChange({ sortBy: columnId, sortOrder: 'asc' });
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-sm">
          <thead className="bg-[#F7F8FA]">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const colId = header.column.id;
                  const isSortable = sortableColumns.includes(colId);
                  const isSorted = sort?.sortBy === colId;
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                    >
                      {isSortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(colId)}
                          className="inline-flex items-center gap-1.5 hover:text-[#17202A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {isSorted ? (
                            sort.sortOrder === 'asc' ? (
                              <ArrowUp className="h-3.5 w-3.5 text-[#0F766E]" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5 text-[#0F766E]" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
                          )}
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] bg-white">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-[#F7F8FA]/70 transition-colors">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3.5 text-[#17202A] align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={onPageChange}
      />
    </div>
  );
}
