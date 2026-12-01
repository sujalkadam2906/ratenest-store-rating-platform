import type { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../lib/errors.js';
import {
  getSingleStoreRatingSummary,
  getStoreRatingSummaries,
} from '../../lib/ratings.js';
import { parsePagination } from '../admin/admin.service.js';

const STORE_SORT_FIELDS = new Set(['name', 'address', 'createdAt']);

export async function listStoresForNormalUser(
  userId: string,
  query: Record<string, unknown>,
) {
  const { page, limit } = parsePagination(query);
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const rawSortBy = typeof query.sortBy === 'string' ? query.sortBy : 'name';
  const sortBy = STORE_SORT_FIELDS.has(rawSortBy) ? rawSortBy : 'name';
  const sortOrder = query.sortOrder === 'desc' ? 'desc' : 'asc';

  const where: Prisma.StoreWhereInput = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { address: { contains: search, mode: 'insensitive' } },
        ],
      }
    : {};

  const [total, stores] = await Promise.all([
    prisma.store.count({ where }),
    prisma.store.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        address: true,
        createdAt: true,
        ratings: {
          where: { userId },
          select: { id: true, score: true, updatedAt: true },
        },
      },
    }),
  ]);

  const summaries = await getStoreRatingSummaries(stores.map((s) => s.id));

  const items = stores.map((store) => {
    const summary = summaries.get(store.id) ?? { averageRating: null, ratingCount: 0 };
    const myRating = store.ratings[0] ?? null;
    return {
      id: store.id,
      name: store.name,
      address: store.address,
      averageRating: summary.averageRating,
      ratingCount: summary.ratingCount,
      userRating: myRating ? myRating.score : null,
      userRatingUpdatedAt: myRating ? myRating.updatedAt : null,
    };
  });

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function upsertMyStoreRating(
  userId: string,
  storeId: string,
  score: number,
) {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: { id: true },
  });

  if (!store) {
    throw new AppError(404, 'STORE_NOT_FOUND', 'Store not found');
  }

  const rating = await prisma.rating.upsert({
    where: {
      userId_storeId: { userId, storeId },
    },
    create: {
      userId,
      storeId,
      score,
    },
    update: {
      score,
    },
    select: {
      id: true,
      storeId: true,
      score: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const summary = await getSingleStoreRatingSummary(storeId);
  return {
    rating,
    storeStats: summary,
  };
}
