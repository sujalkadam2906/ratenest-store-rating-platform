import { prisma } from './prisma.js';

export interface StoreRatingSummary {
  averageRating: number | null;
  ratingCount: number;
}

export async function getStoreRatingSummaries(
  storeIds: string[],
): Promise<Map<string, StoreRatingSummary>> {
  const result = new Map<string, StoreRatingSummary>();
  if (storeIds.length === 0) {
    return result;
  }

  const grouped = await prisma.rating.groupBy({
    by: ['storeId'],
    where: { storeId: { in: storeIds } },
    _avg: { score: true },
    _count: { score: true },
  });

  for (const id of storeIds) {
    result.set(id, { averageRating: null, ratingCount: 0 });
  }

  for (const row of grouped) {
    const count = row._count.score;
    const avg = row._avg.score;
    result.set(row.storeId, {
      averageRating: count > 0 && avg !== null ? Number(avg.toFixed(2)) : null,
      ratingCount: count,
    });
  }

  return result;
}

export async function getSingleStoreRatingSummary(storeId: string): Promise<StoreRatingSummary> {
  const agg = await prisma.rating.aggregate({
    where: { storeId },
    _avg: { score: true },
    _count: { score: true },
  });

  const count = agg._count.score;
  return {
    averageRating: count > 0 && agg._avg.score !== null ? Number(agg._avg.score.toFixed(2)) : null,
    ratingCount: count,
  };
}
