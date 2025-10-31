# Arquitetura Técnica - Sistema GPP (Gerenciamento de Processos e Produtos)

## 1. Visão Geral do Sistema

Sistema completo de gerenciamento empresarial com foco em controle de usuários, processos e gestão de pessoas. Arquitetura baseada em microserviços com containers Docker, preparada para ambiente de desenvolvimento Windows e produção Ubuntu Linux.

### 1.1 Objetivos
- Gerenciamento centralizado de usuários com diferentes perfis de acesso
- Sistema escalável e seguro
- Interface moderna e responsiva
- Deploy automatizado com Docker

## 2. Arquitetura do Sistema

### 2.1 Diagrama de Arquitetura

```mermaid
graph TD
    A[Usuário] --> B[Nginx Proxy Reverso]
    B --> C[Frontend Next.js]
    B --> D[Backend Node.js API]
    D --> E[Prisma ORM]
    E --> F[MySQL 8.0]
    D --> G[WebSocket Server]
    
    subgraph "Frontend Layer"
        C
    end
    
    subgraph "Backend Layer"
        D
        G
    end
    
    subgraph "Data Layer"
        E
        F
    end
    
    subgraph "Infrastructure Layer"
        B
    end
```

### 2.2 Stack Tecnológica

**Backend:**
- Node.js 18+ LTS
- TypeScript 5.x
- Prisma ORM 5.x
- MySQL 8.0+
- JWT para autenticação
- WebSockets (Socket.io)
- Express.js / Fastify

**Frontend:**
- Next.js 14+
- TypeScript
- Tailwind CSS
- React Hook Form
- Zod para validação

**Infraestrutura:**
- Docker & Docker Compose
- Nginx (Proxy Reverso + SSL)
- Volumes persistentes
- Rede Docker personalizada

## 3. Configuração do Docker

### 3.1 Docker Compose - Desenvolvimento

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: gpp-mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./mysql/init:/docker-entrypoint-initdb.d
    networks:
      - gpp-network
    command: --default-authentication-plugin=mysql_native_password

  backend:
    build:
      context: ./api
      dockerfile: Dockerfile
    container_name: gpp-backend
    restart: unless-stopped
    environment:
      NODE_ENV: development
      DATABASE_URL: mysql://${MYSQL_USER}:${MYSQL_PASSWORD}@mysql:3306/${MYSQL_DATABASE}
      JWT_SECRET: ${JWT_SECRET}
      PORT: 3333
    ports:
      - "3333:3333"
    volumes:
      - ./api:/app
      - /app/node_modules
    depends_on:
      - mysql
    networks:
      - gpp-network

  frontend:
    build:
      context: ./app
      dockerfile: Dockerfile
    container_name: gpp-frontend
    restart: unless-stopped
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3333
    ports:
      - "3000:3000"
    volumes:
      - ./app:/app
      - /app/node_modules
      - /app/.next
    depends_on:
      - backend
    networks:
      - gpp-network

  nginx:
    image: nginx:alpine
    container_name: gpp-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    networks:
      - gpp-network

volumes:
  mysql_data:
    driver: local

networks:
  gpp-network:
    driver: bridge
```

### 3.2 Variáveis de Ambiente (.env)

```bash
# MySQL Configuration
MYSQL_ROOT_PASSWORD=Gpp@2024#Root!Secure
MYSQL_DATABASE=gpp_system
MYSQL_USER=gpp_user
MYSQL_PASSWORD=Gpp@2024#User!Secure

# JWT Configuration
JWT_SECRET=Gpp@2024#JWT!SuperSecretKey@123

# Application Configuration
NODE_ENV=development
PORT=3333
```

## 4. Modelo de Dados

### 4.1 Schema Prisma - Tabela Usuários

```prisma
// schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum UserProfile {
  ADMINISTRADOR
  OPERADOR
}

enum UserStatus {
  ATIVO
  INATIVO
}

