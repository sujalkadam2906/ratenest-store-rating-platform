import type { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../lib/errors.js';
import { getSingleStoreRatingSummary } from '../../lib/ratings.js';
import { parsePagination } from '../admin/admin.service.js';

async function resolveOwnedStore(ownerId: string) {
  const store = await prisma.store.findUnique({
    where: { ownerId },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
    },
  });

  if (!store) {
    throw new AppError(
      404,
      'OWNED_STORE_NOT_FOUND',
      'No store is currently assigned to your owner account',
    );
  }

  return store;
}

export async function getOwnerDashboard(ownerId: string) {
  const store = await resolveOwnedStore(ownerId);
  const summary = await getSingleStoreRatingSummary(store.id);

  return {
    store: {
      id: store.id,
      name: store.name,
      averageRating: summary.averageRating,
      totalRatings: summary.ratingCount,
    },
  };
}

const OWNER_RATING_SORT_FIELDS = new Set(['score', 'createdAt', 'updatedAt']);

export async function listOwnerRatings(
  ownerId: string,
  query: Record<string, unknown>,
) {
  const store = await resolveOwnedStore(ownerId);
  const { page, limit } = parsePagination(query);
  const rawSortBy = typeof query.sortBy === 'string' ? query.sortBy : 'updatedAt';
  const sortBy = OWNER_RATING_SORT_FIELDS.has(rawSortBy) ? rawSortBy : 'updatedAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const orderBy: Prisma.RatingOrderByWithRelationInput = { [sortBy]: sortOrder };

  const [total, ratings] = await Promise.all([
    prisma.rating.count({ where: { storeId: store.id } }),
    prisma.rating.findMany({
      where: { storeId: store.id },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        score: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
  ]);

  const items = ratings.map((r) => ({
    id: r.id,
    userName: r.user.name,
    userEmail: r.user.email,
    score: r.score,
    submittedAt: r.updatedAt,
  }));

  return {
    storeName: store.name,
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
