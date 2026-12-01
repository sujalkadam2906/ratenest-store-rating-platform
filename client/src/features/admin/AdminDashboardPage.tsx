import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users, Store, Star, Plus } from 'lucide-react';
import { PageHeader } from '../../components/layout/AppShell.tsx';
import { Button } from '../../components/common/Button.tsx';
import { ErrorState, LoadingSkeleton } from '../../components/common/States.tsx';
import { apiRequest } from '../../lib/api.ts';
import type { AdminDashboardStats } from '../../types/api.ts';

export const AdminDashboardPage: React.FC = () => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => apiRequest<AdminDashboardStats>('/api/admin/dashboard'),
  });

  return (
    <div>
      <PageHeader
        breadcrumb="System Administration"
        title="Admin Dashboard"
        description="Overview of registered users, stores, and submitted ratings across RateNest."
        actions={
          <>
            <Link to="/admin/stores/new">
              <Button variant="secondary" leftIcon={<Plus className="h-4 w-4" />}>
                Add Store
              </Button>
            </Link>
            <Link to="/admin/users/new">
              <Button leftIcon={<Plus className="h-4 w-4" />}>
                Add User
              </Button>
            </Link>
          </>
        }
      />

      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load dashboard statistics'}
          onRetry={() => refetch()}
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              {
                label: 'Total Users',
                value: data?.totalUsers ?? 0,
                icon: <Users className="h-5 w-5" />,
                to: '/admin/users',
                linkText: 'View all users',
              },
              {
                label: 'Total Stores',
                value: data?.totalStores ?? 0,
                icon: <Store className="h-5 w-5" />,
                to: '/admin/stores',
                linkText: 'View all stores',
              },
              {
                label: 'Total Submitted Ratings',
                value: data?.totalRatings ?? 0,
                icon: <Star className="h-5 w-5" />,
                to: '/admin/stores',
                linkText: 'Inspect store ratings',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#64748B]">{stat.label}</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5F2] text-[#0F766E]">
                    {stat.icon}
                  </div>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight text-[#17202A] tabular-nums">
                  {stat.value}
                </p>
                <Link
                  to={stat.to}
                  className="mt-4 inline-block text-xs font-semibold text-[#0F766E] hover:text-[#0D645D]"
                >
                  {stat.linkText} &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
