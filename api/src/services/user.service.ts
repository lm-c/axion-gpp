import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { 
  CreateUserDTO, 
  UpdateUserDTO, 
  UserResponse, 
  UserListResponse, 
  UserFilterOptions 
} from '../types/user.types';
import { CPFValidator } from '../utils/cpf.validator';
import { PasswordValidator } from '../utils/password.validator';
import UploadService from './upload.service';
import { notFoundError, conflictError, validationError } from '../middlewares/error.middleware';

const prisma = new PrismaClient();

/**
 * Serviço de usuários
 * Gerencia operações relacionadas a usuários
 */
export class UserService {
  /**
   * Lista usuários com filtros e paginação
   */
  async listUsers(filters: UserFilterOptions): Promise<UserListResponse> {
    const {
      page = 1,
      limit = 10,
      profile,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = filters;

    // Calcular offset
    const offset = (page - 1) * limit;

    // Construir where clause
    const where: any = {};

    if (profile) {
      where.profile = profile;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { login: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Buscar usuários
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          email: true,
          cpf: true,
          phone: true,
          profile: true,
          status: true,
          accountValidityDate: true,
          createdAt: true,
          lastLoginAt: true
        },
        orderBy: { [sortBy]: sortOrder },
        skip: offset,
        take: limit
      }),
      prisma.user.count({ where })
    ]);

    // Formatar CPFs
    const formattedUsers = users.map(user => ({
      ...user,
      cpf: CPFValidator.format(user.cpf),
      profile: user.profile as import('@prisma/client').$Enums.UserProfile,
      status: user.status as import('@prisma/client').$Enums.UserStatus
    }));

    return {
      users: formattedUsers as UserResponse[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  /**
   * Obtém um usuário por ID
   */
  async getUserById(id: string): Promise<UserResponse> {
    const user = await prisma.user.findUnique({
      where: { id },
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

    return {
      ...user,
      cpf: CPFValidator.format(user.cpf),
      profile: user.profile as import('@prisma/client').$Enums.UserProfile,
      status: user.status as import('@prisma/client').$Enums.UserStatus
    };
  }

  /**
   * Cria um novo usuário
   */
  async createUser(userData: CreateUserDTO): Promise<UserResponse> {
    const {
      fullName,
      email,
      cpf,
      phone,
      birthDate,
      profilePhoto,
      login,
      password,
      profile,
      accountValidityDate
    } = userData;

    // Validar CPF
    if (!CPFValidator.isValid(cpf)) {
      throw validationError('CPF inválido', 'INVALID_CPF');
    }

    // Validar senha
    if (!PasswordValidator.isValid(password)) {
      throw validationError('Senha muito fraca', 'WEAK_PASSWORD');
    }

    // Verificar se já existe usuário com este email
    const existingEmail = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (existingEmail) {
      throw conflictError('Email já cadastrado', 'EMAIL_EXISTS');
    }

    // Verificar se já existe usuário com este CPF
    const existingCpf = await prisma.user.findUnique({
      where: { cpf: CPFValidator.clean(cpf) }
    });

    if (existingCpf) {
      throw conflictError('CPF já cadastrado', 'CPF_EXISTS');
    }

    // Verificar se já existe usuário com este login
    const existingLogin = await prisma.user.findUnique({
      where: { login: login.toLowerCase() }
    });

    if (existingLogin) {
      throw conflictError('Login já cadastrado', 'LOGIN_EXISTS');
    }

    // Hash da senha
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Criar usuário
    const user = await prisma.user.create({
      data: {
        fullName,
        email: email.toLowerCase(),
        cpf: CPFValidator.clean(cpf),
        phone,
        birthDate,
        profilePhoto,
        login: login.toLowerCase(),
        passwordHash,
        profile,
        status: 'ATIVO',
        accountValidityDate
      },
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
        updatedAt: true
      }
    });

    return {
      ...user,
      cpf: CPFValidator.format(user.cpf),
      profile: user.profile as import('@prisma/client').$Enums.UserProfile,
      status: user.status as import('@prisma/client').$Enums.UserStatus
    };
  }

  /**
   * Atualiza um usuário
   */
  async updateUser(id: string, userData: UpdateUserDTO): Promise<UserResponse> {
    const {
      fullName,
      email,
      cpf,
      phone,
      birthDate,
      profilePhoto,
      profile,
      status,
      accountValidityDate
    } = userData;

    // Verificar se usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      throw notFoundError('Usuário não encontrado', 'USER_NOT_FOUND');
    }

    // Validar CPF se fornecido
    if (cpf && !CPFValidator.isValid(cpf)) {
      throw validationError('CPF inválido', 'INVALID_CPF');
    }

    // Verificar email único se fornecido
    if (email && email.toLowerCase() !== existingUser.email) {
      const existingEmail = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });

      if (existingEmail) {
        throw conflictError('Email já cadastrado', 'EMAIL_EXISTS');
      }
    }

    // Verificar CPF único se fornecido
    if (cpf) {
      const cleanCpf = CPFValidator.clean(cpf);
      if (cleanCpf !== existingUser.cpf) {
        const existingCpf = await prisma.user.findUnique({
          where: { cpf: cleanCpf }
        });

        if (existingCpf) {
          throw conflictError('CPF já cadastrado', 'CPF_EXISTS');
        }
      }
    }

    // Preparar dados para atualização
    const updateData: any = {};

    if (fullName !== undefined) updateData.fullName = fullName;
    if (email !== undefined) updateData.email = email.toLowerCase();
    if (cpf !== undefined) updateData.cpf = CPFValidator.clean(cpf);
    if (phone !== undefined) updateData.phone = phone;
    if (birthDate !== undefined) updateData.birthDate = birthDate;
    if (profilePhoto !== undefined) updateData.profilePhoto = profilePhoto;
    if (profile !== undefined) updateData.profile = profile;
    if (status !== undefined) updateData.status = status;
    if (accountValidityDate !== undefined) updateData.accountValidityDate = accountValidityDate;

    // Atualizar usuário
    const user = await prisma.user.update({
      where: { id },
      data: updateData,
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

    return {
      ...user,
      cpf: CPFValidator.format(user.cpf),
      profile: user.profile as import('@prisma/client').$Enums.UserProfile,
      status: user.status as import('@prisma/client').$Enums.UserStatus
    };
  }

  /**
   * Atualiza status de um usuário
   */
  async updateUserStatus(id: string, status: 'ATIVO' | 'INATIVO'): Promise<UserResponse> {
    // Verificar se usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      throw notFoundError('Usuário não encontrado', 'USER_NOT_FOUND');
    }

    // Atualizar status
    const user = await prisma.user.update({
      where: { id },
      data: { status },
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

    return {
      ...user,
      cpf: CPFValidator.format(user.cpf),
      profile: user.profile as import('@prisma/client').$Enums.UserProfile,
      status: user.status as import('@prisma/client').$Enums.UserStatus
    };
  }

  /**
   * Atualiza foto de perfil
   */
  async updateProfilePhoto(id: string, profilePhoto?: string): Promise<UserResponse> {
    // Verificar se usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      throw notFoundError('Usuário não encontrado', 'USER_NOT_FOUND');
    }

    // Atualizar foto de perfil
    const user = await prisma.user.update({
      where: { id },
      data: { profilePhoto },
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

    return {
      ...user,
      cpf: CPFValidator.format(user.cpf)
    };
  }

  /**
   * Desativa um usuário (soft delete)
   */
  async deactivateUser(id: string): Promise<void> {
    // Verificar se usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      throw notFoundError('Usuário não encontrado', 'USER_NOT_FOUND');
    }

    // Desativar usuário (mudar status para INATIVO)
    await prisma.user.update({
      where: { id },
      data: { status: 'INATIVO' }
    });
  }

  /**
   * Atualizar foto de perfil do usuário
   */
  async updateProfilePhotoWithFile(userId: string, file: Express.Multer.File): Promise<UserResponse> {
    try {
      // Verificar se o usuário existe
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        throw notFoundError('Usuário não encontrado', 'USER_NOT_FOUND');
      }

      // Criar serviço de upload
      const uploadService = UploadService.createProfileUploadService();

      // Se já existe uma foto de perfil, deletar a anterior
      if (user.profilePhoto) {
        const oldFilename = user.profilePhoto.split('/').pop();
        if (oldFilename) {
          await uploadService.deleteFile(oldFilename);
        }
      }

      // Fazer upload da nova foto
      const uploadResult = await uploadService.uploadFile(file);

      // Atualizar usuário com a nova foto
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          profilePhoto: uploadResult.url,
          updatedAt: new Date()
        },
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

      return {
        ...updatedUser,
        cpf: CPFValidator.format(updatedUser.cpf),
        profile: updatedUser.profile as import('@prisma/client').$Enums.UserProfile,
        status: updatedUser.status as import('@prisma/client').$Enums.UserStatus
      };
    } catch (error) {
      // Se ocorrer erro, garantir que o arquivo não fique órfão
      if (file) {
        const uploadService = UploadService.createProfileUploadService();
        try {
          const uploadResult = await uploadService.uploadFile(file);
          await uploadService.deleteFile(uploadResult.filename);
        } catch (cleanupError) {
          console.error('Erro ao limpar arquivo após falha:', cleanupError);
        }
      }

      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Erro ao atualizar foto de perfil');
    }
  }

  /**
   * Deletar foto de perfil do usuário
   */
  async deleteProfilePhoto(userId: string): Promise<UserResponse> {
    try {
      // Verificar se o usuário existe
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        throw notFoundError('Usuário não encontrado', 'USER_NOT_FOUND');
      }

      if (!user.profilePhoto) {
        throw validationError('Usuário não possui foto de perfil', 'NO_PROFILE_PHOTO');
      }

      // Deletar arquivo físico
      const uploadService = UploadService.createProfileUploadService();
      const filename = user.profilePhoto.split('/').pop();
      if (filename) {
        await uploadService.deleteFile(filename);
      }

      // Atualizar usuário removendo a referência da foto
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          profilePhoto: null,
          updatedAt: new Date()
        },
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

      return {
        ...updatedUser,
        cpf: CPFValidator.format(updatedUser.cpf),
        profile: updatedUser.profile as import('@prisma/client').$Enums.UserProfile,
        status: updatedUser.status as import('@prisma/client').$Enums.UserStatus
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Erro ao deletar foto de perfil');
    }
  }
}