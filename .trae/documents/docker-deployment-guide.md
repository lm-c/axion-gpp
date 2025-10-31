# Guia Completo de Configuração Docker e Deployment - Sistema GPP

## 1. Visão Geral da Containerização

Este guia detalha a configuração completa do ambiente Docker para o Sistema GPP, incluindo desenvolvimento local, staging e produção. O sistema utiliza containers Docker para garantir consistência entre ambientes e facilitar o deployment.

## 2. Estrutura de Containers

### Arquitetura de Containers
```mermaid
graph TB
    subgraph "Ambiente de Desenvolvimento"
        DEV[Developer Machine]
        DEV -->|Docker Compose| DC[Docker Compose]
        DC --> MYSQL_DEV[(MySQL 8.0)]
        DC --> BACKEND_DEV[Node.js Backend]
        DC --> FRONTEND_DEV[Next.js Frontend]
    end
    
    subgraph "Ambiente de Produção"
        PROD[Production Server]
        PROD -->|Kubernetes| K8S[Kubernetes Cluster]
        K8S --> MYSQL_PROD[(MySQL Cluster)]
        K8S --> BACKEND_PROD[Backend Pods]
        K8S --> FRONTEND_PROD[Frontend Pods]
        K8S --> NGINX_PROD[Nginx Ingress]
    end
```

## 3. Configurações Docker

### 3.1 Backend Dockerfile (api/Dockerfile)
```dockerfile
# Build stage - otimizado para desenvolvimento e produção
FROM node:18-alpine AS builder

# Instalar dependências do sistema para compilação
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./
COPY prisma ./prisma/

# Instalar dependências e gerar Prisma Client
RUN npm ci --only=development && \
    npx prisma generate

# Copiar código fonte
COPY . .

# Build do TypeScript
RUN npm run build

# Production stage - imagem final otimizada
FROM node:18-alpine AS production

# Instalar dependências necessárias para produção
RUN apk add --no-cache dumb-init

# Criar usuário não-root para segurança
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Copiar arquivos necessários da build stage
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Criar diretório para uploads com permissões corretas
RUN mkdir -p uploads/profiles && \
    chown -R nodejs:nodejs /app

# Mudar para usuário não-root
USER nodejs

# Expor porta
EXPOSE 3333

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3333/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) }).on('error', () => process.exit(1))"

# Comando de inicialização
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/server.js"]
```

### 3.2 Frontend Dockerfile (app/Dockerfile)
```dockerfile
# Build stage para Next.js
FROM node:18-alpine AS builder

WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar dependências
RUN npm ci --only=production

# Copiar código fonte
COPY . .

# Build do Next.js
RUN npm run build

# Production stage com Nginx
FROM nginx:alpine AS production

# Remover configuração padrão do Nginx
RUN rm -rf /etc/nginx/conf.d/default.conf

# Copiar configuração customizada
COPY nginx.conf /etc/nginx/conf.d/

# Copiar arquivos estáticos do build
COPY --from=builder /app/.next/static /usr/share/nginx/html/_next/static
COPY --from=builder /app/public /usr/share/nginx/html/public

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/health || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 3.3 Nginx Configuration (nginx.conf)
```nginx
upstream backend {
    server backend:3333;
}

server {
    listen 80;
    server_name localhost;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Frontend routes
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ @frontend;
    }
    
    location @frontend {
        rewrite ^.*$ /index.html last;
    }
    
    # API routes
    location /api {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeout settings
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }
    
    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

## 4. Docker Compose Configurations

