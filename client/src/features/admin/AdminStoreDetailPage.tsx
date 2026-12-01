import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, MapPin, User } from 'lucide-react';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { RatingStars } from '../../components/common/RatingStars.tsx';
import { ErrorState, LoadingSkeleton } from '../../components/common/States.tsx';
import { apiRequest } from '../../lib/api.ts';
import type { AdminStoreDetail } from '../../types/api.ts';

export const AdminStoreDetailPage: React.FC = () => {
  const { storeId } = useParams<{ storeId: string }>();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'stores', storeId],
    queryFn: () => apiRequest<{ store: AdminStoreDetail }>(`/api/admin/stores/${storeId}`),
    enabled: Boolean(storeId),
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Administration / Stores / Details"
        title={data?.store.name ?? 'Store Details'}
        actions={
          <Link to="/admin/stores">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Stores
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load store details'}
          onRetry={() => refetch()}
        />
      ) : data ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs space-y-5">
            <h2 className="text-base font-semibold text-[#17202A]">Store Information</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Store Name
                </dt>
                <dd className="mt-1 text-sm font-medium text-[#17202A]">{data.store.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Email Address
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-[#17202A]">
                  <Mail className="h-4 w-4 text-[#64748B]" />
                  {data.store.email}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Address
                </dt>
                <dd className="mt-1 flex items-start gap-1.5 text-sm text-[#17202A]">
                  <MapPin className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
                  <span>{data.store.address}</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
              <h2 className="text-base font-semibold text-[#17202A]">Rating Summary</h2>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-3xl font-bold text-[#17202A] tabular-nums">
                  {data.store.averageRating !== null ? data.store.averageRating.toFixed(1) : 'N/A'}
                </span>
                <div>
                  <RatingStars value={data.store.averageRating} size="sm" />
                  <p className="mt-1 text-xs text-[#64748B]">
                    {data.store.ratingCount} {data.store.ratingCount === 1 ? 'rating' : 'ratings'}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
              <h2 className="text-base font-semibold text-[#17202A]">Assigned Owner</h2>
              {data.store.owner ? (
                <div className="mt-3 space-y-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#17202A]">
                    <User className="h-4 w-4 text-[#0F766E]" />
                    <Link
                      to={`/admin/users/${data.store.owner.id}`}
                      className="text-[#0F766E] hover:underline"
                    >
                      {data.store.owner.name}
                    </Link>
                  </div>
                  <p className="text-xs text-[#64748B] pl-6">{data.store.owner.email}</p>
                </div>
              ) : (
                <div className="mt-3">
                  <p className="text-sm text-[#64748B]">No owner assigned to this store yet.</p>
                  <Link
                    to="/admin/users/new"
                    className="mt-2 inline-block text-xs font-semibold text-[#0F766E] hover:underline"
                  >
                    Create Store Owner &rarr;
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
