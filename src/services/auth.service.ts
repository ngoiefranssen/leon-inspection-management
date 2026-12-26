import type { User, LoginCredentials, RegisterPayload } from '@/types';
import { mockUsers, mockCurrentUser } from '@/mock/data';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const AuthService = {
  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    await delay(800);
    const user = mockUsers?.find((u) => u.email === credentials.email);
    if (!user || credentials?.password?.length < 6) {
      throw new Error('Invalid email or password');
    }
    return { user, token: 'mock-jwt-token-' + user?.id };
  },

  async register(payload: RegisterPayload): Promise<{ user: User; token: string }> {
    await delay(1000);
    const newUser: User = {
      id: 'u-new-' + Date.now(),
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      phone: payload.phone,
      gender: payload.gender,
      maritalStatus: payload.maritalStatus,
      identityCardNumber: payload.identityCardNumber,
      identityCardImage: payload.identityCardImage,
      identityCardUpdatedAt: payload.identityCardUpdatedAt,
      roleId: payload.roleId,
      roleName: 'operator',
      departmentId: payload.departmentId,
      warehouseId: payload.warehouseId,
      countryId: 'c1',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return { user: newUser, token: 'mock-jwt-token-' + newUser?.id };
  },

  async forgotPassword(email: string): Promise<void> {
    await delay(600);
    if (!mockUsers?.find((u) => u.email === email)) {
      throw new Error('No account found with this email');
    }
  },

  async logout(): Promise<void> {
    await delay(300);
  },

  async getMe(): Promise<User> {
    await delay(400);
    return mockCurrentUser;
  },
};
