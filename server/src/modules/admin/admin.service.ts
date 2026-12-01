import bcrypt from 'bcrypt';
import type { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../lib/errors.js';
import {
  getSingleStoreRatingSummary,
  getStoreRatingSummaries,
} from '../../lib/ratings.js';
import type { UserRole } from '../../lib/validation.js';

const BCRYPT_ROUNDS = 12;

export interface PaginationParams {
  page: number;
  limit: number;
}

export function parsePagination(query: Record<string, unknown>): PaginationParams {
  const rawPage = Number(query.page ?? 1);
  const rawLimit = Number(query.limit ?? 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(Math.floor(rawLimit), 100) : 10;
  return { page, limit };
}

export async function getAdminDashboardStats() {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);
  return { totalUsers, totalStores, totalRatings };
}

const STORE_SORT_FIELDS = new Set(['name', 'email', 'address', 'createdAt', 'averageRating']);

export async function listAdminStores(query: Record<string, unknown>) {
  const { page, limit } = parsePagination(query);
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const name = typeof query.name === 'string' ? query.name.trim() : '';
  const email = typeof query.email === 'string' ? query.email.trim() : '';
  const address = typeof query.address === 'string' ? query.address.trim() : '';
  const unassigned = query.unassigned === 'true';

  const rawSortBy = typeof query.sortBy === 'string' ? query.sortBy : 'createdAt';
  const sortBy = STORE_SORT_FIELDS.has(rawSortBy) ? rawSortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const where: Prisma.StoreWhereInput = {
    ...(unassigned ? { ownerId: null } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...(name ? { name: { contains: name, mode: 'insensitive' } } : {}),
    ...(email ? { email: { contains: email, mode: 'insensitive' } } : {}),
    ...(address ? { address: { contains: address, mode: 'insensitive' } } : {}),
  };

  if (sortBy === 'averageRating') {
    const allStores = await prisma.store.findMany({
      where,
      include: { owner: { select: { id: true, name: true, email: true } } },
    });
    const summaries = await getStoreRatingSummaries(allStores.map((s) => s.id));
    const enriched = allStores.map((s) => {
      const summary = summaries.get(s.id) ?? { averageRating: null, ratingCount: 0 };
      return {
        id: s.id,
        name: s.name,
        email: s.email,
        address: s.address,
        ownerId: s.ownerId,
        ownerName: s.owner?.name ?? null,
        averageRating: summary.averageRating,
        ratingCount: summary.ratingCount,
        createdAt: s.createdAt,
      };
    });

    enriched.sort((a, b) => {
      const aVal = a.averageRating ?? -1;
      const bVal = b.averageRating ?? -1;
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });

    const total = enriched.length;
    const items = enriched.slice((page - 1) * limit, page * limit);
    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  const orderBy: Prisma.StoreOrderByWithRelationInput = { [sortBy]: sortOrder };
  const [total, stores] = await Promise.all([
    prisma.store.count({ where }),
    prisma.store.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: { owner: { select: { id: true, name: true, email: true } } },
    }),
  ]);

  const summaries = await getStoreRatingSummaries(stores.map((s) => s.id));
  const items = stores.map((s) => {
    const summary = summaries.get(s.id) ?? { averageRating: null, ratingCount: 0 };
    return {
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      ownerId: s.ownerId,
      ownerName: s.owner?.name ?? null,
      averageRating: summary.averageRating,
      ratingCount: summary.ratingCount,
      createdAt: s.createdAt,
    };
  });

  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function createStore(input: { name: string; email: string; address: string }) {
  const existing = await prisma.store.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existing) {
    throw new AppError(409, 'STORE_EMAIL_EXISTS', 'A store with this email already exists');
  }

  return prisma.store.create({
    data: {
      name: input.name,
      email: input.email,
      address: input.address,
    },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      ownerId: true,
      createdAt: true,
    },
  });
}

export async function getAdminStoreById(storeId: string) {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    include: {
      owner: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (!store) {
    throw new AppError(404, 'STORE_NOT_FOUND', 'Store not found');
  }

  const summary = await getSingleStoreRatingSummary(store.id);
  return {
    id: store.id,
    name: store.name,
    email: store.email,
    address: store.address,
    ownerId: store.ownerId,
    owner: store.owner,
    averageRating: summary.averageRating,
    ratingCount: summary.ratingCount,
    createdAt: store.createdAt,
  };
}

const USER_SORT_FIELDS = new Set(['name', 'email', 'address', 'role', 'createdAt']);
const VALID_ROLES = new Set<UserRole>(['SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER']);

export async function listAdminUsers(query: Record<string, unknown>) {
  const { page, limit } = parsePagination(query);
  const name = typeof query.name === 'string' ? query.name.trim() : '';
  const email = typeof query.email === 'string' ? query.email.trim() : '';
  const address = typeof query.address === 'string' ? query.address.trim() : '';
  const rawRole = typeof query.role === 'string' ? query.role.trim() : '';
  const role = VALID_ROLES.has(rawRole as UserRole) ? (rawRole as UserRole) : undefined;

  const rawSortBy = typeof query.sortBy === 'string' ? query.sortBy : 'createdAt';
  const sortBy = USER_SORT_FIELDS.has(rawSortBy) ? rawSortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const where: Prisma.UserWhereInput = {
    ...(name ? { name: { contains: name, mode: 'insensitive' } } : {}),
    ...(email ? { email: { contains: email, mode: 'insensitive' } } : {}),
    ...(address ? { address: { contains: address, mode: 'insensitive' } } : {}),
    ...(role ? { role } : {}),
  };

  const orderBy: Prisma.UserOrderByWithRelationInput = { [sortBy]: sortOrder };

  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        ownedStore: {
          select: { id: true, name: true },
        },
      },
    }),
  ]);

  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function createAdminUser(input: {
  name: string;
  email: string;
  password: string;
  address: string;
  role: UserRole;
  storeId?: string;
}) {
  const existingEmail = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existingEmail) {
    throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        address: input.address,
        role: input.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    if (input.role === 'STORE_OWNER') {
      if (!input.storeId) {
        throw new AppError(400, 'STORE_REQUIRED', 'A store must be selected for a Store Owner');
      }

      const store = await tx.store.findUnique({
        where: { id: input.storeId },
        select: { id: true, ownerId: true },
      });

      if (!store) {
        throw new AppError(404, 'STORE_NOT_FOUND', 'Selected store was not found');
      }

      if (store.ownerId !== null) {
        throw new AppError(409, 'STORE_ALREADY_OWNED', 'Selected store already has an assigned owner');
      }

      // Atomic conditional update prevents concurrent owner assignment
      const updated = await tx.store.updateMany({
        where: { id: input.storeId, ownerId: null },
        data: { ownerId: user.id },
      });

      if (updated.count === 0) {
        throw new AppError(409, 'STORE_ALREADY_OWNED', 'Selected store already has an assigned owner');
      }
    }

    return user;
  });
}

export async function getAdminUserById(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      createdAt: true,
      ownedStore: {
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }

  if (user.role === 'STORE_OWNER' && user.ownedStore) {
    const summary = await getSingleStoreRatingSummary(user.ownedStore.id);
    return {
      ...user,
      ownedStore: {
        ...user.ownedStore,
        averageRating: summary.averageRating,
        ratingCount: summary.ratingCount,
      },
    };
  }

  return user;
}