### 4.1 Desenvolvimento (docker-compose.dev.yml)
```yaml
version: '3.8'

services:
  # MySQL Database
  mysql:
    image: mysql:8.0
    container_name: gpp-mysql-dev
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: Gpp@2024#Root!DevSecure
      MYSQL_DATABASE: gpp_dev
      MYSQL_USER: gpp_dev_user
      MYSQL_PASSWORD: Gpp@2024#DevUser!Secure
      TZ: America/Sao_Paulo
    ports:
      - "3306:3306"
    volumes:
      - mysql_dev_data:/var/lib/mysql
      - ./docker/mysql/conf.d:/etc/mysql/conf.d
      - ./docker/mysql/init:/docker-entrypoint-initdb.d
    networks:
      - gpp_dev_network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-pGpp@2024#Root!DevSecure"]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 30s
    command: --default-authentication-plugin=mysql_native_password --sql_mode=STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION

  # Backend API
  backend:
    build:
      context: ./api
      dockerfile: Dockerfile
      target: development
    container_name: gpp-backend-dev
    restart: unless-stopped
    environment:
      NODE_ENV: development
      HOST: 0.0.0.0
      PORT: 3333
      DATABASE_URL: mysql://gpp_dev_user:Gpp@2024#DevUser!Secure@mysql:3306/gpp_dev
      JWT_SECRET: Gpp@2024#JWT!DevSecretKey@123456789
      JWT_REFRESH_SECRET: Gpp@2024#JWT!DevRefreshKey@987654321
      JWT_EXPIRES_IN: 15m
      JWT_REFRESH_EXPIRES_IN: 7d
      BCRYPT_ROUNDS: 12
      MAX_LOGIN_ATTEMPTS: 5
      LOGIN_LOCKOUT_TIME: 30
      CORS_ORIGIN: http://localhost:3000
      RATE_LIMIT_WINDOW_MS: 900000
      RATE_LIMIT_MAX_REQUESTS: 100
      LOG_LEVEL: debug
      LOG_DIR: ./logs
      UPLOAD_MAX_SIZE: 2097152
      UPLOAD_ALLOWED_TYPES: jpg,jpeg,png,gif,webp
    ports:
      - "3333:3333"
    volumes:
      - ./api:/app
      - /app/node_modules
      - api_logs:/app/logs
      - uploads_dev:/app/uploads
    depends_on:
      mysql:
        condition: service_healthy
    networks:
      - gpp_dev_network
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3333/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 30s
    command: npm run dev

  # Frontend (Next.js)
  frontend:
    build:
      context: ./app
      dockerfile: Dockerfile
      target: development
    container_name: gpp-frontend-dev
    restart: unless-stopped
    environment:
      NODE_ENV: development
      NEXT_PUBLIC_API_URL: http://localhost:3333
      NEXT_PUBLIC_APP_NAME: GPP System
    ports:
      - "3000:3000"
    volumes:
      - ./app:/app
      - /app/node_modules
      - /app/.next
    depends_on:
      - backend
    networks:
      - gpp_dev_network
    command: npm run dev

  # Adminer (Database Admin)
  adminer:
    image: adminer:latest
    container_name: gpp-adminer-dev
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      ADMINER_DEFAULT_SERVER: mysql
      ADMINER_DESIGN: pepa-linha
    depends_on:
      - mysql
    networks:
      - gpp_dev_network

volumes:
  mysql_dev_data:
    driver: local
  api_logs:
    driver: local
  uploads_dev:
    driver: local

networks:
  gpp_dev_network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

### 4.2 Produção (docker-compose.prod.yml)
```yaml
version: '3.8'

services:
  # Nginx Load Balancer
  nginx:
    image: nginx:alpine
    container_name: gpp-nginx-prod
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - nginx_logs:/var/log/nginx
    depends_on:
      - frontend
      - backend
    networks:
      - gpp_prod_network
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # MySQL Primary
  mysql:
    image: mysql:8.0
    container_name: gpp-mysql-prod
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD_FILE: /run/secrets/mysql_root_password
      MYSQL_DATABASE: gpp_prod
      MYSQL_USER_FILE: /run/secrets/mysql_user
      MYSQL_PASSWORD_FILE: /run/secrets/mysql_password
      TZ: America/Sao_Paulo
    volumes:
      - mysql_prod_data:/var/lib/mysql
      - ./docker/mysql/conf.d:/etc/mysql/conf.d:ro
      - ./docker/mysql/init:/docker-entrypoint-initdb.d:ro
    secrets:
      - mysql_root_password
      - mysql_user
      - mysql_password
    networks:
      - gpp_prod_network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 30s
    command: --default-authentication-plugin=mysql_native_password --sql_mode=STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION --max_connections=200 --innodb_buffer_pool_size=1G

  # Backend API (Multiple instances)
  backend:
    build:
      context: ./api
      dockerfile: Dockerfile
      target: production
    restart: always
    deploy:
      replicas: 3
      update_config:
        parallelism: 1
        delay: 10s
        failure_action: rollback
      restart_policy:
        condition: on-failure
        delay: 5s
        max_attempts: 3
    environment:
      NODE_ENV: production
      HOST: 0.0.0.0
      PORT: 3333
      DATABASE_URL_FILE: /run/secrets/database_url
      JWT_SECRET_FILE: /run/secrets/jwt_secret
      JWT_REFRESH_SECRET_FILE: /run/secrets/jwt_refresh_secret
      BCRYPT_ROUNDS: 12
      MAX_LOGIN_ATTEMPTS: 5
      LOGIN_LOCKOUT_TIME: 30
      CORS_ORIGIN: https://gpp.system.com
      RATE_LIMIT_WINDOW_MS: 900000
      RATE_LIMIT_MAX_REQUESTS: 100
      LOG_LEVEL: info
      LOG_DIR: ./logs
    volumes:
      - api_logs:/app/logs
      - uploads_prod:/app/uploads
    secrets:
      - database_url
      - jwt_secret
      - jwt_refresh_secret
    depends_on:
      mysql:
        condition: service_healthy
    networks:
      - gpp_prod_network
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3333/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 30s

  # Frontend (Static files served by Nginx)
  frontend:
    build:
      context: ./app
      dockerfile: Dockerfile
      target: production
    restart: always
    environment:
      NODE_ENV: production
      NEXT_PUBLIC_API_URL: https://api.gpp.system.com
      NEXT_PUBLIC_APP_NAME: GPP System
    networks:
      - gpp_prod_network
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Redis (for caching and sessions)
  redis:
    image: redis:7-alpine
    container_name: gpp-redis-prod
    restart: always
    command: redis-server --appendonly yes --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redis_data:/data
    networks:
      - gpp_prod_network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 30s
      timeout: 10s
      retries: 3

