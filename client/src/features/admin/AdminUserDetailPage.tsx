import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, MapPin, Store } from 'lucide-react';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Badge, formatRoleLabel, roleBadgeTone } from '../../components/common/Badge.tsx';
import { RatingStars } from '../../components/common/RatingStars.tsx';
import { ErrorState, LoadingSkeleton } from '../../components/common/States.tsx';
import { apiRequest } from '../../lib/api.ts';
import type { AdminUserDetail } from '../../types/api.ts';

export const AdminUserDetailPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'users', userId],
    queryFn: () => apiRequest<{ user: AdminUserDetail }>(`/api/admin/users/${userId}`),
    enabled: Boolean(userId),
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Administration / Users / Details"
        title={data?.user.name ?? 'User Details'}
        actions={
          <Link to="/admin/users">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Users
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load user details'}
          onRetry={() => refetch()}
        />
      ) : data ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#17202A]">Account Information</h2>
              <Badge tone={roleBadgeTone(data.user.role)}>
                {formatRoleLabel(data.user.role)}
              </Badge>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Name
                </dt>
                <dd className="mt-1 text-sm font-medium text-[#17202A]">{data.user.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Email Address
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-[#17202A]">
                  <Mail className="h-4 w-4 text-[#64748B]" />
                  {data.user.email}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Address
                </dt>
                <dd className="mt-1 flex items-start gap-1.5 text-sm text-[#17202A]">
                  <MapPin className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
                  <span>{data.user.address}</span>
                </dd>
              </div>
            </dl>
          </div>

          {data.user.role === 'STORE_OWNER' && (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs space-y-4">
              <h2 className="text-base font-semibold text-[#17202A]">Associated Store</h2>
              {data.user.ownedStore ? (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0F766E]">
                      <Store className="h-4 w-4" />
                      <Link
                        to={`/admin/stores/${data.user.ownedStore.id}`}
                        className="hover:underline"
                      >
                        {data.user.ownedStore.name}
                      </Link>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">{data.user.ownedStore.address}</p>
                  </div>

                  <div className="border-t border-[#E5E7EB] pt-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                      Store Rating
                    </p>
                    <div className="mt-2 flex items-center gap-2.5">
                      <span className="text-2xl font-bold text-[#17202A] tabular-nums">
                        {data.user.ownedStore.averageRating !== null
                          ? data.user.ownedStore.averageRating.toFixed(1)
                          : 'N/A'}
                      </span>
                      <RatingStars value={data.user.ownedStore.averageRating} size="sm" />
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {data.user.ownedStore.ratingCount}{' '}
                      {data.user.ownedStore.ratingCount === 1
                        ? 'submitted rating'
                        : 'submitted ratings'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#64748B]">No store associated with this owner.</p>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
