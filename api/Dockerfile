# Etapa de build
FROM node:18-bullseye-slim AS builder



# Instalar dependências do sistema necessárias para Prisma e healthcheck
RUN apt-get update && apt-get install -y curl libssl1.1 && rm -rf /var/lib/apt/lists/*
# Nota: libssl1.1 foi removido; no bullseye geralmente está presente. Se necessário, adicionar repositório legacy.

# Definir diretório de trabalho
WORKDIR /app

# Copiar arquivos de configuração
COPY package*.json ./
COPY tsconfig.json ./
COPY prisma ./prisma/

# Instalar dependências
RUN npm ci

# Copiar código fonte
COPY . .

# Gerar cliente Prisma
RUN npx prisma generate

# Build do TypeScript
RUN npm run build

# Etapa de produção
FROM node:18-bullseye-slim AS production

# Definir diretório de trabalho

# Definir diretório de trabalho
WORKDIR /app

# Copiar arquivos necessários da etapa de build
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma

# Expor porta
EXPOSE 3333

# Comando para iniciar a aplicação
CMD ["node", "dist/server.js"]