secrets:
  mysql_root_password:
    file: ./secrets/mysql_root_password.txt
  mysql_user:
    file: ./secrets/mysql_user.txt
  mysql_password:
    file: ./secrets/mysql_password.txt
  database_url:
    file: ./secrets/database_url.txt
  jwt_secret:
    file: ./secrets/jwt_secret.txt
  jwt_refresh_secret:
    file: ./secrets/jwt_refresh_secret.txt

volumes:
  mysql_prod_data:
    driver: local
  api_logs:
    driver: local
  uploads_prod:
    driver: local
  nginx_logs:
    driver: local
  redis_data:
    driver: local

networks:
  gpp_prod_network:
    driver: overlay
    attachable: true
```

## 5. Scripts de Gerenciamento

### 5.1 Script de Inicialização (scripts/start-dev.sh)
```bash
#!/bin/bash

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 GPP System - Docker Development Environment${NC}"
echo -e "${BLUE}============================================${NC}"

# Verificar se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker não está instalado${NC}"
    exit 1
fi

# Verificar se Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose não está instalado${NC}"
    exit 1
fi

# Criar diretórios necessários
echo -e "${YELLOW}📁 Criando diretórios necessários...${NC}"
mkdir -p api/logs
mkdir -p api/uploads/profiles
mkdir -p app/.next
mkdir -p docker/mysql/conf.d
mkdir -p docker/mysql/init
mkdir -p nginx/conf.d
mkdir -p nginx/ssl
mkdir -p secrets

# Criar arquivos de configuração MySQL se não existirem
echo -e "${YELLOW}⚙️  Configurando MySQL...${NC}"
cat > docker/mysql/conf.d/custom.cnf << EOF
[mysqld]
default_authentication_plugin=mysql_native_password
sql_mode=STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION
max_connections=200
innodb_buffer_pool_size=256M
query_cache_size=16M
slow_query_log=1
slow_query_log_file=/var/log/mysql/slow.log
long_query_time=2
EOF

# Criar arquivo de inicialização MySQL se não existir
if [ ! -f docker/mysql/init/01-init.sql ]; then
    cat > docker/mysql/init/01-init.sql << EOF
-- Criar usuário adicional para aplicação
CREATE USER IF NOT EXISTS 'gpp_app'@'%' IDENTIFIED BY 'Gpp@2024#App!Secure';
GRANT ALL PRIVILEGES ON gpp_dev.* TO 'gpp_app'@'%';
FLUSH PRIVILEGES;
EOF
fi

# Criar arquivo .env para backend se não existir
if [ ! -f api/.env ]; then
    echo -e "${YELLOW}📝 Criando arquivo .env para backend...${NC}"
    cp api/.env.example api/.env
fi

# Criar arquivo .env.local para frontend se não existir
if [ ! -f app/.env.local ]; then
    echo -e "${YELLOW}📝 Criando arquivo .env.local para frontend...${NC}"
    cat > app/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:3333
