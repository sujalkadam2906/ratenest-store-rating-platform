import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Search, MapPin, Star, Pencil } from 'lucide-react';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Input } from '../../components/common/Input.tsx';
import { Modal } from '../../components/common/Modal.tsx';
import { RatingStars } from '../../components/common/RatingStars.tsx';
import { DataTable, type SortState } from '../../components/tables/DataTable.tsx';
import { Pagination } from '../../components/tables/Pagination.tsx';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/States.tsx';
import { useToast } from '../../components/common/Toast.tsx';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import type { NormalStoreItem, PaginatedResponse } from '../../types/api.ts';

export const StoresDirectoryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState>({ sortBy: 'name', sortOrder: 'asc' });

  const [selectedStore, setSelectedStore] = useState<NormalStoreItem | null>(null);
  const [draftScore, setDraftScore] = useState<number>(5);

  const queryParams = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: '10',
      sortBy: sort.sortBy,
      sortOrder: sort.sortOrder,
    });
    if (search.trim()) params.set('search', search.trim());
    return params.toString();
  }, [page, sort, search]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['stores', 'directory', queryParams],
    queryFn: () => apiRequest<PaginatedResponse<NormalStoreItem>>(`/api/stores?${queryParams}`),
    placeholderData: keepPreviousData,
  });

  const ratingMutation = useMutation({
    mutationFn: ({ storeId, score }: { storeId: string; score: number }) =>
      apiRequest(`/api/stores/${storeId}/my-rating`, {
        method: 'PUT',
        body: JSON.stringify({ score }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['stores', 'directory'] });
      showToast(
        selectedStore?.userRating !== null
          ? 'Your rating has been updated'
          : 'Your rating has been submitted',
      );
      setSelectedStore(null);
    },
    onError: (err) => {
      showToast(
        err instanceof ApiRequestError ? err.message : 'Failed to save rating',
        'error',
      );
    },
  });

  const openRatingModal = (store: NormalStoreItem) => {
    setSelectedStore(store);
    setDraftScore(store.userRating ?? 5);
  };

  const columns = useMemo<ColumnDef<NormalStoreItem, unknown>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Store Name',
        cell: ({ row }) => (
          <span className="font-semibold text-[#17202A]">{row.original.name}</span>
        ),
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
        id: 'overallRating',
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
        id: 'userRating',
        header: 'Your Rating',
        cell: ({ row }) =>
          row.original.userRating !== null ? (
            <div className="flex items-center gap-1.5">
              <RatingStars value={row.original.userRating} size="sm" />
              <span className="text-xs font-semibold text-[#0F766E] tabular-nums">
                {row.original.userRating}/5
              </span>
            </div>
          ) : (
            <span className="text-xs text-[#64748B]">Not rated</span>
          ),
      },
      {
        id: 'action',
        header: 'Action',
        cell: ({ row }) =>
          row.original.userRating !== null ? (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => openRatingModal(row.original)}
            >
              Modify Rating
            </Button>
          ) : (
            <Button
              size="sm"
              leftIcon={<Star className="h-3.5 w-3.5" />}
              onClick={() => openRatingModal(row.original)}
            >
              Submit Rating
            </Button>
          ),
      },
    ],
    [],
  );

  return (
    <div>
      <PageHeader
        breadcrumb="Discover"
        title="Store Directory"
        description="Browse registered stores, search by name or address, and share your 1–5 star rating."
      />

      {/* Search Bar */}
      <div className="mb-5 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs">
        <label htmlFor="store-directory-search" className="mb-1.5 block text-xs font-medium text-[#64748B]">
          Search stores by Name or Address
        </label>
        <Input
          id="store-directory-search"
          placeholder="Type store name or street address..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          rightAdornment={<Search className="h-4 w-4 text-[#94A3B8]" />}
        />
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
          description={
            search.trim()
              ? 'No registered stores match your search query.'
              : 'There are no registered stores yet.'
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block">
            <DataTable
              data={data.items}
              columns={columns}
              sort={sort}
              onSortChange={(nextSort) => {
                setSort(nextSort);
                setPage(1);
              }}
              sortableColumns={['name', 'address']}
              page={data.page}
              totalPages={data.totalPages}
              totalItems={data.total}
              onPageChange={setPage}
            />
          </div>

          {/* Mobile Cards */}
          <div className="space-y-4 md:hidden">
            {data.items.map((store) => (
              <div
                key={store.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs space-y-4"
              >
                <div>
                  <h2 className="text-base font-semibold text-[#17202A]">{store.name}</h2>
                  <p className="mt-1 flex items-start gap-1.5 text-xs text-[#64748B]">
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    <span>{store.address}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 border-y border-[#E5E7EB] py-3">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                      Overall Rating
                    </p>
                    {store.averageRating !== null ? (
                      <div className="mt-1 flex items-center gap-1.5">
                        <RatingStars value={store.averageRating} size="sm" />
                        <span className="text-xs font-semibold text-[#17202A]">
                          {store.averageRating.toFixed(1)} ({store.ratingCount})
                        </span>
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-[#64748B]">No ratings yet</p>
                    )}
                  </div>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                      Your Rating
                    </p>
                    {store.userRating !== null ? (
                      <p className="mt-1 text-sm font-semibold text-[#0F766E]">
                        {store.userRating} / 5 stars
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-[#64748B]">Not rated</p>
                    )}
                  </div>
                </div>

                {store.userRating !== null ? (
                  <Button
                    variant="secondary"
                    className="w-full"
                    leftIcon={<Pencil className="h-4 w-4" />}
                    onClick={() => openRatingModal(store)}
                  >
                    Modify Rating
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    leftIcon={<Star className="h-4 w-4" />}
                    onClick={() => openRatingModal(store)}
                  >
                    Submit Rating
                  </Button>
                )}
              </div>
            ))}

            <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden">
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                totalItems={data.total}
                onPageChange={setPage}
              />
            </div>
          </div>
        </>
      )}

      {/* Rating Modal */}
      <Modal
        open={Boolean(selectedStore)}
        onClose={() => setSelectedStore(null)}
        title={selectedStore?.userRating !== null ? 'Modify Your Rating' : 'Submit a Rating'}
        description={selectedStore?.name}
      >
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-medium text-[#17202A]">
              Select your rating (1 to 5 stars)
            </p>
            <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
              <RatingStars
                value={draftScore}
                interactive
                onChange={setDraftScore}
                size="lg"
                disabled={ratingMutation.isPending}
                label={`Rate ${selectedStore?.name ?? 'store'}`}
              />
              <span className="text-sm font-semibold text-[#0F766E] tabular-nums">
                {draftScore} / 5
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setSelectedStore(null)}
              disabled={ratingMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              loading={ratingMutation.isPending}
              onClick={() => {
                if (!selectedStore) return;
                ratingMutation.mutate({ storeId: selectedStore.id, score: draftScore });
              }}
            >
              {selectedStore?.userRating !== null ? 'Update Rating' : 'Submit Rating'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
