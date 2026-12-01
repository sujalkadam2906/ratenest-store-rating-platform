export type UserRole = 'SYSTEM_ADMIN' | 'NORMAL_USER' | 'STORE_OWNER';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  address: string;
  role: UserRole;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export interface AdminStoreItem {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string | null;
  ownerName: string | null;
  averageRating: number | null;
  ratingCount: number;
  createdAt: string;
}

export interface AdminStoreDetail {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string | null;
  owner: {
    id: string;
    name: string;
    email: string;
  } | null;
  averageRating: number | null;
  ratingCount: number;
  createdAt: string;
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  address: string;
  role: UserRole;
  createdAt: string;
  ownedStore: {
    id: string;
    name: string;
  } | null;
}

export interface AdminUserDetail {
  id: string;
  name: string;
  email: string;
  address: string;
  role: UserRole;
  createdAt: string;
  ownedStore: {
    id: string;
    name: string;
    email: string;
    address: string;
    averageRating: number | null;
    ratingCount: number;
  } | null;
}

export interface NormalStoreItem {
  id: string;
  name: string;
  address: string;
  averageRating: number | null;
  ratingCount: number;
  userRating: number | null;
  userRatingUpdatedAt: string | null;
}

export interface OwnerDashboardData {
  store: {
    id: string;
    name: string;
    averageRating: number | null;
    totalRatings: number;
  };
}

export interface OwnerRatingItem {
  id: string;
  userName: string;
  userEmail: string;
  score: number;
  submittedAt: string;
}

export interface OwnerRatingsResponse extends PaginatedResponse<OwnerRatingItem> {
  storeName: string;
}
