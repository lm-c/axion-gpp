export enum UserProfile {
  ADMINISTRADOR = 'ADMINISTRADOR',
  OPERADOR = 'OPERADOR'
}

export enum UserStatus {
  ATIVO = 'ATIVO',
  INATIVO = 'INATIVO'
}

export interface CreateUserDTO {
  fullName: string;
  email: string;
  cpf: string;
  phone?: string;
  birthDate?: Date;
  profilePhoto?: string;
  login: string;
  password: string;
  confirmPassword: string;
  profile: import('@prisma/client').$Enums.UserProfile;
  accountValidityDate?: Date;
}

export interface UpdateUserDTO {
  fullName?: string;
  email?: string;
  cpf?: string;
  phone?: string;
  birthDate?: Date;
  profilePhoto?: string;
  profile?: import('@prisma/client').$Enums.UserProfile;
  status?: import('@prisma/client').$Enums.UserStatus;
  accountValidityDate?: Date;
}

export interface UpdatePasswordDTO {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface UserResponse {
  id: string;
  fullName: string;
  email: string;
  cpf: string;
  phone?: string | null;
  birthDate?: Date | null;
  profilePhoto?: string | null;
  login: string;
  profile: import('@prisma/client').$Enums.UserProfile;
  status: import('@prisma/client').$Enums.UserStatus;
  accountValidityDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date | null;
}

export interface UserListResponse {
  users: UserResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserFilterOptions {
  profile?: import('@prisma/client').$Enums.UserProfile;
  status?: import('@prisma/client').$Enums.UserStatus;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'fullName' | 'email' | 'profile';
  sortOrder?: 'asc' | 'desc';
}

export interface PasswordStrength {
  score: number;
  level: 'weak' | 'medium' | 'strong' | 'very-strong';
  message: string;
  requirements: {
    minLength: boolean;
    hasUpperCase: boolean;
    hasLowerCase: boolean;
    hasNumbers: boolean;
    hasSpecialChars: boolean;
  };
}