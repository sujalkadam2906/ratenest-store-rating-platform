import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Eye, Search } from 'lucide-react';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';
import { RatingStars } from '../../components/common/RatingStars.tsx';
import { DataTable, type SortState } from '../../components/tables/DataTable.tsx';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/States.tsx';
import { apiRequest } from '../../lib/api.ts';
import type { AdminStoreItem, PaginatedResponse } from '../../types/api.ts';

export const AdminStoresPage: React.FC = () => {
  const [nameFilter, setNameFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState>({ sortBy: 'createdAt', sortOrder: 'desc' });

  const queryParams = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: '10',
      sortBy: sort.sortBy,
      sortOrder: sort.sortOrder,
    });
    if (nameFilter.trim()) params.set('name', nameFilter.trim());
    if (emailFilter.trim()) params.set('email', emailFilter.trim());
    if (addressFilter.trim()) params.set('address', addressFilter.trim());
    return params.toString();
  }, [page, sort, nameFilter, emailFilter, addressFilter]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'stores', queryParams],
    queryFn: () => apiRequest<PaginatedResponse<AdminStoreItem>>(`/api/admin/stores?${queryParams}`),
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<ColumnDef<AdminStoreItem, unknown>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Store Name',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-[#17202A]">{row.original.name}</p>
            <p className="text-xs text-[#64748B]">
              {row.original.ownerName ? `Owner: ${row.original.ownerName}` : 'Unassigned'}
            </p>
          </div>
        ),
      },
      {
        id: 'email',
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => <span className="text-[#64748B]">{row.original.email}</span>,
      },
      {
        id: 'address',
        accessorKey: 'address',
        header: 'Address',
        cell: ({ row }) => (
          <span className="line-clamp-2 max-w-xs text-[#64748B]">{row.original.address}</span>
        ),
      },
      {
        id: 'averageRating',
        accessorKey: 'averageRating',
        header: 'Overall Rating',
        cell: ({ row }) =>
          row.original.averageRating !== null ? (
            <div className="flex items-center gap-2">
              <RatingStars value={row.original.averageRating} size="sm" />
              <span className="text-xs font-semibold text-[#17202A] tabular-nums">
                {row.original.averageRating.toFixed(1)} ({row.original.ratingCount})
              </span>
            </div>
          ) : (
            <span className="text-xs text-[#64748B]">No ratings yet</span>
          ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <Link to={`/admin/stores/${row.original.id}`}>
            <Button variant="secondary" size="sm" leftIcon={<Eye className="h-3.5 w-3.5" />}>
              View Details
            </Button>
          </Link>
        ),
      },
    ],
    [],
  );

  return (
    <div>
      <PageHeader
        breadcrumb="Administration / Stores"
        title="Store Management"
        description="Search, filter, sort, and inspect all registered stores."
        actions={
          <Link to="/admin/stores/new">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Add Store</Button>
          </Link>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 grid gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:grid-cols-3 shadow-xs">
        <div>
          <label htmlFor="filter-store-name" className="mb-1 block text-xs font-medium text-[#64748B]">
            Search by Name
          </label>
          <Input
            id="filter-store-name"
            placeholder="Filter store name..."
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
            rightAdornment={<Search className="h-4 w-4 text-[#94A3B8]" />}
          />
        </div>
        <div>
          <label htmlFor="filter-store-email" className="mb-1 block text-xs font-medium text-[#64748B]">
            Filter by Email
          </label>
          <Input
            id="filter-store-email"
            placeholder="Filter store email..."
            value={emailFilter}
            onChange={(e) => {
              setEmailFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div>
          <label htmlFor="filter-store-address" className="mb-1 block text-xs font-medium text-[#64748B]">
            Filter by Address
          </label>
          <Input
            id="filter-store-address"
            placeholder="Filter address..."
            value={addressFilter}
            onChange={(e) => {
              setAddressFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={6} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load stores'}
          onRetry={() => refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No stores found"
          description="Try adjusting your filters or register a new store."
          action={
            <Link to="/admin/stores/new">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Add Store</Button>
            </Link>
          }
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
          sortableColumns={['name', 'email', 'address', 'averageRating']}
          page={data.page}
          totalPages={data.totalPages}
          totalItems={data.total}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};
