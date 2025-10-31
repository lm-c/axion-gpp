#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}🚀 INICIANDO GPP BACKEND - MODO DESENVOLVIMENTO${NC}"
echo -e "${BLUE}============================================${NC}"
echo

# Verificar se o arquivo .env existe
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  Arquivo .env não encontrado!${NC}"
    echo -e "${BLUE}📄 Criando arquivo .env a partir do exemplo...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✅ Arquivo .env criado com sucesso!${NC}"
    echo -e "${YELLOW}📝 Por favor, revise as configurações no arquivo .env${NC}"
    echo
fi

# Verificar se node_modules existe
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}📦 Instalando dependências...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Erro ao instalar dependências!${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Dependências instaladas com sucesso!${NC}"
    echo
fi

# Verificar se o Prisma Client está gerado
if [ ! -d "node_modules/@prisma/client" ]; then
    echo -e "${BLUE}🔧 Gerando Prisma Client...${NC}"
    npm run prisma:generate
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Erro ao gerar Prisma Client!${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Prisma Client gerado com sucesso!${NC}"
    echo
fi

# Perguntar se deseja configurar o banco de dados
echo -e "${BLUE}🗄️  Deseja configurar o banco de dados? (S/N)${NC}"
read -r setup_db

if [[ "$setup_db" =~ ^[Ss]$ ]]; then
    echo -e "${BLUE}🔧 Configurando banco de dados...${NC}"
    npm run prisma:push
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Erro ao configurar banco de dados!${NC}"
        echo -e "${YELLOW}⚠️  Certifique-se de que o MySQL está rodando no Docker${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Banco de dados configurado com sucesso!${NC}"
    echo
    
    echo -e "${BLUE}🌱 Deseja popular o banco com dados de teste? (S/N)${NC}"
    read -r seed_db
    
    if [[ "$seed_db" =~ ^[Ss]$ ]]; then
        echo -e "${BLUE}🌱 Populando banco de dados...${NC}"
        npm run prisma:seed
        if [ $? -ne 0 ]; then
            echo -e "${RED}❌ Erro ao popular banco de dados!${NC}"
            exit 1
        fi
        echo -e "${GREEN}✅ Banco de dados populado com sucesso!${NC}"
        echo
    fi
fi

# Limpar cache do npm
echo -e "${BLUE}🧹 Limpando cache do npm...${NC}"
npm cache clean --force > /dev/null 2>&1

# Iniciar o servidor
echo -e "${BLUE}🚀 Iniciando servidor de desenvolvimento...${NC}"
echo -e "${GREEN}📡 Servidor será iniciado em: http://localhost:3333${NC}"
echo -e "${GREEN}📊 Health check disponível em: http://localhost:3333/health${NC}"
echo

npm run dev

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erro ao iniciar o servidor!${NC}"
    echo
    echo -e "${YELLOW}🔍 Possíveis soluções:${NC}"
    echo -e "${YELLOW}   - Verifique se o MySQL está rodando no Docker${NC}"
    echo -e "${YELLOW}   - Verifique as configurações no arquivo .env${NC}"
    echo -e "${YELLOW}   - Verifique se a porta 3333 está disponível${NC}"
    echo -e "${YELLOW}   - Tente executar: npm install${NC}"
    echo
    exit 1
fi

e