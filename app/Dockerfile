# Frontend (Next.js) - Desenvolvimento
FROM node:22-alpine

WORKDIR /app

# Copiar manifestos e instalar dependências
COPY package*.json ./
RUN npm ci

# Copiar o restante do código
COPY . .

# Expor a porta do dev server
EXPOSE 3000

# Iniciar servidor de desenvolvimento
CMD ["npm", "run", "dev"]