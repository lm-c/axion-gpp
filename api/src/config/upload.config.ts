import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

// Configuração de armazenamento em memória
const memoryStorage = multer.memoryStorage();

// Configuração de armazenamento em disco (opcional)
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/temp');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Filtro de arquivos para imagens de perfil
export const profilePhotoFilter = (req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de arquivo não permitido. Apenas imagens são aceitas.'));
  }
};

// Filtro de arquivos genérico
export const genericFileFilter = (req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de arquivo não permitido.'));
  }
};

// Configurações de upload
export const uploadConfigs = {
  // Upload de foto de perfil
  profilePhoto: {
    storage: memoryStorage,
    fileFilter: profilePhotoFilter,
    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB
      files: 1
    }
  },

  // Upload de documentos
  documents: {
    storage: memoryStorage,
    fileFilter: genericFileFilter,
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB
      files: 5
    }
  },

  // Upload único pequeno
  singleSmall: {
    storage: memoryStorage,
    fileFilter: genericFileFilter,
    limits: {
      fileSize: 1 * 1024 * 1024, // 1MB
      files: 1
    }
  }
};

// Criar instâncias de upload
export const createUploadInstance = (config: keyof typeof uploadConfigs) => {
  return multer(uploadConfigs[config]);
};

// Exportar instâncias pré-configuradas
export const uploadProfilePhoto = createUploadInstance('profilePhoto');
export const uploadDocuments = createUploadInstance('documents');
export const uploadSingleSmall = createUploadInstance('singleSmall');