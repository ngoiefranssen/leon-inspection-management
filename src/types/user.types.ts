import type { ID, Timestamp } from './common.types';

export type UserRole = 'admin' | 'manager' | 'operator' | 'viewer' | 'inspector' | 'weighmaster';

export type Gender = 'male' | 'female';

export type MaritalStatus = 'single' | 'married' | 'divorced' | 'widowed';

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Masculin' },
  { value: 'female', label: 'Féminin' },
];

export const MARITAL_STATUS_OPTIONS: { value: MaritalStatus; label: string }[] = [
  { value: 'single', label: 'Célibataire' },
  { value: 'married', label: 'Marié(e)' },
  { value: 'divorced', label: 'Divorcé(e)' },
  { value: 'widowed', label: 'Veuf / Veuve' },
];

export function labelForGender(value?: Gender) {
  return GENDER_OPTIONS.find((item) => item.value === value)?.label ?? 'Non renseigné';
}

export function labelForMaritalStatus(value?: MaritalStatus) {
  return MARITAL_STATUS_OPTIONS.find((item) => item.value === value)?.label ?? 'Non renseigné';
}

export type User = {
  id: ID;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  gender?: Gender;
  maritalStatus?: MaritalStatus;
  identityCardNumber?: string;
  identityCardImage?: string;
  identityCardUpdatedAt?: Timestamp;
  avatar?: string;
  roleId: ID;
  roleName: UserRole;
  departmentId?: ID;
  departmentName?: string;
  warehouseId?: ID;
  warehouseName?: string;
  countryId?: ID;
  isActive: boolean;
  lastLogin?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type UserProfile = User & {
  bio?: string;
  preferences: UserPreferences;
};

export type UserPreferences = {
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'fr';
  notifications: boolean;
  emailNotifications: boolean;
};

export type AuthState = {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  gender: Gender;
  maritalStatus: MaritalStatus;
  identityCardNumber: string;
  identityCardImage: string;
  identityCardUpdatedAt: Timestamp;
  roleId: ID;
  departmentId?: ID;
  warehouseId?: ID;
};

export type ForgotPasswordPayload = {
  email: string;
};
