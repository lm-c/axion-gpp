export interface LoginDTO {
  login: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    fullName: string;
    email: string;
    login: string;
    profile: import('@prisma/client').$Enums.UserProfile;
    status: import('@prisma/client').$Enums.UserStatus;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
  };
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface ForgotPasswordDTO {
  email: string;
}

export interface ResetPasswordDTO {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface JwtPayload {
  userId: string;
  login: string;
  profile: import('@prisma/client').$Enums.UserProfile;
  iat?: number;
  exp?: number;
}

import type { Request } from 'express';
import type { $Enums } from '@prisma/client';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    login: string;
    profile: $Enums.UserProfile;
    email: string;
  };
}

export interface LoginAttempt {
  login: string;
  ip: string;
  userAgent: string;
  success: boolean;
  timestamp: Date;
  error?: string;
}