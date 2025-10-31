@echo off
echo ============================================
echo 🚀 INICIANDO GPP BACKEND - MODO DESENVOLVIMENTO
echo ============================================
echo.

REM Verificar se o arquivo .env existe
if not exist .env (
    echo ⚠️  Arquivo .env não encontrado!
    echo 📄 Criando arquivo .env a partir do exemplo...
    copy .env.example .env
    echo ✅ Arquivo .env criado com sucesso!
    echo 📝 Por favor, revise as configurações no arquivo .env
    echo.
)

REM Verificar se node_modules existe
if not exist node_modules (
    echo 📦 Instalando dependências...
    call npm install
    if errorlevel 1 (
        echo ❌ Erro ao instalar dependências!
        pause
        exit /b 1
    )
    echo ✅ Dependências instaladas com sucesso!
    echo.
)

REM Verificar se o Prisma Client está gerado
if not exist node_modules\@prisma\client (
    echo 🔧 Gerando Prisma Client...
    call npm run prisma:generate
    if errorlevel 1 (
        echo ❌ Erro ao gerar Prisma Client!
        pause
        exit /b 1
    )
    echo ✅ Prisma Client gerado com sucesso!
    echo.
)

REM Perguntar se deseja configurar o banco de dados
echo 🗄️  Deseja configurar o banco de dados? (S/N)
set /p setup_db=

if /i "%setup_db%"=="S" (
    echo 🔧 Configurando banco de dados...
    call npm run prisma:push
    if errorlevel 1 (
        echo ❌ Erro ao configurar banco de dados!
        echo ⚠️  Certifique-se de que o MySQL está rodando no Docker
        pause
        exit /b 1
    )
    echo ✅ Banco de dados configurado com sucesso!
    echo.
    
    echo 🌱 Deseja popular o banco com dados de teste? (S/N)
    set /p seed_db=
    
    if /i "%seed_db%"=="S" (
        echo 🌱 Populando banco de dados...
        call npm run prisma:seed
        if errorlevel 1 (
            echo ❌ Erro ao popular banco de dados!
            pause
            exit /b 1
        )
        echo ✅ Banco de dados populado com sucesso!
        echo.
    )
)

REM Iniciar o servidor
echo 🚀 Iniciando servidor de desenvolvimento...
echo 📡 Servidor será iniciado em: http://localhost:3333
echo 📊 Health check disponível em: http://localhost:3333/health
echo.

REM Limpar cache do npm
npm cache clean --force >nul 2>&1

call npm run dev

if errorlevel 1 (
    echo ❌ Erro ao iniciar o servidor!
    echo.
    echo 🔍 Possíveis soluções:
    echo    - Verifique se o MySQL está rodando no Docker
    echo    - Verifique as configurações no arquivo .env
    echo    - Verifique se a porta 3333 está disponível
    echo    - Tente executar: npm install
    echo.
    pause
    exit /b 1
)

echo ✅ Servidor iniciado com sucesso!
pause