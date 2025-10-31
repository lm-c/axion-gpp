# Guia de Implementação do Backend GPP

## 📋 Visão Geral

Este documento descreve a implementação completa do backend do Sistema GPP (Gerenciamento de Processos e Pessoas), incluindo todas as funcionalidades, arquitetura, segurança e procedimentos de deploy.

## 🏗️ Arquitetura do Sistema

### Stack Tecnológica
- **Runtime**: Node.js 18+
- **Linguagem**: TypeScript 5.x
- **Framework**: Express.js 4.18+
- **ORM**: Prisma 5.7+
- **Banco de Dados**: MySQL 8.0+
- **Autenticação**: JWT (jsonwebtoken)
- **Hash de Senhas**: bcryptjs
- **Validação**: express-validator
- **Documentação**: JSDoc
- **Testes**: REST Client (.http files)

### Estrutura de Pastas
```
api/
├── src/
│   ├── config/          # Configurações (upload, etc)
│   ├── middlewares/     # Middlewares da aplicação
│   │   ├── auth.middleware.ts      # Autenticação JWT
│   │   ├── error.middleware.ts     # Tratamento de erros
│   │   ├── logger.middleware.ts    # Logging de requisições
│   │   ├── upload.middleware.ts    # Upload de arquivos
│   │   └── validation.middleware.ts # Validação de dados
│   ├── routes/          # Rotas da API
│   │   ├── auth.routes.ts          # Rotas de autenticação
│   │   ├── user.routes.ts          # Rotas de usuários
│   │   └── health.routes.ts        # Health checks
│   ├── services/        # Lógica de negócio
│   │   ├── auth.service.ts         # Serviço de autenticação
│   │   ├── user.service.ts         # Serviço de usuários
│   │   └── upload.service.ts       # Serviço de upload
│   ├── types/           # Tipos TypeScript
│   │   ├── auth.types.ts           # Tipos de autenticação
│   │   └── user.types.ts           # Tipos de usuário
│   ├── utils/           # Utilitários
│   │   ├── cpf.validator.ts        # Validação de CPF
│   │   └── password.validator.ts   # Validação de senhas
│   ├── scripts/         # Scripts auxiliares
│   │   └── seed.ts                 # Popular banco de dados
│   └── server.ts        # Arquivo principal
├── prisma/
│   └── schema.prisma    # Schema do banco de dados
├── uploads/             # Arquivos enviados
├── docker-compose.yml   # Orquestração de containers
├── Dockerfile          # Imagem Docker do backend
├── package.json        # Dependências e scripts
├── tsconfig.json       # Configuração TypeScript
├── test-api.http       # Testes da API
└── README.md          # Documentação
```

## 🔐 Modelo de Dados

### Tabela Users
```prisma
model User {
  id                    String        @id @default(uuid())
  fullName              String        @db.VarChar(100)
  email                 String        @unique @db.VarChar(255)
  cpf                   String        @unique @db.VarChar(11)
  phone                 String?       @db.VarChar(20)
  birthDate             DateTime?
  profilePhoto          String?       @db.Text
  login                 String        @unique @db.VarChar(50)
  password              String        @db.VarChar(255)
  profile               UserProfile   @default(OPERADOR)
  status                UserStatus    @default(ATIVO)
  accountValidityDate   DateTime?
  
  // Campos de auditoria e segurança
  createdAt             DateTime      @default(now())
  updatedAt             DateTime      @updatedAt
  lastLoginAt           DateTime?
  loginAttempts         Int           @default(0)
  lockedUntil           DateTime?
  passwordResetToken    String?       @db.Text
  passwordResetExpires  DateTime?
  
  @@index([email])
  @@index([cpf])
  @@index([login])
  @@index([status])
  @@index([profile])
}
```

### Enums
```prisma
enum UserProfile {
  ADMINISTRADOR
  OPERADOR
}

enum UserStatus {
  ATIVO
  INATIVO
}
```

## 🚀 Funcionalidades Implementadas

### 1. Autenticação e Autorização
- ✅ Login com login e senha
- ✅ JWT com access e refresh tokens
- ✅ Logout com invalidação de tokens
- ✅ Recuperação de senha por email
- ✅ Reset de senha com token seguro
- ✅ Verificação de força de senha
- ✅ Proteção contra brute force (bloqueio por tentativas)
- ✅ Perfis de usuário com permissões diferenciadas

### 2. Gerenciamento de Usuários
- ✅ CRUD completo de usuários
- ✅ Validação de CPF brasileiro
- ✅ Validação de email único
- ✅ Validação de login único
- ✅ Upload de foto de perfil (2MB max)
- ✅ Soft delete (desativação)
- ✅ Paginação e filtros avançados
- ✅ Auditoria de ações

