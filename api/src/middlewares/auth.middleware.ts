import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../types/auth.types';

const prisma = new PrismaClient();

/**
 * Middleware de autenticação JWT
 * Valida o token e adiciona o usuário ao request
 */
export const authenticateToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        error: 'Token de autenticação não fornecido',
        code: 'NO_TOKEN'
      });
      return;
    }

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Buscar usuário no banco
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        login: true,
        email: true,
        profile: true,
        status: true,
        accountValidityDate: true
      }
    });

    if (!user) {
      res.status(401).json({
        error: 'Usuário não encontrado',
        code: 'USER_NOT_FOUND'
      });
      return;
    }

    // Verificar se usuário está ativo
    if (user.status !== 'ATIVO') {
      res.status(401).json({
        error: 'Usuário inativo',
        code: 'USER_INACTIVE'
      });
      return;
    }

    // Verificar validade da conta
    if (user.accountValidityDate && user.accountValidityDate < new Date()) {
      res.status(401).json({
        error: 'Conta expirada',
        code: 'ACCOUNT_EXPIRED'
      });
      return;
    }

    // Adicionar usuário ao request
    req.user = {
      id: user.id,
      login: user.login,
      profile: user.profile,
      email: user.email
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        error: 'Token expirado',
        code: 'TOKEN_EXPIRED'
      });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        error: 'Token inválido',
        code: 'INVALID_TOKEN'
      });
      return;
    }

    console.error('Erro na autenticação:', error);
    res.status(500).json({
      error: 'Erro interno no servidor',
      code: 'INTERNAL_ERROR'
    });
  }
};

/**
 * Middleware para verificar permissões baseadas em perfil
 */
import type { $Enums } from '@prisma/client';

export const requireProfile = (allowedProfiles: $Enums.UserProfile[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Usuário não autenticado',
        code: 'UNAUTHORIZED'
      });
      return;
    }

    const userProfile = req.user.profile;
    
    if (!allowedProfiles.includes(userProfile)) {
      res.status(403).json({
        error: 'Acesso negado. Perfil não autorizado',
        code: 'FORBIDDEN_PROFILE',
        required: allowedProfiles,
        current: userProfile
      });
      return;
    }

    next();
  };
};

/**
 * Middleware para verificar se é administrador
 */
export const requireAdmin = requireProfile(['ADMINISTRADOR'] as $Enums.UserProfile[]);

/**
 * Middleware para verificar se é administrador ou operador
 */
export const requireManagerOrAdmin = requireProfile(['ADMINISTRADOR', 'OPERADOR'] as $Enums.UserProfile[]);

/**
 * Middleware para verificar se pode gerenciar usuários
 */
export const requireUserManagement = requireProfile(['ADMINISTRADOR'] as $Enums.UserProfile[]);

/**
 * Middleware para verificar se o usuário pode acessar seus próprios dados
 */
export const requireSelfOrAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      error: 'Usuário não autenticado',
      code: 'UNAUTHORIZED'
    });
    return;
  }

  const userId = req.params.id;
  const isAdmin = req.user.profile === 'ADMINISTRADOR';
  const isSelf = req.user.id === userId;

  if (!isSelf && !isAdmin) {
    res.status(403).json({
      error: 'Acesso negado. Você só pode acessar seus próprios dados',
      code: 'FORBIDDEN_ACCESS'
    });
    return;
  }

  next();
};

/**
 * Middleware para verificar se o usuário pode editar o perfil
 */
export const requireProfileEditPermission = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      error: 'Usuário não autenticado',
      code: 'UNAUTHORIZED'
    });
    return;
  }

  const userId = req.params.id;
  const isSelf = req.user.id === userId;
  const isAdmin = req.user.profile === 'ADMINISTRADOR';

  // Usuário pode editar seu próprio perfil
  if (isSelf) {
    next();
    return;
  }

  // Administrador pode editar qualquer perfil
  if (isAdmin) {
    next();
    return;
  }

  res.status(403).json({
    error: 'Acesso negado. Você não tem permissão para editar este perfil',
    code: 'FORBIDDEN_PROFILE_EDIT'
  });
};