model User {
  id                    String      @id @default(uuid())
  fullName             String      @map("full_name") @db.VarChar(100)
  email                String      @unique @db.VarChar(255)
  cpf                  String      @unique @db.VarChar(14)
  phone                String?     @db.VarChar(15)
  birthDate            DateTime?   @map("birth_date") @db.Date
  profilePhoto         String?     @map("profile_photo") @db.Text
  login                String      @unique @db.VarChar(50)
  passwordHash         String      @map("password_hash") @db.VarChar(255)
  profile              UserProfile
  status               UserStatus  @default(ATIVO)
  accountValidityDate  DateTime?   @map("account_validity_date") @db.Date
  createdAt            DateTime    @default(now()) @map("created_at")
  updatedAt            DateTime    @updatedAt @map("updated_at")
  lastLoginAt          DateTime?   @map("last_login_at")
  loginAttempts        Int         @default(0) @map("login_attempts")
  lockedUntil          DateTime?   @map("locked_until")
  
  @@index([email])
  @@index([cpf])
  @@index([login])
  @@index([status])
  @@index([profile])
  @@map("users")
}
```

### 4.2 Validações de Campos

**CPF:**
- Formato: XXX.XXX.XXX-XX
- Validação de dígitos verificadores
- Único no sistema

**Email:**
- Formato padrão RFC 5322
- Único no sistema
- Validação de domínio

**Senha:**
- Mínimo 6 caracteres
- Deve conter pelo menos uma letra e um número
- Confirmação em tempo real

**Telefone:**
- Máscara brasileira: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX

## 5. Estrutura do Projeto

```
gpp-system/
├── api/                          # Backend Node.js
│   ├── src/
│   │   ├── controllers/          # Controladores REST
│   │   ├── services/            # Lógica de negócio
│   │   ├── repositories/        # Acesso a dados
│   │   ├── middlewares/         # Middlewares (auth, validation)
│   │   ├── utils/               # Utilitários
│   │   ├── validators/          # Validações específicas
│   │   ├── websocket/           # WebSocket handlers
│   │   └── types/               # Tipos TypeScript
│   ├── prisma/
│   │   └── schema.prisma        # Schema do banco
│   ├── tests/                   # Testes automatizados
│   ├── docker/
│   │   └── Dockerfile           # Imagem Docker
│   ├── .env.example             # Exemplo de variáveis
│   ├── package.json
│   └── tsconfig.json
├── app/                          # Frontend Next.js
│   ├── src/
│   │   ├── components/          # Componentes React
│   │   ├── pages/               # Páginas Next.js
│   │   ├── hooks/               # Custom hooks
│   │   ├── services/            # Serviços API
│   │   ├── utils/               # Utilitários
│   │   ├── types/               # Tipos TypeScript
│   │   └── styles/              # Estilos globais
│   ├── public/                  # Assets estáticos
│   ├── docker/
│   │   └── Dockerfile           # Imagem Docker
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── mysql/                        # Configurações MySQL
│   ├── init/                    # Scripts de inicialização
│   └── config/                  # Configurações
├── nginx/                        # Configurações Nginx
│   ├── nginx.conf               # Config principal
│   └── ssl/                     # Certificados SSL
├── docker-compose.yml           # Orquestração Docker
├── .env                         # Variáveis de ambiente
└── README.md                    # Documentação
```

## 6. API RESTful

### 6.1 Endpoints Principais

**Autenticação:**
```
POST   /api/auth/login              # Login de usuário
POST   /api/auth/logout             # Logout
POST   /api/auth/refresh            # Refresh token
GET    /api/auth/me                 # Perfil do usuário
POST   /api/auth/forgot-password    # Recuperação de senha
```

**Usuários:**
```
GET    /api/users                   # Listar usuários (paginado)
GET    /api/users/:id               # Buscar usuário por ID
POST   /api/users                   # Criar novo usuário
PUT    /api/users/:id               # Atualizar usuário
DELETE /api/users/:id               # Desativar usuário
PATCH  /api/users/:id/status        # Alterar status
PATCH  /api/users/:id/profile-photo # Atualizar foto
```

### 6.2 Exemplo de Request/Response

**Criar Usuário:**
```http
POST /api/users
Content-Type: application/json
Authorization: Bearer {jwt_token}

{
  "fullName": "João da Silva Santos",
  "email": "joao.santos@empresa.com.br",
  "cpf": "123.456.789-09",
  "phone": "(11) 98765-4321",
  "birthDate": "1990-05-15",
  "login": "joao.santos",
  "password": "Senha@123",
  "profile": "OPERADOR",
  "accountValidityDate": "2024-12-31"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "fullName": "João da Silva Santos",
    "email": "joao.santos@empresa.com.br",
    "cpf": "123.456.789-09",
    "profile": "OPERADOR",
    "status": "ATIVO",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

## 7. Segurança

### 7.1 Medidas de Segurança

**Autenticação:**
- JWT com expiração de 24h
- Refresh tokens com 7 dias
- Rate limiting por IP
- Bloqueio após 5 tentativas falhadas

**Validações:**
- Sanitização de inputs
- Validação de CPF e email
- Prevenção de SQL injection (Prisma)
- Proteção contra XSS

**Criptografia:**
- Senhas com bcrypt (salt rounds: 12)
- HTTPS em produção
- Headers de segurança (Helmet)
- CORS configurado

### 7.2 Configuração Nginx (SSL)

```nginx
server {
    listen 443 ssl http2;
    server_name seu-dominio.com.br;

    ssl_certificate /etc/nginx/ssl/certificado.crt;
    ssl_certificate_key /etc/nginx/ssl/chave.key;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    location / {
        proxy_pass http://frontend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api {
        proxy_pass http://backend:3333;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 8. Comandos de Deploy

### 8.1 Desenvolvimento (Windows)
```bash
# Iniciar todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar serviços
docker-compose down

# Recriar banco
docker-compose down -v
docker-compose up -d
```

### 8.2 Produção (Ubuntu Linux)
```bash
# Deploy inicial
sudo docker-compose -f docker-compose.prod.yml up -d

# Atualização sem downtime
sudo docker-compose -f docker-compose.prod.yml pull
sudo docker-compose -f docker-compose.prod.yml up -d --no-deps backend frontend

# Backup do banco
docker exec gpp-mysql mysqldump -u root -p gpp_system > backup_$(date +%Y%m%d_%H%M%S).sql
```

## 9. Monitoramento e Logs

### 9.1 Configuração de Logs
```yaml
# docker-compose.yml (adicionar)
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
    labels: "production_status"
    env: "LOGSPOUT_MULTILINE"
```

### 9.2 Health Checks
```dockerfile
# Dockerfile backend
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3333/health || exit 1
```

## 10. Próximos Passos

1. **Implementação Backend:**
   - Configurar Prisma e migrations
   - Implementar controllers e serviços
   - Configurar autenticação JWT
   - Implementar WebSockets

2. **Implementação Frontend:**
   - Criar páginas de autenticação
   - Implementar formulários com validação
   - Configurar upload de fotos
   - Implementar dashboard

3. **Testes:**
   - Testes unitários
   - Testes de integração
   - Testes de carga
   - Testes de segurança

4. **Deploy:**
   - Configurar CI/CD
   - Preparar ambiente de staging
   - Configurar monitoramento
   - Documentar procedimentos

---

**Senhas de Exemplo (Mudar em produção):**
- MySQL Root: `Gpp@2024#Root!Secure`
- MySQL User: `Gpp@2024#User!Secure`
- JWT Secret: `Gpp@2024#JWT!SuperSecretKey@123`