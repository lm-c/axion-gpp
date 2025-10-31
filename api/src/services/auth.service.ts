import bcrypt from 'bcryptjs';
import jwt, { SignOptions, Secret } from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { LoginDTO, AuthResponse, RefreshTokenDTO, JwtPayload } from '../types/auth.types';
import { CPFValidator } from '../utils/cpf.validator';
import { PasswordValidator } from '../utils/password.validator';
import { CustomError, unauthorizedError, conflictError } from '../middlewares/error.middleware';

const prisma = new PrismaClient();

/**
 * Serviço de autenticação
 * Gerencia login, logout, tokens JWT e recuperação de senha
 */
export class AuthService {
  /**
   * Realiza login do usuário
   */
  async login(loginData: LoginDTO, ip: string, userAgent: string): Promise<AuthResponse> {
    const { login, password } = loginData;

    // Buscar usuário por login ou email
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { login: login.toLowerCase() },
          { email: login.toLowerCase() }
        ]
      }
    });

    if (!user) {
      throw unauthorizedError('Login ou senha incorretos', 'INVALID_CREDENTIALS');
    }

    // Verificar se a conta está bloqueada
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingTime = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 1000 / 60);
      throw unauthorizedError(`Conta bloqueada. Tente novamente em ${remainingTime} minutos`, 'ACCOUNT_LOCKED');
    }

    // Verificar se a conta está ativa
    if (user.status !== 'ATIVO') {
      throw unauthorizedError('Conta inativa', 'ACCOUNT_INACTIVE');
    }

    // Verificar validade da conta
    if (user.accountValidityDate && user.accountValidityDate < new Date()) {
      throw unauthorizedError('Conta expirada', 'ACCOUNT_EXPIRED');
    }

    // Verificar senha
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      // Incrementar tentativas de login
      const attempts = user.loginAttempts + 1;
      const maxAttempts = parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5');

      if (attempts >= maxAttempts) {
        // Bloquear conta por 30 minutos
        const lockTimeMinutes = parseInt(process.env.LOCK_TIME_MINUTES || '30');
        const lockedUntil = new Date(Date.now() + lockTimeMinutes * 60 * 1000);

        await prisma.user.update({
          where: { id: user.id },
          data: {
            loginAttempts: attempts,
            lockedUntil
          }
        });

        throw unauthorizedError(`Conta bloqueada por ${lockTimeMinutes} minutos devido a múltiplas tentativas falhadas`, 'ACCOUNT_LOCKED');
      } else {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            loginAttempts: attempts
          }
        });
      }

      throw unauthorizedError('Login ou senha incorretos', 'INVALID_CREDENTIALS');
    }

    // Resetar tentativas de login e atualizar último acesso
    await prisma.user.update({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date()
      }
    });

    // Gerar tokens JWT
    const tokens = this.generateTokens(user.id, user.login, user.profile);

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        login: user.login,
        profile: user.profile,
        status: user.status
      },
      tokens
    };
  }

  /**
   * Realiza logout (invalida refresh token)
   */
  async logout(refreshToken: string): Promise<void> {
    // Em uma implementação completa, você poderia manter uma blacklist de tokens
    // ou invalidar o refresh token no banco de dados
    
    // Por enquanto, apenas retornamos sucesso
    // O cliente deve remover o token do storage
  }

  /**
   * Renova tokens JWT usando refresh token
   */
  async refreshTokens(refreshData: RefreshTokenDTO): Promise<AuthResponse> {
    const { refreshToken } = refreshData;

    try {
      // Verificar refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as JwtPayload;

      // Buscar usuário
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId }
      });

      if (!user) {
        throw unauthorizedError('Usuário não encontrado', 'USER_NOT_FOUND');
      }

      // Verificar se a conta está ativa
      if (user.status !== 'ATIVO') {
        throw unauthorizedError('Conta inativa', 'ACCOUNT_INACTIVE');
      }

      // Gerar novos tokens
      const tokens = this.generateTokens(user.id, user.login, user.profile);

      return {
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          login: user.login,
          profile: user.profile,
          status: user.status
        },
        tokens
      };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw unauthorizedError('Refresh token expirado', 'REFRESH_TOKEN_EXPIRED');
      }
      
      if (error instanceof jwt.JsonWebTokenError) {
        throw unauthorizedError('Refresh token inválido', 'INVALID_REFRESH_TOKEN');
      }

      throw error;
    }
  }

  /**
   * Solicita recuperação de senha
   */
  async forgotPassword(email: string): Promise<void> {
    // Buscar usuário por email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (!user) {
      // Não revelar se o email existe ou não por segurança
      return;
    }

    // Gerar token de recuperação
    const resetToken = this.generateResetToken();
    const resetExpires = new Date(Date.now() + 3600000); // 1 hora

    // Salvar token no banco
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpires: resetExpires
      }
    });

    // Aqui você enviaria um email com o link de recuperação
    // Por enquanto, apenas logamos o token
    console.log(`Token de recuperação para ${email}: ${resetToken}`);
  }

  /**
   * Redefine senha com token de recuperação
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    // Buscar usuário com token válido
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: {
          gt: new Date()
        }
      }
    });

    if (!user) {
      throw unauthorizedError('Token de recuperação inválido ou expirado', 'INVALID_RESET_TOKEN');
    }

    // Validar força da senha
    if (!PasswordValidator.isValid(newPassword)) {
      throw validationError('Senha inválida. A senha deve ter pelo menos 6 caracteres e conter letra e número', 'WEAK_PASSWORD');
    }

    // Hash da nova senha
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);

    // Atualizar senha e limpar token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpires: null
      }
    });
  }

  /**
   * Obtém perfil do usuário autenticado
   */
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        cpf: true,
        phone: true,
        birthDate: true,
        profilePhoto: true,
        login: true,
        profile: true,
        status: true,
        accountValidityDate: true,
        createdAt: true,
        updatedAt: true,
        lastLoginAt: true
      }
    });

    if (!user) {
      throw notFoundError('Usuário não encontrado', 'USER_NOT_FOUND');
    }

    return user;
  }

  /**
   * Gera tokens JWT
   */
  private generateTokens(
    userId: string,
    login: string,
    profile: import('@prisma/client').$Enums.UserProfile
  ) {
    const payload: JwtPayload = {
      userId,
      login,
      profile
    };

    const accessSecret: Secret = process.env.JWT_SECRET!;
    const refreshSecret: Secret = process.env.JWT_REFRESH_SECRET!;
    const accessOptions: SignOptions = { expiresIn: (process.env.JWT_EXPIRES_IN as any) || '24h' };
    const refreshOptions: SignOptions = { expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN as any) || '7d' };

    const accessToken = jwt.sign(payload, accessSecret, accessOptions);
    const refreshToken = jwt.sign(payload, refreshSecret, refreshOptions);

    return {
      accessToken,
      refreshToken,
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    };
  }

  /**
   * Gera token de recuperação de senha
   */
  private generateResetToken(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15) +
           Date.now().toString(36);
  }
}

// Importar funções auxiliares
import { validationError, notFoundError } from '../middlewares/error.middleware';