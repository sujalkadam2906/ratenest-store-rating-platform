import React, { useMemo, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { RatingStars } from '../../components/common/RatingStars.tsx';
import { DataTable, type SortState } from '../../components/tables/DataTable.tsx';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/States.tsx';
import { apiRequest } from '../../lib/api.ts';
import type { OwnerRatingItem, OwnerRatingsResponse } from '../../types/api.ts';

export const OwnerRatingsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState>({ sortBy: 'updatedAt', sortOrder: 'desc' });

  const queryParams = useMemo(() => {
    return new URLSearchParams({
      page: String(page),
      limit: '10',
      sortBy: sort.sortBy,
      sortOrder: sort.sortOrder,
    }).toString();
  }, [page, sort]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['owner', 'ratings', queryParams],
    queryFn: () => apiRequest<OwnerRatingsResponse>(`/api/owner/ratings?${queryParams}`),
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<ColumnDef<OwnerRatingItem, unknown>[]>(
    () => [
      {
        id: 'userName',
        accessorKey: 'userName',
        header: 'User Name',
        cell: ({ row }) => (
          <span className="font-medium text-[#17202A]">{row.original.userName}</span>
        ),
      },
      {
        id: 'userEmail',
        accessorKey: 'userEmail',
        header: 'User Email',
        cell: ({ row }) => <span className="text-[#64748B]">{row.original.userEmail}</span>,
      },
      {
        id: 'score',
        accessorKey: 'score',
        header: 'Submitted Rating',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <RatingStars value={row.original.score} size="sm" />
            <span className="text-xs font-semibold text-[#17202A] tabular-nums">
              {row.original.score}/5
            </span>
          </div>
        ),
      },
      {
        id: 'updatedAt',
        accessorKey: 'submittedAt',
        header: 'Submission Date',
        cell: ({ row }) => (
          <span className="text-[#64748B]">
            {new Date(row.original.submittedAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div>
      <PageHeader
        breadcrumb="Store Owner / Ratings"
        title="Rating Submissions"
        description={
          data?.storeName
            ? `Customer ratings submitted for ${data.storeName}.`
            : 'Customer ratings submitted for your assigned store.'
        }
      />

      {isLoading ? (
        <LoadingSkeleton rows={5} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load rating submissions'}
          onRetry={() => refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No ratings submitted yet"
          description="When customers rate your store, their submissions will appear here."
        />
      ) : (
        <DataTable
          data={data.items}
          columns={columns}
          sort={sort}
          onSortChange={(nextSort) => {
            setSort(nextSort);
            setPage(1);
          }}
          sortableColumns={['score', 'updatedAt']}
          page={data.page}
          totalPages={data.totalPages}
          totalItems={data.total}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};