NEXT_PUBLIC_APP_NAME=GPP System
NEXT_PUBLIC_ENVIRONMENT=development
EOF
fi

# Construir e iniciar containers
echo -e "${GREEN}🔨 Construindo e iniciando containers...${NC}"
docker-compose -f docker-compose.dev.yml build --no-cache
docker-compose -f docker-compose.dev.yml up -d

# Aguardar MySQL ficar pronto
echo -e "${YELLOW}⏳ Aguardando MySQL ficar pronto...${NC}"
sleep 30

# Executar migrações e seed
echo -e "${YELLOW}🔄 Executando migrações do Prisma...${NC}"
docker-compose -f docker-compose.dev.yml exec backend npx prisma generate
docker-compose -f docker-compose.dev.yml exec backend npx prisma db push

# Aguardar mais um pouco para garantir que tudo está pronto
sleep 10

# Executar seed de dados
echo -e "${YELLOW}🌱 Populando dados iniciais...${NC}"
docker-compose -f docker-compose.dev.yml exec backend npm run prisma:seed

# Verificar status dos containers
echo -e "${GREEN}✅ Verificando status dos containers...${NC}"
docker-compose -f docker-compose.dev.yml ps

# Mostrar informações de acesso
echo -e "${GREEN}🎉 Sistema GPP iniciado com sucesso!${NC}"
echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}Acesse o sistema:${NC}"
echo -e "🌐 Frontend: http://localhost:3000"
echo -e "🔧 Backend API: http://localhost:3333"
echo -e "🗄️  Adminer (MySQL Admin): http://localhost:8080"
echo -e "📊 Health Check: http://localhost:3333/health"
echo -e "${BLUE}============================================${NC}"
echo -e "${YELLOW}Usuários de teste:${NC}"
echo -e "👤 admin / admin123 (Administrador)"
echo -e "👤 operador / operador123 (OPERADOR)"
echo -e "${BLUE}============================================${NC}"
echo -e "${YELLOW}Comandos úteis:${NC}"
echo -e "📝 Ver logs: docker-compose -f docker-compose.dev.yml logs -f"
echo -e "🛑 Parar: docker-compose -f docker-compose.dev.yml down"
echo -e "🗑️  Limpar tudo: docker-compose -f docker-compose.dev.yml down -v --remove-orphans"
echo -e "${BLUE}============================================${NC}"
```

### 5.2 Script de Produção (scripts/deploy-prod.sh)
```bash
#!/bin/bash

# Configuração de produção
set -e

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🚀 GPP System - Production Deployment${NC}"
echo -e "${BLUE}=====================================${NC}"

# Verificar variáveis de ambiente necessárias
if [ -z "$DOMAIN" ]; then
    echo -e "${RED}❌ Variável DOMAIN não definida${NC}"
    exit 1
fi

if [ -z "$MYSQL_ROOT_PASSWORD" ]; then
    echo -e "${RED}❌ Variável MYSQL_ROOT_PASSWORD não definida${NC}"
    exit 1
fi

# Criar diretórios
echo -e "${YELLOW}📁 Criando estrutura de diretórios...${NC}"
mkdir -p secrets
mkdir -p nginx/ssl
mkdir -p logs

# Gerar secrets
echo -e "${YELLOW}🔐 Gerando secrets...${NC}"
echo -n "$MYSQL_ROOT_PASSWORD" > secrets/mysql_root_password.txt
echo -n "gpp_prod_user" > secrets/mysql_user.txt
echo -n "$(openssl rand -base64 32)" > secrets/mysql_password.txt
echo -n "mysql://gpp_prod_user:$(cat secrets/mysql_password.txt)@mysql:3306/gpp_prod" > secrets/database_url.txt
echo -n "$(openssl rand -base64 64)" > secrets/jwt_secret.txt
echo -n "$(openssl rand -base64 64)" > secrets/jwt_refresh_secret.txt

# Gerar certificado SSL auto-assinado (para testes)
if [ ! -f nginx/ssl/cert.pem ]; then
    echo -e "${YELLOW}🔒 Gerando certificado SSL...${NC}"
    openssl req -x509 -newkey rsa:4096 -keyout nginx/ssl/key.pem -out nginx/ssl/cert.pem -days 365 -nodes \
        -subj "/C=BR/ST=State/L=City/O=GPP System/CN=$DOMAIN"
