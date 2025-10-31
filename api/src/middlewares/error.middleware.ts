import { Request, Response, NextFunction } from 'express';

/**
 * Interface para erros customizados da aplicação
 */
export interface AppError extends Error {
  statusCode: number;
  isOperational: boolean;
  code?: string;
}

/**
 * Classe para criar erros customizados
 */
export class CustomError extends Error implements AppError {
  statusCode: number;
  isOperational: boolean;
  code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Middleware de tratamento de erros global
 */
export const errorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Erro interno do servidor';
  let code = 'INTERNAL_ERROR';

  // Verificar se é um erro customizado
  if (err instanceof CustomError) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code || code;
  }

  // Erros de validação do Express Validator
  if (err.name === 'ValidationError' || (err as any).errors) {
    statusCode = 400;
    message = 'Erro de validação';
    code = 'VALIDATION_ERROR';
  }

  // Erro de chave única do Prisma
  if (err.message?.includes('Unique constraint failed')) {
    statusCode = 409;
    message = 'Registro duplicado';
    code = 'DUPLICATE_ENTRY';

    // Identificar qual campo causou o conflito
    if (err.message.includes('email')) {
      message = 'Email já cadastrado';
      code = 'EMAIL_EXISTS';
    } else if (err.message.includes('cpf')) {
      message = 'CPF já cadastrado';
      code = 'CPF_EXISTS';
    } else if (err.message.includes('login')) {
      message = 'Login já cadastrado';
      code = 'LOGIN_EXISTS';
    }
  }

  // Erro de registro não encontrado
  if (err.message?.includes('Record to delete does not exist') || 
      err.message?.includes('Record to update does not exist')) {
    statusCode = 404;
    message = 'Registro não encontrado';
    code = 'NOT_FOUND';
  }

  // Erro de senha incorreta
  if (err.message?.includes('Invalid password') || 
      err.message?.includes('Senha incorreta')) {
    statusCode = 401;
    message = 'Senha incorreta';
    code = 'INVALID_PASSWORD';
  }

  // Erro de token JWT
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token inválido';
    code = 'INVALID_TOKEN';
  }

  // Token expirado
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expirado';
    code = 'TOKEN_EXPIRED';
  }

  // Erro de CPF inválido
  if (err.message?.includes('CPF inválido')) {
    statusCode = 400;
    message = 'CPF inválido';
    code = 'INVALID_CPF';
  }

  // Erro de email inválido
  if (err.message?.includes('Email inválido')) {
    statusCode = 400;
    message = 'Email inválido';
    code = 'INVALID_EMAIL';
  }

  // Erro de permissão
  if (err.message?.includes('Acesso negado') || 
      err.message?.includes('Permissão')) {
    statusCode = 403;
    message = err.message;
    code = 'FORBIDDEN';
  }

  // Erro de autenticação
  if (err.message?.includes('autenticação') || 
      err.message?.includes('não autenticado')) {
    statusCode = 401;
    message = err.message;
    code = 'UNAUTHORIZED';
  }

  // Log do erro (em produção, usar um serviço de logging)
  if (process.env.NODE_ENV === 'development') {
    console.error('Erro capturado:', {
      statusCode,
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
  } else {
    // Em produção, log apenas erros importantes
    if (statusCode >= 500) {
      console.error('Erro crítico:', {
        statusCode,
        code,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
    }
  }

  // Enviar resposta de erro
  res.status(statusCode).json({
    error: message,
    code,
    timestamp: new Date().toISOString(),
    path: req.url,
    method: req.method,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

/**
 * Função auxiliar para criar erros de validação
 */
export const validationError = (message: string, code?: string): CustomError => {
  return new CustomError(message, 400, code || 'VALIDATION_ERROR');
};

/**
 * Função auxiliar para criar erros de não encontrado
 */
export const notFoundError = (message: string, code?: string): CustomError => {
  return new CustomError(message, 404, code || 'NOT_FOUND');
};

/**
 * Função auxiliar para criar erros de conflito
 */
export const conflictError = (message: string, code?: string): CustomError => {
  return new CustomError(message, 409, code || 'CONFLICT');
};

/**
 * Função auxiliar para criar erros de não autorizado
 */
export const unauthorizedError = (message: string, code?: string): CustomError => {
  return new CustomError(message, 401, code || 'UNAUTHORIZED');
};

/**
 * Função auxiliar para criar erros de proibido
 */
export const forbiddenError = (message: string, code?: string): CustomError => {
  return new CustomError(message, 403, code || 'FORBIDDEN');
};

/**
 * Função auxiliar para criar erros de servidor
 */
export const serverError = (message: string = 'Erro interno do servidor', code?: string): CustomError => {
  return new CustomError(message, 500, code || 'INTERNAL_ERROR');
};