### 3. Segurança
- ✅ Helmet.js para headers de segurança
- ✅ CORS configurado
- ✅ Rate limiting (100 req/15min)
- ✅ Validação de entrada de dados
- ✅ Hash de senhas com bcrypt
- ✅ Sanitização de dados
- ✅ Tratamento centralizado de erros
- ✅ Logging estruturado

### 4. Health Checks e Monitoramento
- ✅ Health check básico
- ✅ Readiness probe
- ✅ Liveness probe
- ✅ Verificação de dependências
- ✅ Métricas do sistema
- ✅ Uso de memória e CPU

### 5. Upload de Arquivos
- ✅ Upload de fotos de perfil
- ✅ Validação de tipos de arquivo
- ✅ Limite de tamanho (2MB)
- ✅ Armazenamento em disco
- ✅ Servindo arquivos estáticos
- ✅ Deleção de arquivos antigos

## 🔧 Configuração de Desenvolvimento

### Docker Compose (Desenvolvimento)
```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: gpp-mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: Gpp@2024#Root!Secure
      MYSQL_DATABASE: gpp_system
      MYSQL_USER: gpp_user
      MYSQL_PASSWORD: Gpp@2024#User!Secure
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./docker/mysql/init:/docker-entrypoint-initdb.d
    networks:
      - gpp-network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      timeout: 20s
      retries: 10

  backend:
    build:
      context: ./api
      dockerfile: Dockerfile
    container_name: gpp-backend
    restart: unless-stopped
    ports:
      - "3333:3333"
    environment:
      NODE_ENV: development
      DATABASE_URL: mysql://gpp_user:Gpp@2024#User!Secure@mysql:3306/gpp_system
      JWT_SECRET: Gpp@2024#JWT!SuperSecretKey@123
      JWT_REFRESH_SECRET: Gpp@2024#Refresh!SuperSecretKey@456
    volumes:
      - ./api:/app
      - /app/node_modules
      - uploads_data:/app/uploads
    depends_on:
      mysql:
        condition: service_healthy
    networks:
      - gpp-network

volumes:
  mysql_data:
  uploads_data:

networks:
  gpp-network:
    driver: bridge
```

### Scripts de Desenvolvimento
```json
{
  "scripts": {
    "build": "tsc",
    "start": "node dist/server.js",
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "dev:debug": "ts-node-dev --inspect --respawn --transpile-only src/server.ts",
    "prisma:generate": "prisma generate",
    "prisma:push": "prisma db push",
    "prisma:seed": "ts-node src/scripts/seed.ts",
    "db:setup": "npm run prisma:generate && npm run prisma:push && npm run prisma:seed",
    "db:reset": "npm run prisma:reset && npm run prisma:seed"
  }
}
```

## 🧪 Testes da API

### Usuários de Teste (Criados pelo Seed)
```
ADMINISTRADOR: login: admin      senha: admin123
OPERADOR:      login: operador   senha: operador123
INATIVO:       login: inativo    senha: inativo123
```

### Endpoints Principais

#### Autenticação
```http
### Login
POST http://localhost:3333/api/auth/login
Content-Type: application/json

{
  "login": "admin",
  "password": "admin123"
}

### Verificar Token
GET http://localhost:3333/api/auth/profile
Authorization: Bearer {{token}}
```

#### Usuários
```http
### Listar Usuários
GET http://localhost:3333/api/users?page=1&limit=10&profile=ADMINISTRADOR
Authorization: Bearer {{token}}

### Criar Usuário
POST http://localhost:3333/api/users
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "fullName": "João da Silva",
  "email": "joao@example.com",
  "cpf": "123.456.789-09",
  "phone": "(11) 98765-4321",
  "birthDate": "1990-01-15",
  "login": "joao.silva",
  "password": "Senha123!@#",
  "profile": "OPERADOR",
  "status": "ATIVO"
}

### Upload de Foto de Perfil
POST http://localhost:3333/api/users/{id}/profile-photo
Authorization: Bearer {{token}}
Content-Type: multipart/form-data

[Arquivo de imagem]
```

#### Health Checks
```http
### Health Check Básico
GET http://localhost:3333/health

### Readiness Probe
GET http://localhost:3333/health/ready

### Liveness Probe
GET http://localhost:3333/health/live

### Dependências
GET http://localhost:3333/health/dependencies

### Métricas
GET http://localhost:3333/health/metrics
```

## 🔒 Segurança Detalhada

### Autenticação JWT
```typescript
// Payload do JWT
interface JwtPayload {
  userId: string;
  login: string;
  profile: UserProfile;
  iat: number;
  exp: number;
}
```

