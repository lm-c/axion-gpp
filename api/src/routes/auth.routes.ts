import express from 'express';
import { body, validationResult } from 'express-validator';
import { AuthService } from '../services/auth.service';
import { PasswordValidator } from '../utils/password.validator';
import { validationError } from '../middlewares/error.middleware';
import { auditLogger } from '../middlewares/logger.middleware';

const router = express.Router();
const authService = new AuthService();

/**
 * POST /api/auth/login
 * Realiza login do usuário
 */
router.post('/login', [
  body('login')
    .notEmpty()
    .withMessage('Login é obrigatório')
    .isLength({ min: 3, max: 50 })
    .withMessage('Login deve ter entre 3 e 50 caracteres'),
  
  body('password')
    .notEmpty()
    .withMessage('Senha é obrigatória')
    .custom((value) => {
      if (!PasswordValidator.isValid(value)) {
        throw new Error('Senha deve ter pelo menos 6 caracteres e conter letra e número');
      }
      return true;
    })
], async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    // Validar requisição
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        error: 'Erro de validação',
        code: 'VALIDATION_ERROR',
        details: errors.array()
      });
      return;
    }

    const { login, password } = req.body;
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const userAgent = req.get('User-Agent') || 'unknown';

    // Realizar login
    const result = await authService.login({ login, password }, ip, userAgent);

    // Log de auditoria
    auditLogger('USER_LOGIN', { userId: result.user.id, login: result.user.login, ip, userAgent }, req);

    res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/logout
 * Realiza logout do usuário
 */
router.post('/logout', async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const refreshToken = req.body.refreshToken;
    
    if (refreshToken) {
      await authService.logout(refreshToken);
    }

    res.json({
      success: true,
      message: 'Logout realizado com sucesso'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/refresh
 * Renova tokens JWT
 */
router.post('/refresh', [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token é obrigatório')
], async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    // Validar requisição
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        error: 'Erro de validação',
        code: 'VALIDATION_ERROR',
        details: errors.array()
      });
      return;
    }

    const { refreshToken } = req.body;
    const result = await authService.refreshTokens({ refreshToken });

    res.json({
      success: true,
      message: 'Tokens renovados com sucesso',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/forgot-password
 * Solicita recuperação de senha
 */
router.post('/forgot-password', [
  body('email')
    .notEmpty()
    .withMessage('Email é obrigatório')
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail()
], async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    // Validar requisição
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        error: 'Erro de validação',
        code: 'VALIDATION_ERROR',
        details: errors.array()
      });
      return;
    }

    const { email } = req.body;
    await authService.forgotPassword(email);

    // Não revelar se o email existe ou não por segurança
    res.json({
      success: true,
      message: 'Se o email existir, você receberá instruções para recuperar sua senha'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/reset-password
 * Redefine senha com token
 */
router.post('/reset-password', [
  body('token')
    .notEmpty()
    .withMessage('Token é obrigatório'),
  
  body('newPassword')
    .notEmpty()
    .withMessage('Nova senha é obrigatória')
    .isLength({ min: 6 })
    .withMessage('Senha deve ter pelo menos 6 caracteres')
    .custom((value) => {
      if (!PasswordValidator.isValid(value)) {
        throw new Error('Senha deve ter pelo menos 6 caracteres e conter letra e número');
      }
      return true;
    }),
  
  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirmação de senha é obrigatória')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('As senhas não coincidem');
      }
      return true;
    })
], async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    // Validar requisição
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        error: 'Erro de validação',
        code: 'VALIDATION_ERROR',
        details: errors.array()
      });
      return;
    }

    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);

    res.json({
      success: true,
      message: 'Senha redefinida com sucesso'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/me
 * Obtém perfil do usuário autenticado
 */
router.get('/me', async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    // Este endpoint precisa do middleware de autenticação
    // Vamos importá-lo e aplicar
    const { authenticateToken } = await import('../middlewares/auth.middleware');
    
    // Aplicar middleware manualmente para este endpoint
    await new Promise<void>((resolve, reject) => {
      authenticateToken(req as any, res as any, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    const authService = new AuthService();
    const profile = await authService.getProfile((req as any).user.id);

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/password-strength
 * Verifica força da senha
 */
router.post('/password-strength', [
  body('password')
    .notEmpty()
    .withMessage('Senha é obrigatória')
], (req: express.Request, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        error: 'Erro de validação',
        code: 'VALIDATION_ERROR',
        details: errors.array()
      });
      return;
    }

    const { password } = req.body;
    const strength = PasswordValidator.checkStrength(password);
    const suggestions = PasswordValidator.suggestImprovements(password);

    res.json({
      success: true,
      data: {
        strength,
        suggestions,
        isValid: PasswordValidator.isValid(password)
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'Erro ao verificar força da senha',
      code: 'INTERNAL_ERROR'
    });
  }
});

export default router;