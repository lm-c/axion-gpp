import multer from 'multer';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

// Configuração de armazenamento em memória
const storage = multer.memoryStorage();

// Filtro de arquivos
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Verificar tipo MIME
  const allowedMimes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de arquivo não permitido. Apenas imagens são aceitas.'));
  }
};

// Configuração do multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB
    files: 1
  }
});

// Middleware para upload único
export const uploadSingle = (fieldName: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    upload.single(fieldName)(req, res, (error: any) => {
      if (error) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({
            error: 'Arquivo muito grande',
            message: 'O arquivo não pode exceder 2MB'
          });
          return;
        }
        
        if (error.code === 'LIMIT_FILE_COUNT') {
          res.status(400).json({
            error: 'Muitos arquivos',
            message: 'Apenas um arquivo pode ser enviado por vez'
          });
          return;
        }

        res.status(400).json({
          error: 'Erro no upload',
          message: error.message
        });
        return;
      }

      // Verificar se arquivo foi enviado
      if (!req.file) {
        res.status(400).json({
          error: 'Arquivo não enviado',
          message: 'Por favor, envie um arquivo'
        });
        return;
      }

      next();
      return;
    });
  };
};

// Middleware para upload opcional
export const uploadOptional = (fieldName: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    upload.single(fieldName)(req, res, (error: any) => {
      if (error) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({
            error: 'Arquivo muito grande',
            message: 'O arquivo não pode exceder 2MB'
          });
          return;
        }

        res.status(400).json({
          error: 'Erro no upload',
          message: error.message
        });
        return;
      }

      // Arquivo é opcional, então não verificamos se foi enviado
      next();
      return;
    });
  };
};

// Middleware para limpar arquivos em caso de erro
export const cleanupFiles = async (req: Request, res: Response, next: NextFunction) => {
  // Adicionar método de limpeza na resposta
  res.cleanupFiles = async () => {
    if (req.file) {
      // Como estamos usando memory storage, não há arquivo físico para deletar
      // O buffer será limpo pela garbage collection
      console.log('Limpando arquivo da memória');
    }
  };

  next();
};

// Declaração de tipos para Request
declare global {
  namespace Express {
    interface Request {
      file?: Express.Multer.File;
      files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
    }
  }
}

// Declaração de tipos para Response
declare global {
  namespace Express {
    interface Response {
      cleanupFiles?: () => Promise<void>;
    }
  }
}