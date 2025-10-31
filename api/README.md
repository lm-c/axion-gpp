# GPP Backend API

API RESTful para o Sistema de Gerenciamento de Processos e Produtos (GPP) construída com Node.js, TypeScript, Prisma e MySQL.

## 🚀 Tecnologias Utilizadas

- **Node.js** 18+ - Runtime JavaScript
- **TypeScript** - Superset de JavaScript com tipagem estática
- **Express.js** - Framework web
- **Prisma ORM** - Mapeamento objeto-relacional
- **MySQL 8.0+** - Banco de dados relacional
- **JWT** - Autenticação e autorização
- **bcryptjs** - Hash de senhas
- **Socket.io** - Comunicação em tempo real
- **Docker** - Containerização
- **Winston** - Logging estruturado

## 📋 Pré-requisitos

- Node.js 18 ou superior
- Docker e Docker Compose
- MySQL 8.0+ (via Docker)

## 🔧 Instalação e Configuração

### 1. Clonar o repositório
```bash
git clone <url-do-repositorio>
cd axion-gpp/api
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar variáveis de ambiente
Copie o arquivo `.env.example` para `.env` e configure as variáveis:
```bash
cp .env.example .env
```

### 4. Configurar o banco de dados
```bash
# Gerar cliente Prisma
npm run prisma:generate

# Criar/Atualizar tabelas no banco
npm run prisma:push

# Popular banco com dados de teste
npm run prisma:seed
```

### 5. Iniciar o servidor
```bash
# Modo desenvolvimento
npm run dev

# Modo produção
npm run build
npm start
```

## 🐳 Docker

### Construir imagem
```bash
docker build -t gpp-backend .
```

### Executar container
```bash
docker run -p 3333:3333 --env-file .env gpp-backend
```

## 📚 Documentação da API

### Endpoints de Health Check
- `GET /health` - Status básico do servidor
- `GET /health/ready` - Verifica se o servidor está pronto
- `GET /health/live` - Verifica se o servidor está vivo
- `GET /health/dependencies` - Verifica dependências externas
- `GET /health/metrics` - Métricas detalhadas do sistema

### Autenticação
- `POST /api/auth/login` - Realizar login
- `POST /api/auth/logout` - Realizar logout
- `POST /api/auth/refresh` - Renovar token
- `POST /api/auth/forgot-password` - Recuperar senha
- `POST /api/auth/reset-password` - Redefinir senha
- `GET /api/auth/profile` - Obter perfil do usuário
- `POST /api/auth/check-password-strength` - Verificar força da senha

### Usuários
- `GET /api/users` - Listar usuários (com paginação e filtros)
- `GET /api/users/:id` - Obter detalhes de um usuário
- `POST /api/users` - Criar novo usuário
- `PUT /api/users/:id` - Atualizar usuário
- `PUT /api/users/:id/status` - Atualizar status do usuário
- `POST /api/users/:id/profile-photo` - Upload de foto de perfil
- `DELETE /api/users/:id/profile-photo` - Remover foto de perfil
- `DELETE /api/users/:id` - Desativar usuário (soft delete)

## 👥 Perfis de Usuário

- **ADMINISTRADOR** - Acesso total ao sistema
- **OPERADOR** - Execução de tarefas operacionais

## 🔐 Segurança

- Autenticação via JWT com refresh tokens
- Hash de senhas com bcrypt (salt rounds: 12)
- Rate limiting (100 requisições por IP a cada 15 minutos)
- Validação de CPF brasileiro
- Validação de senha: mínimo 6 caracteres contendo letra e número
- CORS configurado
- Helmet.js para headers de segurança
- Logging de auditoria

## 🧪 Testes

### Testes manuais com REST Client
Use o arquivo `test-api.http` com a extensão REST Client do VS Code para testar os endpoints.

### Usuários de teste criados pelo seed:
- Admin: login `admin`, senha `admin123`
- Operador: login `operador`, senha `operador123`
- Inativo: login `inativo`, senha `inativo123`

## 📁 Estrutura do Projeto

```
api/
├── src/
│   ├── config/          # Configurações
│   ├── controllers/     # Controladores (em breve)
│   ├── middlewares/     # Middlewares
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── logger.middleware.ts
│   │   ├── upload.middleware.ts
│   │   └── validation.middleware.ts
│   ├── routes/          # Rotas da API
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   └── health.routes.ts
│   ├── services/        # Lógica de negócio
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   └── upload.service.ts
│   ├── types/           # Tipos TypeScript
│   │   ├── auth.types.ts
│   │   └── user.types.ts
│   ├── utils/           # Utilitários
│   │   ├── cpf.validator.ts
│   │   └── password.validator.ts
│   ├── scripts/         # Scripts auxiliares
│   │   └── seed.ts
│   └── server.ts        # Arquivo principal
├── prisma/
│   └── schema.prisma    # Schema do banco de dados
├── uploads/             # Arquivos enviados
├── docker-compose.yml   # Configuração Docker
├── Dockerfile          # Imagem Docker
├── package.json        # Dependências e scripts
├── tsconfig.json       # Configuração TypeScript
└── test-api.http       # Testes da API
```

## 📝 Scripts Disponíveis

- `npm run dev` - Iniciar servidor em modo desenvolvimento
- `npm run build` - Compilar TypeScript
- `npm start` - Iniciar servidor em modo produção
- `npm run prisma:generate` - Gerar cliente Prisma
- `npm run prisma:push` - Criar/atualizar tabelas
- `npm run prisma:seed` - Popular banco com dados de teste
- `npm run db:setup` - Configurar banco completo (generate + push + seed)
- `npm run db:reset` - Resetar banco e popular novamente

## 🚨 Tratamento de Erros

A API utiliza um middleware global de tratamento de erros que padroniza as respostas:

```json
{
  "error": "Mensagem de erro",
  "code": "CODIGO_DO_ERRO",
  "details": "Detalhes adicionais (opcional)"
}
```

Códigos de erro comuns:
- `VALIDATION_ERROR` - Erro de validação
- `AUTHENTICATION_ERROR` - Erro de autenticação
- `AUTHORIZATION_ERROR` - Erro de autorização
- `NOT_FOUND` - Recurso não encontrado
- `CONFLICT` - Conflito de dados
- `SERVER_ERROR` - Erro interno do servidor

## 📊 Logging

O sistema utiliza Winston para logging estruturado com rotação de arquivos:

- Logs de erro: `logs/error-%DATE%.log`
- Logs de aplicação: `logs/app-%DATE%.log`
- Logs de acesso: `logs/access-%DATE%.log`
- Logs de auditoria: `logs/audit-%DATE%.log`

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença especificada no arquivo LICENSE.

## 👥 Autores

- Seu nome - [@seu_usuario](https://github.com/seu_usuario)

## 🙏 Agradecimentos

- Equipe de desenvolvimento GPP
- Comunidade open source