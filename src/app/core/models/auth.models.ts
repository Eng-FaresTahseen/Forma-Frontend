export interface AuthUser {
  id: string;
  publicId: string;
  name: string;
  email: string;
  createdAt: string;
  emailVerified: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

export interface LogoutRequest {
  refreshToken: string;
}

export type AdminRole = 'ADMIN' | 'USER';
export type PlanCode = 'FREE' | 'PRO' | 'MAX';

export interface AdminMe {
  id: string;
  publicId: string;
  name: string;
  email: string;
  role: AdminRole;
  plan: PlanCode;
}
