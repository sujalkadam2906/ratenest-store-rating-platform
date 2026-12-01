import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Eye } from 'lucide-react';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';
import { Select } from '../../components/common/Select.tsx';
import { Badge, formatRoleLabel, roleBadgeTone } from '../../components/common/Badge.tsx';
import { DataTable, type SortState } from '../../components/tables/DataTable.tsx';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/States.tsx';
import { apiRequest } from '../../lib/api.ts';
import type { AdminUserItem, PaginatedResponse } from '../../types/api.ts';

export const AdminUsersPage: React.FC = () => {
  const [nameFilter, setNameFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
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
    if (roleFilter) params.set('role', roleFilter);
    return params.toString();
  }, [page, sort, nameFilter, emailFilter, addressFilter, roleFilter]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'users', queryParams],
    queryFn: () => apiRequest<PaginatedResponse<AdminUserItem>>(`/api/admin/users?${queryParams}`),
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<ColumnDef<AdminUserItem, unknown>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-[#17202A]">{row.original.name}</p>
            {row.original.ownedStore && (
              <p className="text-xs text-[#0F766E]">Store: {row.original.ownedStore.name}</p>
            )}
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
        id: 'role',
        accessorKey: 'role',
        header: 'Role',
        cell: ({ row }) => (
          <Badge tone={roleBadgeTone(row.original.role)}>
            {formatRoleLabel(row.original.role)}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <Link to={`/admin/users/${row.original.id}`}>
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
        breadcrumb="Administration / Users"
        title="User Management"
        description="Inspect, filter, and sort all platform accounts across every role."
        actions={
          <Link to="/admin/users/new">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Add User</Button>
          </Link>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 grid gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 shadow-xs">
        <div>
          <label htmlFor="filter-user-name" className="mb-1 block text-xs font-medium text-[#64748B]">
            Filter by Name
          </label>
          <Input
            id="filter-user-name"
            placeholder="Filter name..."
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div>
          <label htmlFor="filter-user-email" className="mb-1 block text-xs font-medium text-[#64748B]">
            Filter by Email
          </label>
          <Input
            id="filter-user-email"
            placeholder="Filter email..."
            value={emailFilter}
            onChange={(e) => {
              setEmailFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div>
          <label htmlFor="filter-user-address" className="mb-1 block text-xs font-medium text-[#64748B]">
            Filter by Address
          </label>
          <Input
            id="filter-user-address"
            placeholder="Filter address..."
            value={addressFilter}
            onChange={(e) => {
              setAddressFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div>
          <label htmlFor="filter-user-role" className="mb-1 block text-xs font-medium text-[#64748B]">
            Filter by Role
          </label>
          <Select
            id="filter-user-role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Roles</option>
            <option value="NORMAL_USER">Normal User</option>
            <option value="STORE_OWNER">Store Owner</option>
            <option value="SYSTEM_ADMIN">System Administrator</option>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={6} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load users'}
          onRetry={() => refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Try adjusting your filters or add a new user."
          action={
            <Link to="/admin/users/new">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Add User</Button>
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
          sortableColumns={['name', 'email', 'address', 'role']}
          page={data.page}
          totalPages={data.totalPages}
          totalItems={data.total}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};
