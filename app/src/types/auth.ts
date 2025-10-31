export interface User {
  id: string;
  name: string;
  email: string;
  login: string;
  profile: 'ADMINISTRADOR' | 'OPERADOR';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}