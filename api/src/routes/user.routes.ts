import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { UserService } from '../services/user.service';
import { authenticateToken, requireUserManagement, requireSelfOrAdmin, requireProfileEditPermission } from '../middlewares/auth.middleware';
import { UserProfile } from '../types/user.types';
import { CPFValidator } from '../utils/cpf.validator';
import { PasswordValidator } from '../utils/password.validator';
import { auditLogger } from '../middlewares/logger.middleware';
import { uploadSingle, cleanupFiles } from '../middlewares/upload.middleware';

const router = express.Router();
const userService = new UserService();

// Aplicar autenticação em todas as rotas
router.use(authenticateToken);

/**
 * GET /api/users
 * Lista usuários com paginação e filtros
 */
router.get('/', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Página deve ser um número inteiro positivo'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limite deve ser entre 1 e 100'),
  
  query('profile')
    .optional()
    .isIn(Object.values(UserProfile))
    .withMessage('Perfil inválido'),
  
  query('status')
    .optional()
    .isIn(['ATIVO', 'INATIVO'])
    .withMessage('Status inválido'),
  
  query('search')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Busca deve ter entre 1 e 100 caracteres'),
  
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'fullName', 'email', 'profile'])
    .withMessage('Campo de ordenação inválido'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Ordem de ordenação inválida')
], requireUserManagement, async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

    const sortBy = (req.query.sortBy as 'createdAt' | 'fullName' | 'email' | 'profile') || 'createdAt';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';
    const filters = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
      profile: req.query.profile as UserProfile,
      status: req.query.status as 'ATIVO' | 'INATIVO',
      search: req.query.search as string,
      sortBy,
      sortOrder
    };

    const result = await userService.listUsers(filters);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/users/:id
 * Obtém detalhes de um usuário
 */
router.get('/:id', [
  param('id')
    .isUUID()
    .withMessage('ID deve ser um UUID válido')
] , requireSelfOrAdmin, async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

    const user = await userService.getUserById(req.params.id as string);

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
  return;
});

/**
 * POST /api/users
 * Cria um novo usuário
 */
router.post('/', [
  body('fullName')
    .notEmpty()
    .withMessage('Nome completo é obrigatório')
    .isLength({ min: 3, max: 100 })
    .withMessage('Nome deve ter entre 3 e 100 caracteres'),
  
  body('email')
    .notEmpty()
    .withMessage('Email é obrigatório')
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  
  body('cpf')
    .notEmpty()
    .withMessage('CPF é obrigatório')
    .custom((value) => {
      if (!CPFValidator.isValid(value)) {
        throw new Error('CPF inválido');
      }
      return true;
    }),
  
  body('phone')
    .optional()
    .matches(/^\(\d{2}\) \d{4,5}-\d{4}$/)
    .withMessage('Telefone deve estar no formato (XX) XXXXX-XXXX'),
  
  body('birthDate')
    .optional()
    .isISO8601()
    .withMessage('Data de nascimento inválida')
    .toDate(),
  
  body('login')
    .notEmpty()
    .withMessage('Login é obrigatório')
    .isAlphanumeric('pt-BR')
    .withMessage('Login deve ser alfanumérico')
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
    }),
  
  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirmação de senha é obrigatória')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('As senhas não coincidem');
      }
      return true;
    }),
  
  body('profile')
    .notEmpty()
    .withMessage('Perfil é obrigatório')
    .isIn(Object.values(UserProfile))
    .withMessage('Perfil inválido'),
  
  body('accountValidityDate')
    .optional()
    .isISO8601()
    .withMessage('Data de validade inválida')
    .toDate()
    .custom((value) => {
      if (value && new Date(value) <= new Date()) {
        throw new Error('Data de validade deve ser futura');
      }
      return true;
    })
] , requireUserManagement, async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

    const userData = req.body;
    const newUser = await userService.createUser(userData);

    // Log de auditoria
    auditLogger('USER_CREATED', { userId: newUser.id, profile: newUser.profile }, req);

    res.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso',
      data: newUser
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/users/:id
 * Atualiza um usuário
 */