fi

# Configurar Nginx para produção
echo -e "${YELLOW}⚙️  Configurando Nginx...${NC}"
cat > nginx/conf.d/gpp.conf << EOF
upstream backend {
    server backend:3333;
}

server {
    listen 80;
    server_name $DOMAIN;
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name $DOMAIN;
    
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Rate limiting
    limit_req_zone \$binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone \$binary_remote_addr zone=auth:10m rate=5r/s;
    
    location / {
        proxy_pass http://frontend:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    
    location /api {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://backend;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }
    
    location /api/auth {
        limit_req zone=auth burst=10 nodelay;
        proxy_pass http://backend;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    
    location /health {
        access_log off;
        return 200 "healthy\\n";
        add_header Content-Type text/plain;
    }
}
EOF

# Deploy com Docker Swarm
echo -e "${GREEN}🐳 Iniciando deploy com Docker Swarm...${NC}"
docker swarm init 2>/dev/null || true

# Criar secrets no Docker Swarm
echo -e "${YELLOW}🔐 Criando secrets no Docker Swarm...${NC}"
docker secret create mysql_root_password_prod secrets/mysql_root_password.txt
docker secret create mysql_user_prod secrets/mysql_user.txt
docker secret create mysql_password_prod secrets/mysql_password.txt
docker secret create database_url_prod secrets/database_url.txt
docker secret create jwt_secret_prod secrets/jwt_secret.txt
docker secret create jwt_refresh_secret_prod secrets/jwt_refresh_secret.txt

# Deploy da stack
echo -e "${GREEN}🚀 Deploy da stack de produção...${NC}"
docker stack deploy -c docker-compose.prod.yml gpp-prod

# Aguardar serviços ficarem prontos
echo -e "${YELLOW}⏳ Aguardando serviços ficarem prontos...${NC}"
sleep 60

# Verificar status
echo -e "${GREEN}✅ Verificando status do deploy...${NC}"
docker stack services gpp-prod

# Mostrar informações
echo -e "${GREEN}🎉 Deploy concluído com sucesso!${NC}"
echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}URLs de acesso:${NC}"
echo -e "🌐 Frontend: https://$DOMAIN"
echo -e "🔧 Backend API: https://$DOMAIN/api"
echo -e "📊 Health Check: https://$DOMAIN/health"
echo -e "${BLUE}=====================================${NC}"
echo -e "${YELLOW}Comandos úteis:${NC}"
echo -e "📋 Ver serviços: docker stack services gpp-prod"
echo -e "📊 Ver logs: docker service logs -f gpp-prod_backend"
echo -e "🗑️  Remover stack: docker stack rm gpp-prod"
echo -e "${BLUE}=====================================${NC}"
```

## 6. Configurações de Segurança

### 6.1 Environment Variables (.env.example)
```bash
# Database Configuration
DATABASE_URL=mysql://user:password@localhost:3306/gpp_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-minimum-32-characters
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here-minimum-32-characters
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Security Configuration
BCRYPT_ROUNDS=12
MAX_LOGIN_ATTEMPTS=5
LOGIN_LOCKOUT_TIME=30

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
CORS_CREDENTIALS=true

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging Configuration
LOG_LEVEL=info
LOG_DIR=./logs

# File Upload Configuration
UPLOAD_MAX_SIZE=2097152
UPLOAD_ALLOWED_TYPES=jpg,jpeg,png,gif,webp
UPLOAD_DESTINATION=./uploads

# Server Configuration
NODE_ENV=development
HOST=0.0.0.0
PORT=3333

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Redis Configuration (Optional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

### 6.2 Docker Secrets Management
```bash
# Create secrets directory
mkdir -p secrets

# Generate secure passwords
openssl rand -base64 32 > secrets/mysql_root_password.txt
openssl rand -base64 32 > secrets/mysql_password.txt
openssl rand -base64 64 > secrets/jwt_secret.txt
openssl rand -base64 64 > secrets/jwt_refresh_secret.txt

# Create database URL
echo -n "mysql://gpp_user:$(cat secrets/mysql_password.txt)@mysql:3306/gpp_db" > secrets/database_url.txt

# Set proper permissions
chmod 600 secrets/*.txt
```

## 7. Comandos Úteis

### 7.1 Desenvolvimento
```bash
# Start development environment
./scripts/start-dev.sh

# View logs
docker-compose -f docker-compose.dev.yml logs -f backend
docker-compose -f docker-compose.dev.yml logs -f mysql

# Stop environment
docker-compose -f docker-compose.dev.yml down

# Clean everything (volumes included)
docker-compose -f docker-compose.dev.yml down -v --remove-orphans

# Rebuild specific service
docker-compose -f docker-compose.dev.yml build backend --no-cache

# Access container shell
docker-compose -f docker-compose.dev.yml exec backend sh
docker-compose -f docker-compose.dev.yml exec mysql mysql -u root -p
```

### 7.2 Produção
```bash
# Deploy to production
DOMAIN=seu-dominio.com ./scripts/deploy-prod.sh

# View services status
docker stack services gpp-prod

# View service logs
docker service logs -f gpp-prod_backend
docker service logs -f gpp-prod_mysql

# Scale services
docker service scale gpp-prod_backend=5
docker service scale gpp-prod_frontend=3

# Update service
docker service update --image gpp-backend:latest gpp-prod_backend

# Remove stack
docker stack rm gpp-prod

# Leave swarm
docker swarm leave --force
```

### 7.3 Backup e Restore
```bash
# Backup database
docker-compose -f docker-compose.dev.yml exec mysql mysqldump -u root -p gpp_dev > backup-$(date +%Y%m%d).sql

# Restore database
docker-compose -f docker-compose.dev.yml exec -T mysql mysql -u root -p gpp_dev < backup-20240101.sql

# Backup uploads
tar -czf uploads-backup-$(date +%Y%m%d).tar.gz api/uploads/

# Restore uploads
tar -xzf uploads-backup-20240101.tar.gz -C api/
```

## 8. Monitoramento e Health Checks

### 8.1 Health Check Endpoints
```bash
# Backend health check
curl http://localhost:3333/health
curl http://localhost:3333/health/ready
curl http://localhost:3333/health/live
curl http://localhost:3333/health/dependencies

# Frontend health check
curl http://localhost:3000/health

# Nginx health check
curl http://localhost/health
```

### 8.2 Monitoring Stack (Opcional)
```yaml
# docker-compose.monitoring.yml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
      - ./monitoring/grafana/dashboards:/etc/grafana/provisioning/dashboards
      - ./monitoring/grafana/datasources:/etc/grafana/provisioning/datasources

  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.5.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  kibana:
    image: docker.elastic.co/kibana/kibana:8.5.0
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch

volumes:
  prometheus_data:
  grafana_data:
  elasticsearch_data:
```

## 9. Troubleshooting

### 9.1 Problemas Comuns

**MySQL não inicia:**
```bash
# Verificar logs
docker-compose logs mysql

# Verificar permissões
docker-compose exec mysql ls -la /var/lib/mysql

# Resetar dados se necessário (CUIDADO: perde todos os dados)
docker-compose down -v
docker-compose up -d
```

**Backend não conecta ao MySQL:**
```bash
# Verificar variáveis de ambiente
docker-compose exec backend env | grep DATABASE

# Testar conexão manual
docker-compose exec backend npx prisma db ping

# Verificar network
docker network ls
docker network inspect gpp_dev_network
```

**Frontend não acessa API:**
```bash
# Verificar CORS
docker-compose exec backend env | grep CORS

# Testar endpoint da API
curl -H "Origin: http://localhost:3000" http://localhost:3333/health

# Verificar logs do backend
docker-compose logs backend | grep -i cors
```

### 9.2 Performance Tuning

**Otimização MySQL:**
```sql
-- Executar dentro do container MySQL
SHOW VARIABLES LIKE 'max_connections';
SHOW VARIABLES LIKE 'innodb_buffer_pool_size';

-- Ajustar conforme necessário
SET GLOBAL max_connections = 500;
SET GLOBAL innodb_buffer_pool_size = 1073741824; -- 1GB
```

**Otimização Node.js:**
```bash
# Aumentar memória disponível
export NODE_OPTIONS="--max-old-space-size=4096"

# Usar cluster mode
# Adicionar ao Dockerfile: CMD ["node", "-e", "require('cluster').isMaster ? require('./dist/cluster.js') : require('./dist/server.js')"]
```

---

**Documento de Configuração Docker** - Sistema GPP  
**Versão**: 1.0.0  
**Última Atualização**: $(date)  
**Status**: ✅ Configuração Completa | 🚀 Pronto