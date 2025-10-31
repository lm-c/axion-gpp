import { Request, Response, NextFunction } from 'express';

/**
 * Middleware para log de requisições HTTP
 * Registra informações importantes sobre cada requisição
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  
  // Capturar informações da requisição
  const method = req.method;
  const url = req.url;
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('User-Agent') || 'Unknown';
  
  // Interceptar resposta para capturar status code e tempo de resposta
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    const contentLength = res.get('content-length') || 0;
    
    // Formatar log baseado no status code
    const timestamp = new Date().toISOString();
    const logData = {
      timestamp,
      method,
      url,
      statusCode,
      duration: `${duration}ms`,
      contentLength: `${contentLength} bytes`,
      ip,
      userAgent: userAgent.substring(0, 100), // Limitar tamanho
      userId: (req as any).user?.id || 'anonymous'
    };

    // Cores para terminal (apenas em desenvolvimento)
    const colors = {
      reset: '\x1b[0m',
      bright: '\x1b[1m',
      red: '\x1b[31m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      blue: '\x1b[34m',
      magenta: '\x1b[35m',
      cyan: '\x1b[36m'
    };

    // Escolher cor baseada no status code
    let color = colors.blue;
    if (statusCode >= 500) {
      color = colors.red;
    } else if (statusCode >= 400) {
      color = colors.yellow;
    } else if (statusCode >= 300) {
      color = colors.cyan;
    } else if (statusCode >= 200) {
      color = colors.green;
    }

    // Log formatado para terminal (desenvolvimento)
    if (process.env.NODE_ENV === 'development') {
      const logMessage = `${colors.bright}${color}[${timestamp}] ${method} ${url} ${statusCode} ${duration}ms${colors.reset}`;
      console.log(logMessage);
      
      // Log detalhado para erros
      if (statusCode >= 400) {
        console.log(`${colors.yellow}Detalhes:`, JSON.stringify(logData, null, 2), colors.reset);
      }
    }

    // Log em formato JSON para análise (produção)
    if (process.env.NODE_ENV === 'production') {
      console.log(JSON.stringify(logData));
    }
  });

  next();
};

/**
 * Logger para erros específicos
 */
export const errorLogger = (error: Error, req: Request, statusCode: number): void => {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    level: 'ERROR',
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack
    },
    request: {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: (req as any).user?.id || 'anonymous'
    },
    statusCode
  };

  if (process.env.NODE_ENV === 'development') {
    console.error(`[${timestamp}] ERRO: ${error.message}`);
    console.error(`Requisição: ${req.method} ${req.url}`);
    console.error(`Stack: ${error.stack}`);
  } else {
    console.error(JSON.stringify(logData));
  }
};

/**
 * Logger para eventos de segurança
 */
export const securityLogger = (event: string, details: any, req: Request): void => {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    level: 'SECURITY',
    event,
    details,
    request: {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: (req as any).user?.id || 'anonymous'
    }
  };

  // Sempre log eventos de segurança
  console.warn(`[SECURITY] ${event}:`, JSON.stringify(logData, null, 2));
};

/**
 * Logger para auditoria (ações importantes)
 */
export const auditLogger = (action: string, details: any, req: Request, resource?: string): void => {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    level: 'AUDIT',
    action,
    resource: resource || 'N/A',
    details,
    request: {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: (req as any).user?.id || 'anonymous'
    }
  };

  // Sempre log ações de auditoria
  console.info(`[AUDIT] ${action}${resource ? ` em ${resource}` : ''}:`, JSON.stringify(logData, null, 2));
};