import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface UploadOptions {
  maxSize?: number;
  allowedTypes?: string[];
  destination?: string;
}

export interface UploadResult {
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
  path: string;
  url: string;
}

export interface DeleteResult {
  success: boolean;
  message: string;
}

export class UploadService {
  private defaultOptions: UploadOptions = {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
    destination: 'uploads/profiles'
  };

  constructor(private options: UploadOptions = {}) {
    this.options = { ...this.defaultOptions, ...options };
    this.ensureUploadDirectory();
  }

  private async ensureUploadDirectory(): Promise<void> {
    try {
      const uploadPath = path.resolve(this.options.destination!);
      await fs.mkdir(uploadPath, { recursive: true });
    } catch (error) {
      console.error('Erro ao criar diretório de upload:', error);
      throw new Error('Não foi possível criar o diretório de upload');
    }
  }

  private generateFilename(originalName: string): string {
    const ext = path.extname(originalName).toLowerCase();
    const name = uuidv4();
    return `${name}${ext}`;
  }

  private validateFile(file: Express.Multer.File): void {
    // Verificar tamanho
    if (file.size > this.options.maxSize!) {
      throw new Error(`Arquivo muito grande. Tamanho máximo permitido: ${this.options.maxSize! / (1024 * 1024)}MB`);
    }

    // Verificar tipo MIME
    if (!this.options.allowedTypes!.includes(file.mimetype)) {
      throw new Error(`Tipo de arquivo não permitido. Tipos permitidos: ${this.options.allowedTypes!.join(', ')}`);
    }

    // Verificar extensão do arquivo
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    if (!allowedExtensions.includes(ext)) {
      throw new Error(`Extensão de arquivo não permitida. Extensões permitidas: ${allowedExtensions.join(', ')}`);
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<UploadResult> {
    try {
      // Validar arquivo
      this.validateFile(file);

      // Gerar nome único
      const filename = this.generateFilename(file.originalname);
      const uploadPath = path.resolve(this.options.destination!, filename);

      // Mover arquivo para o destino final
      await fs.writeFile(uploadPath, file.buffer);

      // Retornar informações do upload
      return {
        filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        path: uploadPath,
        url: `/uploads/profiles/${filename}`
      };
    } catch (error) {
      // Limpar arquivo temporário em caso de erro
      if (file.path) {
        try {
          await fs.unlink(file.path);
        } catch (unlinkError) {
          console.error('Erro ao remover arquivo temporário:', unlinkError);
        }
      }

      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Erro ao fazer upload do arquivo');
    }
  }

  async deleteFile(filename: string): Promise<DeleteResult> {
    try {
      const filePath = path.resolve(this.options.destination!, filename);

      // Verificar se o arquivo existe
      try {
        await fs.access(filePath);
      } catch {
        return {
          success: false,
          message: 'Arquivo não encontrado'
        };
      }

      // Deletar arquivo
      await fs.unlink(filePath);

      return {
        success: true,
        message: 'Arquivo deletado com sucesso'
      };
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error);
      return {
        success: false,
        message: 'Erro ao deletar arquivo'
      };
    }
  }

  async updateFile(oldFilename: string, newFile: Express.Multer.File): Promise<UploadResult> {
    try {
      // Fazer upload do novo arquivo
      const uploadResult = await this.uploadFile(newFile);

      // Deletar arquivo antigo (ignorar erro se não existir)
      await this.deleteFile(oldFilename);

      return uploadResult;
    } catch (error) {
      // Em caso de erro no upload do novo arquivo, não deletar o antigo
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Erro ao atualizar arquivo');
    }
  }

  async getFileInfo(filename: string): Promise<UploadResult | null> {
    try {
      const filePath = path.resolve(this.options.destination!, filename);
      
      // Verificar se o arquivo existe
      const stats = await fs.stat(filePath);
      
      return {
        filename,
        originalName: filename, // Não temos o nome original aqui
        size: stats.size,
        mimetype: this.getMimeType(filename),
        path: filePath,
        url: `/uploads/profiles/${filename}`
      };
    } catch {
      return null;
    }
  }

  private getMimeType(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes: { [key: string]: string } = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    };
    return mimeTypes[ext] || 'application/octet-stream';
  }

  // Método estático para criar instância com configuração padrão de perfil
  static createProfileUploadService(): UploadService {
    return new UploadService({
      maxSize: 2 * 1024 * 1024, // 2MB para fotos de perfil
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
      destination: 'uploads/profiles'
    });
  }
}

export default UploadService;