### Middlewares de Autorização
```typescript
// Autenticação básica
authenticateToken - Verifica se o usuário está autenticado

// Permissões por perfil
requireAdmin - Apenas ADMINISTRADOR
requireManagerOrAdmin - OPERADOR ou ADMINISTRADOR
requireUserManagement - ADMINISTRADOR

// Permissões específicas
requireSelfOrAdmin - Próprio usuário ou ADMINISTRADOR
requireProfileEditPermission - Próprio usuário ou ADMINISTRADOR

### Validações
- **CPF**: Validação completa com algoritmo dos dígitos verificadores
- **Email**: Formato válido e único no sistema
- **Login**: Alfanumérico, único no sistema
- **Senha**: Mínimo 6 caracteres contendo pelo menos uma letra e um número
- **Telefone**: Formato brasileiro com máscara
- **Data**: Validação de datas válidas

## 📊 Logging e Monitoramento

### Estrutura de Logs
```
logs/
├── app-YYYY-MM-DD.log      # Logs gerais da aplicação
├── error-YYYY-MM-DD.log    # Logs de erro
├── access-YYYY-MM-DD.log   # Logs de acesso
└── audit-YYYY-MM-DD.log    # Logs de auditoria
```

### Tipos de Log
- **Request Logger**: Todas as requisições HTTP
- **Error Logger**: Erros e exceções
- **Security Logger**: Eventos de segurança (login falho, etc)
- **Audit Logger**: Ações importantes (CRUD de usuários)

## 🐳 Docker e Deploy

### Dockerfile (Otimizado)
```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force
COPY . .
RUN npm run build

# Production stage
FROM node:18-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
RUN npx prisma generate
RUN mkdir -p uploads/profiles
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs
EXPOSE 3333
CMD ["node", "dist/server.js"]
```

### Deploy com Docker Compose
```bash
# Desenvolvimento
docker-compose up -d

# Produção (com nginx e SSL)
docker-compose -f docker-compose.prod.yml up -d
```

## 🚀 Scripts de Inicialização

### Windows (start-dev.bat)
```batch
@echo off
echo 🚀 INICIANDO GPP BACKEND - MODO DESENVOLVIMENTO

REM Verificar e criar .env
if not exist .env (
    copy .env.example .env
)

REM Instalar dependências
npm install

REM Gerar Prisma Client
npm run prisma:generate

REM Configurar banco (opcional)
echo Deseja configurar o banco de dados? (S/N)
set /p setup_db=
if /i "%setup_db%"=="S" (
    npm run prisma:push
    npm run prisma:seed
)

REM Iniciar servidor
npm run dev
```

### Linux/macOS (start-dev.sh)
```bash
#!/bin/bash
echo -e "${BLUE}🚀 INICIANDO GPP BACKEND - MODO DESENVOLVIMENTO${NC}"

# Verificar e criar .env
if [ ! -f .env ]; then
    cp .env.example .env
fi

# Instalar dependências
npm install

# Gerar Prisma Client
npm run prisma:generate

# Configurar banco (opcional)
echo "Deseja configurar o banco de dados? (S/N)"
read -r setup_db
if [[ "$setup_db" =~ ^[Ss]$ ]]; then
    npm run prisma:push
    npm run prisma:seed
fi

# Iniciar servidor
npm run dev
```

## 📋 Checklist de Implementação

### Backend Completo ✅
- [x] Estrutura de projeto TypeScript
- [x] Configuração do Prisma com MySQL
- [x] Modelo de dados de usuários completo
- [x] Sistema de autenticação JWT
- [x] CRUD de usuários com validações
- [x] Upload de arquivos (fotos de perfil)
- [x] Health checks e monitoramento
- [x] Tratamento de erros centralizado
- [x] Logging estruturado
- [x] Segurança (helmet, CORS, rate limiting)
- [x] Docker e Docker Compose
- [x] Scripts de inicialização
- [x] Documentação completa
- [x] Testes da API

### Próximos Passos 📝
- [ ] Frontend React/Next.js
- [ ] Dashboard administrativo
- [ ] Relatórios e analytics
- [ ] Notificações por email
- [ ] Cache com Redis
- [ ] Testes automatizados (Jest)
- [ ] CI/CD pipeline
- [ ] Monitoramento com Prometheus/Grafana

## 🔗 Referências e Links

### Documentação Oficial
- [Express.js](https://expressjs.com/)
- [Prisma ORM](https://www.prisma.io/)
- [TypeScript](https://www.typescriptlang.org/)
- [JWT](https://jwt.io/)
- [Docker](https://docs.docker.com/)

### Padrões e Boas Práticas
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)

## 📞 Suporte e Contribuição

Para reportar bugs ou contribuir com o projeto:
1. Crie uma issue no repositório
2. Descreva o problema ou melhoria detalhadamente
3. Para contribuições, crie um fork e envie um pull request

---

**Documentação gerada em**: $(date)
**Versão do Backend**: 1.0.