router.put('/:id', [
  param('id')
    .isUUID()
    .withMessage('ID deve ser um UUID válido'),
  
  body('fullName')
    .optional()
    .isLength({ min: 3, max: 100 })
    .withMessage('Nome deve ter entre 3 e 100 caracteres'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  
  body('cpf')
    .optional()
    .custom((value) => {
      if (!CPFValidator.isValid(value)) {
        throw new Error('CPF inválido');
      }
      return true;
    }),
  
  body('phone')
    .optional()
    .matches(/^\(\d{2}\) \d{4,5}-\d{4}$/)
    .withMessage('Telefone deve estar no formato (XX) XXXXX-XXXX'),
  
  body('birthDate')
    .optional()
    .isISO8601()
    .withMessage('Data de nascimento inválida')
    .toDate(),
  
  body('profile')
    .optional()
    .isIn(Object.values(UserProfile))
    .withMessage('Perfil inválido'),
  
  body('status')
    .optional()
    .isIn(['ATIVO', 'INATIVO'])
    .withMessage('Status inválido'),
  
  body('accountValidityDate')
    .optional()
    .isISO8601()
    .withMessage('Data de validade inválida')
    .toDate()
    .custom((value) => {
      if (value && new Date(value) <= new Date()) {
        throw new Error('Data de validade deve ser futura');
      }
      return true;
    })
], requireProfileEditPermission, async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

    const userData = req.body;
    const updatedUser = await userService.updateUser(req.params.id as string, userData);

    // Log de auditoria
    auditLogger('USER_UPDATED', { userId: req.params.id, changes: Object.keys(userData) }, req);

    res.json({
      success: true,
      message: 'Usuário atualizado com sucesso',
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/users/:id/status
 * Altera status de um usuário
 */
router.patch('/:id/status', [
  param('id')
    .isUUID()
    .withMessage('ID deve ser um UUID válido'),
  
  body('status')
    .notEmpty()
    .withMessage('Status é obrigatório')
    .isIn(['ATIVO', 'INATIVO'])
    .withMessage('Status inválido')
] , requireUserManagement, async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

    const { status } = req.body;
    const updatedUser = await userService.updateUserStatus(req.params.id as string, status);

    // Log de auditoria
    auditLogger('USER_STATUS_CHANGED', { userId: req.params.id, newStatus: status }, req);

    res.json({
      success: true,
      message: `Status do usuário alterado para ${status}`,
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/users/:id/profile-photo
 * Upload de foto de perfil
 */
router.post('/:id/profile-photo',
  authenticateToken,
  requireProfileEditPermission,
  [
    param('id').isUUID().withMessage('ID inválido')
  ],
  async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

      const file = req.file;
      if (!file) {
        res.status(400).json({
          error: 'Arquivo não enviado',
          message: 'Por favor, envie uma imagem de perfil'
        });
        return;
      }

      const updatedUser = await userService.updateProfilePhotoWithFile(req.params.id as string, file);
      
      res.json({
        success: true,
        message: 'Foto de perfil atualizada com sucesso',
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/users/:id/profile-photo
 * Remover foto de perfil
 */
router.delete('/:id/profile-photo',
  authenticateToken,
  requireProfileEditPermission,
  [
    param('id').isUUID().withMessage('ID inválido')
  ],
  async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

      const updatedUser = await userService.deleteProfilePhoto(req.params.id as string);
      
    res.json({
      success: true,
      message: 'Foto de perfil removida com sucesso',
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
  return;
}
);

/**
 * PATCH /api/users/:id/profile-photo
 * Atualiza foto de perfil
 */
router.patch('/:id/profile-photo', [
  param('id')
    .isUUID()
    .withMessage('ID deve ser um UUID válido'),
  
  body('profilePhoto')
    .optional()
    .isURL()
    .withMessage('URL da foto inválida')
] , requireSelfOrAdmin, async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

    const { profilePhoto } = req.body;
    const updatedUser = await userService.updateProfilePhoto(req.params.id as string, profilePhoto);

    res.json({
      success: true,
      message: 'Foto de perfil atualizada com sucesso',
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
  return;
});

/**
 * DELETE /api/users/:id
 * Desativa um usuário (soft delete)
 */
router.delete('/:id', [
  param('id')
    .isUUID()
    .withMessage('ID deve ser um UUID válido')
], requireUserManagement, async (req: express.Request, res: express.Response, next: express.NextFunction) => {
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

    await userService.deactivateUser(req.params.id as string);

    // Log de auditoria
    auditLogger('USER_DEACTIVATED', { userId: req.params.id }, req);

    res.json({
      success: true,
      message: 'Usuário desativado com sucesso'
    });
  } catch (error) {
    next(error);
  }
});

export default router;