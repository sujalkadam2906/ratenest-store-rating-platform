import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Store, Star, Users } from 'lucide-react';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { RatingStars } from '../../components/common/RatingStars.tsx';
import { ErrorState, LoadingSkeleton } from '../../components/common/States.tsx';
import { apiRequest } from '../../lib/api.ts';
import type { OwnerDashboardData } from '../../types/api.ts';

export const OwnerDashboardPage: React.FC = () => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['owner', 'dashboard'],
    queryFn: () => apiRequest<OwnerDashboardData>('/api/owner/dashboard'),
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Store Owner"
        title={data?.store.name ?? 'Store Dashboard'}
        description="Monitor your store's overall rating and customer rating submissions."
        actions={
          <Link to="/owner/ratings">
            <Button leftIcon={<Star className="h-4 w-4" />}>
              View Rating Submissions
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load store dashboard'}
          onRetry={() => refetch()}
        />
      ) : data ? (
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#64748B]">Assigned Store</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5F2] text-[#0F766E]">
                <Store className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-lg font-bold text-[#17202A]">{data.store.name}</p>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#64748B]">Average Rating</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5F2] text-[#0F766E]">
                <Star className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-3xl font-bold text-[#17202A] tabular-nums">
                {data.store.averageRating !== null
                  ? data.store.averageRating.toFixed(1)
                  : 'N/A'}
              </span>
              <RatingStars value={data.store.averageRating} size="sm" />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#64748B]">Total Ratings</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5F2] text-[#0F766E]">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#17202A] tabular-nums">
              {data.store.totalRatings}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
};
