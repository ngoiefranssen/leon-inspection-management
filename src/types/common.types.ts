// Common / shared types across the application

export type ID = string;

export type Timestamp = string; // ISO 8601

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: PaginationMeta;
};

export type ApiResponse<T> = {
  data: T;
  message?: string;
  success: boolean;
};

export type AsyncState<T> = {
  data: T | null;
  isLoading: boolean;
  error: string | null;
};

export type FilterState = {
  search: string;
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type SelectOption = {
  label: string;
  value: string;
};

export type StatusType =
  | 'active'
  | 'inactive'
  | 'pending'
  | 'completed'
  | 'cancelled'
  | 'in_progress';

export type PhotoItem = {
  id: ID;
  uri: string;
  name: string;
  size?: number;
  mimeType?: string;
  uploadedAt?: Timestamp;
};

export type Address = {
  street?: string;
  city: string;
  state?: string;
  postalCode?: string;
  country: string;
};

export type ContactInfo = {
  phone?: string;
  email?: string;
  address?: Address;
};
