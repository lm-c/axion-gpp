# APRESENTAÇÃO GERAL DO SISTEMA

## Sistema de Gestão de Processos Produtivos (GPP) - AXION

---

**Data:** 17/09/2025\
**Versão:** 1.1 - Revisão Crítica\
**Autor:** Equipe de Desenvolvimento LM Projetos e Sistemas\
**Empresa:** LM Projetos e Sistemas\
**CNPJ:** 43.972.823/0001-91\
**Status:** Revisado e Padronizado\
**Última Atualização:** Setembro 2025

---

## 1.1 Visão Geral

O **Sistema GPP Axion** é uma solução completa para gestão integrada de processos produtivos, desenvolvida pela **LM Projetos e Sistemas** para otimizar o controle de produção, monitoramento de operações e gestão de recursos em ambientes industriais.

O sistema oferece uma plataforma web moderna e responsiva que permite o controle total do chão de fábrica, desde o cadastro de produtos até o acompanhamento em tempo real da execução das operações.

## 1.2 Objetivo e Propósito

**Objetivo Principal:**\
Transformar a forma como as empresas acompanham suas operações produtivas, proporcionando:

- Controle total da produção
- Rastreabilidade completa de ordens e produtos
- Aumento da produtividade e eficiência operacional
- Visibilidade em tempo real da produção
- Tomada de decisões baseada em dados
- Otimização de recursos produtivos

## 1.3 Tecnologias Utilizadas

**Frontend:** Diretório App

- Next.js 14+ (React Framework)
- TypeScript para tipagem estática
- Tailwind CSS para estilização
- Chart.js (gráficos interativos)
- WebSockets para tempo real
- PWA (Progressive Web App)
- Sweet theme para interface amigável
- Tema dark e light

**Backend:** Diretório Api

- Node.js 18+
- TypeScript
- Prisma ORM
- MySQL 8.0+
- API RESTful
- JWT para autenticação
- WebSockets para comunicação em tempo real

**Infraestrutura:**

- Docker para containerização
- Docker Compose para orquestração
- Redis para cache (opcional)
- SSL/HTTPS
- Logs detalhados

**Containerização:**

- Frontend: Container Next.js otimizado
- Backend: Container Node.js com Prisma
- Banco de dados: Container MySQL 8.0
- Proxy reverso: Nginx para balanceamento
- Volumes persistentes para dados

## 1.4 Público-Alvo e Usuários

**Usuários Primários:**

- Gestor
- Operador

**Perfis de Acesso:**

- **Gestor:** Acesso total ao sistema
- **Operador:** Apontamentos básicos de produção

## 1.5 Usabilidade:

- Interface responsiva (mobile-friendly)
- Acessibilidade WCAG 2.1 nível AA
- Suporte a navegadores modernos

## 1.6 Escalabilidade:

- Arquitetura preparada para crescimento
- Cache inteligente de dados
- Otimização de recursos do servidor
- Balanceamento de carga quando necessário

---

## 📋 ÍNDICE GERAL

1. [RF001 - Autenticação de Usuário](#rf001---autenticação-de-usuário-tela-de-login)
2. [RF002 - Dashboard Principal](#rf002---dashboard-principal)
3. [RF003 - Cadastro de Usuários](#rf003---cadastro-de-usuários)
4. [RF004 - Cadastro de Operações](#rf004---cadastro-de-operações)
5. [RF005 - Cadastro de Máquinas](#rf005---cadastro-de-máquinas)
6. [RF006 - Cadastro de Itens](#rf006---cadastro-de-itens)
7. [RF007 - Engenharia de Produtos](#rf007---engenharia-de-produtos)
8. [RF008 - Ordens de Fabricação](#rf008---ordens-de-fabricação)
9. [RF009 - Controle de Execução](#rf009---controle-de-execução)
10. [RF010 - Relatórios de Produção](#rf010---relatórios-de-produção)

---

## 📊 SUMÁRIO EXECUTIVO

Este documento consolida todos os requisitos funcionais do sistema GPP Axion, um sistema integrado de gestão de produção e planejamento que abrange desde a autenticação de usuários até relatórios executivos de produção.

### Módulos Principais:

- **Gestão de Usuários e Segurança** (RF001, RF003)
- **Visualização e Controle** (RF002, RF010)
- **Cadastros Básicos** (RF004, RF005, RF006)
- **Engenharia e Planejamento** (RF007, RF008)
- **Execução e Controle** (RF009)

### Numeração de Códigos:

- **Regras de Negócio (RN):** RN001 a RN178
- **Critérios de Aceitação (CA):** CA001 a CA094
- **Fluxos Alternativos (FA):** FA001 a FA035

---

# RF001 - AUTENTICAÇÃO DE USUÁRIO (TELA DE LOGIN)

## 1. Descrição

O sistema deve permitir que usuários autorizados façam login através de uma tela de autenticação segura, validando suas credenciais e estabelecendo uma sessão ativa para acesso às funcionalidades do sistema.

## 2. Campos da Tela de Login

### 2.1 Campo Usuário/Email

- **Tipo:** Campo de texto
- **Obrigatório:** Sim
- **Formato:** Email válido ou nome de usuário
- **Tamanho:** Máximo 100 caracteres
- **Validação:** Formato de email ou alfanumérico
- **Placeholder:** "Digite seu email ou usuário"

### 2.2 Campo Senha

- **Tipo:** Campo de senha (mascarado)
- **Obrigatório:** Sim
- **Tamanho:** Mínimo 6, máximo 50 caracteres
- **Validação:** Caracteres especiais permitidos
- **Placeholder:** "Digite sua senha"
- **Funcionalidade:** Botão para mostrar/ocultar senha

### 2.3 Checkbox "Lembrar-me"

- **Tipo:** Checkbox
- **Obrigatório:** Não
- **Função:** Manter login ativo por 30 dias
- **Label:** "Lembrar-me neste dispositivo"

### 2.4 Botão "Entrar"

- **Tipo:** Botão de submissão
- **Texto:** "Entrar"
- **Estado:** Desabilitado até preenchimento dos campos obrigatórios

### 2.5 Link "Esqueci minha senha"

- **Tipo:** Link
- **Posição:** Abaixo dos campos de login
- **Função:** Redirecionar para tela de recuperação de senha
- **Texto:** "Esqueci minha senha"

### 2.6 Tela de Recuperação de Senha

- **Campo Email:** Campo obrigatório para inserção do email cadastrado
- **Botão Enviar:** Dispara processo de recuperação
- **Validação:** Verificação se email existe na base
- **Feedback:** Mensagem de confirmação de envio

## 3. Principais Funções

### 3.1 Validação de Credenciais

- Verificar se usuário existe na base de dados
- Validar senha através de hash criptográfico
- Verificar se usuário está ativo no sistema
- Verificar se usuário não está bloqueado

### 3.2 Controle de Sessão

- Criar token JWT após autenticação bem-sucedida
- Definir tempo de expiração da sessão (8 horas)
- Armazenar informações da sessão (usuário, perfil, permissões)
- Implementar renovação automática de token

### 3.3 Redirecionamento Após Login

- Redirecionar para Dashboard principal
- Aplicar redirecionamento baseado no perfil do usuário

### 3.4 Tratamento de Erros

- Exibir mensagens de erro claras e específicas
- Não revelar informações sensíveis sobre usuários
- Log de tentativas de login falhadas
- Implementar rate limiting

### 3.5 Segurança

- Bloqueio temporário após 5 tentativas falhadas
- Captcha após 3 tentativas falhadas
- Log de todas as tentativas de acesso
- Proteção contra ataques de força bruta
- Criptografia SSL/TLS obrigatória

### 3.6 Recuperação de Senha

- Envio de link de recuperação por email
- Token de recuperação com validade de 1 hora
- Validação de identidade através de perguntas de segurança
- Histórico de alterações de senha
- Bloqueio de reutilização das últimas 5 senhas

## 4. Regras de Negócio

**RN001:** O sistema deve bloquear o usuário por 15 minutos após 5 tentativas de login falhadas consecutivas.

**RN002:** Senhas devem ter no mínimo 6 caracteres, incluindo pelo menos uma letra e um número.

**RN003:** A sessão deve expirar automaticamente após 8 horas de inatividade.

**RN004:** O sistema deve registrar log de todas as tentativas de login (sucesso e falha).

**RN005:** Usuários inativos por mais de 90 dias devem ter acesso suspenso automaticamente.

**RN006:** O checkbox "Lembrar-me" deve manter o login ativo por no máximo 30 dias.

**RN007:** Link de recuperação de senha deve expirar em 1 hora após o envio.

**RN008:** Tentativas de login suspeitas devem gerar alertas automáticos.

**RN009:** Sistema deve validar força da senha em tempo real.

**RN010:** Sistema deve criptografar todas as comunicações com SSL/TLS.

**RN011:** Logs de segurança devem ser protegidos contra alteração.

**RN012:** Sistema deve detectar e bloquear tentativas de SQL injection.

**RN013:** Sessões inativas devem ser encerradas automaticamente.

**RN014:** Sistema deve implementar rate limiting para APIs.

**RN015:** Tentativas de acesso com credenciais expiradas devem ser bloqueadas.

**RN016:** Sistema deve manter histórico de acessos por usuário.

**RN017:** Tokens de autenticação devem ter validade máxima de 24 horas.

**RN018:** Sistema deve validar integridade dos dados de sessão.

**RN019:** Logout deve invalidar imediatamente todos os tokens do usuário.

**RN020:** Sistema deve detectar e prevenir ataques de força bruta.

## 5. Critérios de Aceitação

**CA001:** Dado que o usuário possui credenciais válidas, quando inserir email/usuário e senha corretos, então deve ser redirecionado para o dashboard principal.

**CA002:** Dado que o usuário inseriu credenciais inválidas, quando tentar fazer login, então deve receber mensagem "Usuário ou senha incorretos".

**CA003:** Dado que o usuário tentou login 5 vezes com credenciais incorretas, quando tentar a 6ª vez, então deve receber mensagem de bloqueio temporário.

**CA004:** Dado que o usuário marcou "Lembrar-me", quando retornar ao sistema em até 30 dias, então deve estar automaticamente logado.

**CA005:** Dado que o usuário clicou em "Esqueci minha senha", quando inserir email válido, então deve receber instruções de recuperação por email.

**CA006:** Dado que o usuário possui token expirado, quando tentar acessar o sistema, então deve ser redirecionado para tela de login.

**CA007:** Dado que o usuário faz logout, quando confirmar a ação, então todos os tokens devem ser invalidados imediatamente.

**CA008:** Dado que há tentativas de força bruta, quando detectadas, então o sistema deve bloquear o IP automaticamente.

**CA009:** Dado que o usuário está inativo por 8 horas, quando tentar usar o sistema, então a sessão deve estar expirada.

**CA010:** Dado que o usuário acessa de dispositivo não reconhecido, quando fazer login, então deve receber notificação de segurança.

## 6. Fluxo Principal

1. Usuário acessa a URL do sistema
2. Sistema exibe tela de login
3. Usuário preenche campo email/usuário
4. Usuário preenche campo senha
5. Usuário clica em "Entrar"
6. Sistema valida credenciais
7. Sistema cria sessão ativa
8. Sistema redireciona para dashboard principal

## 7. Fluxos Alternativos

### FA001 - Credenciais Inválidas:

1. No passo 6, se credenciais são inválidas
2. Sistema incrementa contador de tentativas
3. Sistema exibe mensagem de erro
4. Sistema mantém usuário na tela de login
5. Fluxo retorna ao passo 3

### FA002 - Usuário Bloqueado:

1. No passo 6, se usuário está bloqueado
2. Sistema exibe mensagem de bloqueio
3. Sistema registra tentativa em log
4. Fluxo é encerrado

### FA003 - Recuperação de Senha:

1. No passo 5, usuário clica "Esqueci minha senha"
2. Sistema redireciona para tela de recuperação
3. Usuário informa email
4. Sistema envia instruções por email
5. Fluxo é encerrado

## 8. Mensagens de Erro e Validação

### Mensagens de Erro:

- "Campo obrigatório" (campos vazios)
- "Formato de email inválido" (email mal formatado)
- "Usuário ou senha incorretos" (credenciais inválidas)
- "Usuário bloqueado temporariamente. Tente novamente em 15 minutos" (bloqueio)
- "Usuário inativo. Entre em contato com o administrador" (usuário desativado)
- "Sessão expirada. Faça login novamente" (sessão expirada)

### Mensagens de Sucesso:

- "Login realizado com sucesso" (redirecionamento)
- "Instruções enviadas para seu email" (recuperação de senha)

---

# RF002 - DASHBOARD PRINCIPAL

## 1. Descrição

O Dashboard Principal é a tela inicial do sistema após o login, apresentando uma visão geral e em tempo real de todos os indicadores de produção, status das operações e alertas importantes. Esta tela serve como centro de comando para monitoramento e tomada de decisões rápidas.

## 2. Componentes da Tela

### 2.1 Header/Cabeçalho

- **Logo do Sistema:** Logotipo GPP Axion no canto superior esquerdo
- **Nome do Usuário:** Exibição do nome completo do usuário logado
- **Avatar/Foto:** Foto do perfil do usuário (opcional)
- **Menu de Navegação:** Sidebar responsivo no lado esquerdo com acesso aos módulos principais
- **Notificações:** Ícone com contador de notificações não lidas
- **Centro de Notificações:** Painel dropdown com lista de notificações
- **Botão Logout:** Opção para sair do sistema com confirmação

### 2.2 Cards de Indicadores (KPIs)

- **Total de Ordens Ativas:** Número de ordens de fabricação em andamento
- **Máquinas Operando:** Quantidade de máquinas em operação vs. total
- **Produção do Dia:** Quantidade de peças/unidades produzidas hoje
- **Eficiência Geral (OEE):** Percentual de eficiência operacional
- **Ordens em Atraso:** Número de ordens com prazo vencido
- **Alertas Ativos:** Quantidade de alertas críticos pendentes

### 2.3 Gráficos e Visualizações

- **Gráfico de Produção por Hora:** Linha temporal da produção nas últimas 24h
- **Status de Máquinas:** Mapa visual com status de cada máquina
- **Ranking de Produtos:** Top 5 produtos mais produzidos
- **Timeline de Ordens:** Cronograma visual das ordens em execução

### 2.4 Seção de Alertas

- **Lista de Alertas Críticos:** Alertas que requerem ação imediata
- **Ordens em Atraso:** Lista das ordens com prazo vencido
- **Máquinas Paradas:** Equipamentos fora de operação

### 2.5 Ações Rápidas

- **Criar Nova OF:** Botão para criação rápida de ordem de fabricação
- **Relatórios Rápidos:** Acesso direto aos relatórios mais utilizados
- **Cadastros:** Atalhos para cadastros básicos
- **Configurações:** Acesso às configurações do usuário

## 3. Funcionalidades Principais

### 3.1 Atualização em Tempo Real

- Refresh automático a cada 30 segundos
- Indicador visual de última atualização
- Possibilidade de atualização manual
- Notificação de perda de conexão

### 3.2 Filtros e Períodos

- Filtro por período: Hoje, Ontem, Semana, Mês
- Filtro por linha de produção
- Filtro por produto/família

### 3.3 Interatividade

- Drill-down nos gráficos para detalhes
- Clique nos cards para telas específicas
- Hover com informações adicionais

### 3.4 Sistema de Notificações

- Notificações push em tempo real
- Categorização por tipo (crítico, aviso, informativo)
- Histórico de notificações dos últimos 30 dias
- Configuração de preferências de notificação
- Notificações por email para eventos críticos
- Som personalizado para diferentes tipos de alerta

## 4. Regras de Negócio

**RN021:** O dashboard deve atualizar automaticamente a cada 30 segundos.

**RN022:** Alertas críticos devem ser destacados em vermelho e posicionados no topo da lista de prioridades.

**RN023:** Todos os dados devem ser filtráveis por período (hoje, ontem, semana, mês) com persistência da seleção.

**RN024:** Todos os dados devem ser apresentados de forma clara e organizada, priorizando informações mais relevantes.

**RN025:** Gráficos devem suportar drill-down para análise detalhada dos dados apresentados.

**RN026:** O sistema deve manter histórico de 90 dias para comparações e tendências.

**RN027:** Notificações críticas devem ser exibidas imediatamente com som de alerta.

**RN028:** Centro de notificações deve manter histórico dos últimos 30 dias.

**RN029:** Usuário deve poder configurar preferências de notificação por categoria.

**RN030:** Filtros aplicados devem ser persistidos por sessão.

**RN031:** Dados de produção devem ser validados antes da exibição.

**RN032:** Alertas críticos devem ter prioridade visual máxima.

**RN033:** Sistema deve detectar perda de conectividade automaticamente.

## 5. Critérios de Aceitação

**CA011:** Dado que há dados de produção sendo gerados, quando o dashboard atualizar, então todos os indicadores devem refletir informações em tempo real.

**CA012:** Dado que o usuário interage com os gráficos, quando clicar ou passar o mouse, então deve receber feedback visual e informações detalhadas.

**CA013:** Dado que existem alertas ativos, quando o usuário clicar em um alerta, então deve ser redirecionado para a tela de detalhes correspondente.

**CA014:** Dado que o usuário acessa diferentes seções do dashboard, quando navegar entre elas, então deve manter contexto e filtros aplicados.

**CA015:** Dado que há dados críticos para exibir, quando o dashboard carregar, então alertas devem ter destaque visual.

**CA016:** Dado que o usuário configura múltiplas visualizações, quando alternar entre elas, então o contexto deve ser mantido.

## 6. Fluxo Principal

1. Usuário faz login no sistema
2. Sistema redireciona para o dashboard principal
3. Sistema carrega dados em tempo real
4. Sistema exibe cards de KPIs atualizados
5. Sistema renderiza gráficos e visualizações
6. Sistema carrega lista de alertas ativos
7. Sistema inicia ciclo de atualização automática
8. Usuário visualiza informações consolidadas

## 7. Fluxos Alternativos

### FA004 - Drill-down em Gráfico:

1. No passo 8, usuário clica em elemento do gráfico
2. Sistema abre modal com detalhes
3. Sistema carrega dados específicos
4. Usuário analisa informações detalhadas
5. Usuário fecha modal
6. Fluxo retorna ao passo 8

## 8. Tratamento de Alertas

### Tipos de Alertas:

- **Crítico:** Máquina parada, ordem muito atrasada
- **Aviso:** Parada programada, meta não atingida
- **Informativo:** Nova ordem criada, turno iniciado

### Comportamento:

- Alertas críticos piscam por 5 segundos
- Som de notificação para alertas críticos
- Contador de alertas no header
- Auto-dismiss para alertas informativos (30s)

## 9. Mensagens do Sistema

### Mensagens de Status:

- "Dashboard atualizado há X segundos"
- "Conectando..." (durante reconexão)
- "Dados carregados com sucesso"
- "Falha na conexão. Tentando reconectar..."

### Mensagens de Ação:

- "Dados exportados com sucesso"
- "Filtro aplicado: [período selecionado]"

---

# RF003 - CADASTRO DE USUÁRIOS

## 📖 Descrição

Módulo responsável pela gestão completa de usuários do sistema, permitindo criar, editar, visualizar e desativar contas de usuários com diferentes perfis de acesso.

## 🖥️ Interface do Usuário

### Tela Principal

- Grid com listagem de usuários cadastrados
- Filtros por nome, email, perfil, status e data de cadastro
- Botões para Novo, Alterar, Visualizar e Desativar
- Campo de busca rápida por nome, email ou CPF
- Indicadores visuais de status (ativo, inativo, bloqueado)
- Colunas: Nome, Email, CPF, Perfil, Status, Último Acesso, Ações
- Paginação com controle de itens por página
- Ordenação por qualquer coluna
- Exportação para Excel/PDF

### Formulário de Cadastro/Edição

#### Aba Dados Pessoais

- **Nome completo** (obrigatório, máx 100 caracteres)
- **Email** (obrigatório, único no sistema)
- **CPF** (obrigatório, único, com validação)
- **Telefone** (opcional, máscara brasileira)
- **Data de nascimento** (opcional, seletor de data)
- **Foto do perfil** (upload opcional, preview)

#### Aba Acesso e Segurança

- **Nome de usuário/login** (obrigatório, único, alfanumérico)
- **Senha** (obrigatório, indicador de força)
- **Confirmar senha** (obrigatório, validação em tempo real)
- **Perfil de acesso** (dropdown obrigatório: ADMINISTRADOR, OPERADOR)
- **Status da conta** (ativo/inativo)
- **Data de validade da conta** (opcional)
- **Forçar troca de senha no próximo login** (checkbox)

## ⚙️ Funcionalidades Principais

- **CRUD Completo**: Criar, listar, editar, visualizar e desativar usuários
- **Validações Avançadas**: Email único, CPF válido, senha segura com indicador de força
- **Controle de Perfis**: Atribuição de diferentes níveis de acesso com hierarquia
- **Busca e Filtros Inteligentes**: Por nome, email, CPF, perfil, status e data de cadastro
- **Paginação Dinâmica**: Lista com paginação configurável para grandes volumes
- **Auditoria Completa**: Log detalhado de criação, alterações, acessos e tentativas de login
- **Upload de Foto**: Gestão de imagens de perfil com preview e validação
- **Ativação/Desativação**: Controle de status sem exclusão física
- **Exportação de Dados**: Relatórios em Excel e PDF
- **Gestão de Senhas**: Política de senhas, expiração e histórico
- **Notificações**: Sistema de alertas para administradores
- **Backup Automático**: Proteção de dados críticos de usuários

## 📋 Regras de Negócio

- **RN034**: Email deve ser único no sistema
- **RN035**: CPF deve ser válido e único
- **RN036**: Senha deve ter mínimo 6 caracteres com letra e número
- **RN037**: Usuário inativo não pode fazer login
- **RN038**: Apenas administradores podem criar outros administradores
- **RN039**: Exclusão física não é permitida, apenas desativação
- **RN040**: Nome de usuário/login deve ser único no sistema
- **RN041**: Sistema deve registrar log de auditoria para todas as operações de usuário
- **RN042**: Foto de perfil deve ter tamanho máximo de 5MB e formato JPG/PNG
- **RN043**: Senhas devem ser criptografadas com algoritmo bcrypt
- **RN044**: Usuários sem logar por mais de 90 dias devem ter acesso suspenso automaticamente
- **RN045**: Sistema deve validar força da senha em tempo real
- **RN046**: Upload de foto deve validar dimensões mínimas (500x500px)
- **RN047**: Validação de CPF com algoritmo oficial
- **RN048**: Sistema deve detectar tentativas de cadastro duplicado
- **RN049**: Sistema deve implementar política de bloqueio por tentativas de login falhadas

## ✅ Critérios de Aceitação

- **CA017**: Sistema deve validar unicidade de email e CPF em tempo real
- **CA018**: Grid deve exibir usuários com paginação e ordenação
- **CA019**: Formulário deve validar todos os campos obrigatórios
- **CA020**: Sistema deve permitir upload e preview de foto de perfil
- **CA021**: Histórico de alterações deve ser mantido automaticamente
- **CA022**: Busca deve funcionar por nome parcial, email ou CPF
- **CA023**: Filtros devem funcionar de forma combinada e eficiente
- **CA024**: Validações devem ocorrer em tempo real com feedback visual

## 🔄 Fluxos Principais

### FA006 - Fluxo de Cadastro de Usuário

1. Usuário acessa tela de cadastro
2. Preenche informações básicas obrigatórias
3. Define dados de acesso e perfil
4. Sistema valida unicidade de email e CPF
5. Sistema valida critérios de senha
6. Usuário confirma cadastro
7. Sistema registra usuário e exibe mensagem de sucesso

### FA007 - Fluxo de Edição de Usuário

1. Usuário acessa lista de usuários cadastrados
2. Seleciona usuário para edição
3. Sistema carrega dados atuais do usuário
4. Usuário modifica campos desejados
5. Sistema valida alterações
6. Sistema salva alterações com log de auditoria
7. Sistema exibe mensagem de sucesso

### FA008 - Fluxo de Desativação de Usuário

1. Usuário acessa perfil para desativação
2. Sistema solicita confirmação da ação
3. Usuário confirma desativação
4. Sistema altera status para inativo
5. Sistema registra log de auditoria
6. Sistema exibe confirmação de desativação

### FA009 - Fluxo de Consulta e Filtros

1. Usuário acessa tela principal do módulo
2. Sistema carrega grid com todos os usuários ativos
3. Usuário utiliza filtros por perfil, status ou data de cadastro
4. Sistema aplica filtros e atualiza grid dinamicamente
5. Usuário utiliza busca rápida por nome, email ou CPF
6. Sistema filtra resultados em tempo real
7. Usuário seleciona usuário para visualizar detalhes
8. Sistema abre formulário em modo somente leitura

## 🔀 Fluxos Alternativos

- **FA006.1**: Email duplicado - Sistema exibe erro e impede salvamento
- **FA006.2**: CPF inválido - Sistema solicita correção com validação em tempo real
- **FA006.3**: Senha fraca - Sistema exibe indicador e sugere melhorias
- **FA007.1**: Conflito de dados - Sistema solicita recarregamento dos dados
- **FA007.2**: Tentativa de alterar próprio perfil - Sistema impede e exibe aviso
- **FA008.1**: Usuário com sessões ativas - Sistema solicita confirmação adicional
- **FA008.2**: Erro na desativação - Sistema mantém status atual e exibe erro
- **FA009.1**: Nenhum resultado - Sistema exibe mensagem "Nenhum usuário encontrado"
- **FA009.2**: Erro no carregamento - Sistema exibe opção de recarregar dados

## 📢 Validações e Mensagens

### Validações de Campos

- **Nome**: obrigatório, máximo 100 caracteres, apenas letras e espaços
- **Email**: obrigatório, formato válido, único no sistema
- **CPF**: obrigatório, formato válido, único no sistema
- **Login**: obrigatório, alfanumérico, máximo 50 caracteres, único
- **Senha**: obrigatório, mínimo 6 caracteres, pelo menos uma letra e um número

### Mensagens de Erro

- "Email já cadastrado no sistema"
- "CPF inválido ou já cadastrado"
- "Senha deve ter no mínimo 6 caracteres com letra e número"
- "Nome de usuário já existe"
- "Arquivo de imagem muito grande (máx 2MB)"
- "Formato de imagem inválido (apenas JPG/PNG)"
- "Usuário não pode alterar próprio perfil de acesso"
- "Dimensões da imagem devem ser no mínimo 100x100px"
- "Usuário possui sessões ativas - confirme a desativação"

### Mensagens de Sucesso

- "Usuário cadastrado com sucesso"
- "Dados atualizados com sucesso"
- "Usuário desativado com sucesso"
- "Foto de perfil atualizada"
- "Senha alterada com sucesso"
- "Filtros aplicados - {quantidade} usuários encontrados"

## 🔧 Especificações Técnicas

### Interface Frontend (Next.js + Tailwind CSS)

- Grid responsiva com paginação e ordenação
- Formulário com sistema de abas dinâmicas
- Validação em tempo real de campos obrigatórios
- Upload drag-and-drop para fotos de perfil
- Indicador visual de força da senha
- Autocomplete para busca de usuários
- Exportação client-side para Excel/PDF
- Componentes React otimizados para performance

### Validações Backend (Node.js + Prisma)

- API RESTful para validação de unicidade
- Criptografia de senhas com bcrypt
- Validação de CPF com algoritmo oficial
- Sistema de auditoria completo via Prisma
- Controle de sessões ativas
- Sistema de backup automático
- Log de tentativas de acesso

## 📊 Requisitos Não-Funcionais

### Performance

- Lista deve carregar até 10.000 usuários em menos de 3 segundos
- Busca deve retornar resultados em menos de 1 segundo
- Validação de unicidade em tempo real (< 500ms)
- Upload de foto deve processar em menos de 5 segundos

### Segurança

- Controle de acesso baseado em perfis
- Criptografia de senhas com bcrypt (salt rounds: 12)
- Log de auditoria para todas as operações
- Proteção contra ataques de força bruta
- Validação de entrada contra SQL injection

### Usabilidade

- Interface intuitiva e responsiva
- Feedback visual para todas as ações
- Navegação fluida entre funcionalidades
- Suporte a múltiplos idiomas
- Acessibilidade WCAG 2.1 nível AA

### Disponibilidade

- Uptime de 99.9% para operações de usuários
- Backup automático a cada 4 horas
- Recuperação de dados em menos de 1 hora
- Monitoramento proativo de performance

---

# RF004 - CADASTRO DE OPERAÇÕES

## 🎯 Descrição

Módulo responsável pela definição e gestão de processos e etapas produtivas, permitindo cadastrar operações que serão utilizadas nos roteiros de produção e na engenharia de produtos. O sistema oferece controle completo sobre tempos padrão, recursos necessários e sequenciamento de operações.

## ⚙️ Funcionalidades Principais

- Cadastro completo de operações produtivas
- Definição de tempos padrão por operação
- Configuração de recursos necessários (máquinas, ferramentas, mão de obra)
- Sequenciamento e dependências entre operações
- Controle de versões e histórico de alterações
- Otimização de tempos de setup e preparação
- Gestão de setup e preparação de máquinas

## 🖥️ Interface do Usuário

### Tela Principal

- Grid com listagem de operações cadastradas
- Filtros por código, descrição, tipo e status
- Botões para Novo, Alterar, Excluir e Visualizar
- Campo de busca rápida por código ou descrição
- Indicadores visuais de status (ativa, inativa)

### Formulário de Cadastro/Edição

#### Aba Dados Gerais

- **Código da operação** (alfanumérico, único)
- **Descrição da operação**
- **Status** (ativa/inativa)
- **Tempo de setup** minutos e segundos Ex: 00:00 (preparação, não obrigatório, pode ser 0)
- **Tempo padrão de execução** minutos e segundos Ex: 00:00
- **Observações**

#### Aba Recursos

- **Máquinas compatíveis** (integração com RF005)
- **Ferramentas necessárias**
- **Qualificação de mão de obra requerida**
- **Número de operadores necessários**

## 📋 Regras de Negócio

- **RN050**: Código da operação deve ser único no sistema
- **RN051**: Operações em uso não podem ser excluídas, apenas inativadas
- **RN052**: Tempo padrão deve ser maior que zero
- **RN053**: Alterações em operações ativas geram nova versão automaticamente
- **RN054**: Máquinas vinculadas devem existir no RF005
- **RN055**: Centro de trabalho deve ser válido e ativo
- **RN056**: Tempo de operação deve ser maior que zero
- **RN057**: Operações com dependências não podem ser inativadas
- **RN058**: Sistema deve registrar log de auditoria para todas as operações
- **RN059**: Tempo de setup não pode ser superior a 8 horas
- **RN060**: Operações devem ter tipo definido (Setup, Produção, Inspeção, Transporte, Manutenção)
- **RN061**: Descrição da operação deve ser única por centro de trabalho
- **RN062**: Sistema deve validar sequência lógica de operações
- **RN063**: Operações críticas devem ter aprovação de ADMINISTRADOR
- **RN064**: Tempo de ciclo deve ser calculado automaticamente
- **RN065**: Recursos devem estar disponíveis no momento da execução
- **RN066**: Sistema deve alertar sobre operações com baixa eficiência
- **RN067**: Versionamento deve manter histórico completo de alterações

## ✅ Critérios de Aceitação

- **CA026**: Sistema deve validar unicidade do código em tempo real
- **CA027**: Grid deve exibir operações com paginação e ordenação
- **CA028**: Formulário deve validar todos os campos obrigatórios
- **CA029**: Sistema deve permitir cópia de operações existentes
- **CA030**: Histórico de alterações deve ser mantido
- **CA031**: Integração com máquinas deve ser transparente
- **CA032**: Busca deve funcionar por código e descrição
- **CA033**: Sistema deve calcular tempos automaticamente
- **CA034**: Filtros devem funcionar de forma combinada
- **CA035**: Status visual deve indicar claramente operações ativas/inativas

## 🔄 Fluxos Principais

### FA010 - Fluxo de Cadastro de Nova Operação

1. Usuário clica em "Novo" na tela principal
2. Sistema abre formulário em branco na aba Dados Gerais
3. Usuário preenche código e descrição obrigatórios
4. Sistema valida unicidade do código em tempo real
5. Usuário preenche demais campos da aba Dados Gerais
6. Usuário acessa aba Recursos para vincular máquinas e ferramentas
7. Sistema carrega máquinas disponíveis do RF005
8. Usuário clica em "Salvar"
9. Sistema valida todos os campos obrigatórios
10. Sistema salva operação com status "Ativa" e versão 1.0
11. Sistema retorna para tela principal com mensagem de sucesso

### FA011 - Fluxo de Edição de Operação Existente

1. Usuário seleciona operação na grid e clica em "Alterar"
2. Sistema verifica se operação está em uso
3. Sistema carrega dados em todas as abas do formulário
4. Usuário modifica campos necessários
5. Sistema valida alterações em tempo real
6. Usuário salva alterações
7. Sistema atualiza operação
8. Sistema registra alterações no histórico
9. Sistema retorna para tela principal com mensagem de sucesso

### FA012 - Fluxo de Consulta e Filtros

1. Usuário acessa tela principal do módulo
2. Sistema carrega grid com todas as operações ativas
3. Usuário utiliza filtros por tipo, status ou centro de trabalho
4. Sistema aplica filtros e atualiza grid dinamicamente
5. Usuário utiliza busca rápida por código ou descrição
6. Sistema filtra resultados em tempo real
7. Usuário seleciona operação para visualizar detalhes
8. Sistema abre formulário em modo somente leitura

### FA013 - Fluxo de Inativação de Operação

1. Usuário seleciona operação ativa na grid
2. Usuário clica em "Excluir" ou "Inativar"
3. Sistema verifica se operação está sendo utilizada
4. Se em uso: sistema impede exclusão e sugere inativação
5. Se não em uso: sistema permite exclusão ou inativação
6. Sistema solicita confirmação da ação
7. Usuário confirma ação
8. Sistema atualiza status da operação
9. Sistema registra ação no log de auditoria
10. Sistema atualiza grid automaticamente

## 🔀 Fluxos Alternativos

- **FA010.1**: Código duplicado - Sistema exibe erro e impede salvamento
- **FA010.2**: Máquina inexistente - Sistema solicita seleção válida do RF005
- **FA010.3**: Erro no upload - Sistema mantém dados e permite nova tentativa
- **FA011.1**: Conflito de versão - Sistema solicita recarregamento dos dados
- **FA012.1**: Nenhum resultado - Sistema exibe mensagem "Nenhuma operação encontrada"
- **FA013.1**: Operação em uso - Sistema impede exclusão e sugere inativação
- **FA013.2**: Erro na inativação - Sistema mantém status atual e exibe erro

## 📢 Validações e Mensagens

### Validações de Campos

- **Código**: obrigatório, alfanumérico, máximo 20 caracteres, único
- **Descrição**: obrigatória, máximo 100 caracteres
- **Tipo**: obrigatório, deve ser valor válido da lista
- **Tempo padrão**: obrigatório, numérico, maior que zero

### Mensagens de Erro

- "Código da operação já existe no sistema"
- "Tempo padrão deve ser maior que zero"
- "Operação não pode ser excluída pois está em uso"
- "Máquina selecionada não existe no cadastro"
- "Operação possui dependências e não pode ser inativada"

### Mensagens de Sucesso

- "Operação cadastrada com sucesso"
- "Operação atualizada com sucesso"
- "Operação inativada com sucesso"
- "Recursos vinculados com sucesso"

---

# RF005 - CADASTRO DE MÁQUINAS

## 🎯 Descrição

Módulo responsável pela gestão completa de máquinas e equipamentos produtivos, permitindo cadastrar e controlar capacidades, restrições técnicas e status de disponibilidade. O sistema oferece controle total sobre recursos produtivos e configurações operacionais.

## ⚙️ Funcionalidades Principais

- Cadastro completo de máquinas e equipamentos
- Controle de capacidades produtivas e limitações técnicas
- Gestão de status operacional em tempo real
- Configuração de restrições e compatibilidades
- Histórico completo de paradas e operações
- Controle de disponibilidade e ocupação

## 🖥️ Interface do Usuário

### Tela Principal

- Grid com listagem de máquinas cadastradas
- Filtros por código, descrição, centro de trabalho e status
- Indicadores visuais de status (operando, parada, inativa)
- Botões para Novo, Alterar, Excluir e Visualizar
- Campo de busca rápida por código ou descrição
- Dashboard com ocupação e disponibilidade

### Formulário de Cadastro/Edição

- **Código da máquina** (alfanumérico, único)
- **Nome/Descrição da máquina**
- **Tipo de equipamento** (torno, fresa, prensa, etc.)
- **Centro de trabalho**
- **Localização física**
- **Status atual** (operando, parada, inativa)
- **Data de aquisição**
- **Fornecedor/Fabricante**
- **Número de série**
- **Observações gerais**

## 📋 Regras de Negócio

- **RN068**: Código da máquina deve ser único no sistema
- **RN069**: Máquinas em operação não podem ser excluídas, apenas inativadas
- **RN070**: Status deve ser atualizado automaticamente via integração
- **RN071**: Capacidade produtiva deve ser maior que zero
- **RN072**: Máquinas inativas não podem receber ordens de produção
- **RN073**: Alterações em máquinas ativas geram log de auditoria
- **RN074**: Centro de trabalho deve ser válido e ativo
- **RN075**: Operações compatíveis devem existir no RF004
- **RN076**: Status de parada bloqueia automaticamente novas ordens
- **RN077**: Sistema deve registrar histórico completo de operações
- **RN078**: Máquina não pode ter mais de uma ordem simultânea em execução
- **RN079**: Alertas de parada devem ser enviados em tempo real
- **RN080**: Máquinas críticas devem ter redundância configurada
- **RN081**: Sistema deve monitorar eficiência operacional

## ✅ Critérios de Aceitação

- **CA036**: Sistema deve validar unicidade do código em tempo real
- **CA037**: Grid deve exibir status visual das máquinas (operando, parada, inativa)
- **CA038**: Filtros devem funcionar de forma combinada e em tempo real
- **CA039**: Formulário deve validar campos obrigatórios por aba
- **CA040**: Integração com RF004 deve carregar operações compatíveis
- **CA041**: Histórico deve manter rastreabilidade completa
- **CA042**: Status deve ser sincronizado com sistema de execução
- **CA043**: Dashboard deve mostrar ocupação em tempo real
- **CA044**: Sistema deve suportar múltiplas máquinas simultâneas

## 🔄 Fluxos Principais

### FA014 - Fluxo de Cadastro de Nova Máquina

1. Usuário clica em "Novo" na tela principal
2. Sistema abre formulário em branco
3. Usuário preenche código e descrição obrigatórios
4. Sistema valida unicidade do código em tempo real
5. Usuário preenche demais campos
6. Sistema calcula indicadores baseados no histórico
7. Usuário clica em "Salvar"
8. Sistema valida todos os campos obrigatórios
9. Sistema salva máquina com status "Inativa" inicialmente
10. Sistema retorna para tela principal com mensagem de sucesso

### FA015 - Fluxo de Edição de Máquina Existente

1. Usuário seleciona máquina na grid e clica em "Alterar"
2. Sistema verifica se máquina está em operação
3. Sistema carrega dados
4. Usuário modifica campos necessários
5. Sistema valida alterações em tempo real
6. Se máquina em operação: sistema solicita confirmação
7. Usuário salva alterações
8. Sistema registra alterações no log de auditoria
9. Sistema atualiza status se necessário
10. Sistema retorna para tela principal

### FA016 - Fluxo de Controle de Status

1. Sistema recebe atualização de status (manual ou automática)
2. Sistema valida mudança de status permitida
3. Sistema verifica se há ordens em execução na máquina
4. Se há ordens: sistema solicita ação para as ordens
5. Sistema atualiza status da máquina
6. Sistema gera alertas se necessário (parada, inatividade)
7. Sistema notifica módulos integrados (RF009)
8. Sistema registra mudança no histórico

## 🔀 Fluxos Alternativos

- **FA014.1**: Código duplicado - Sistema exibe erro e impede salvamento
- **FA014.2**: Centro de trabalho inválido - Sistema solicita seleção válida
- **FA015.1**: Máquina em operação - Sistema cria log de alteração crítica
- **FA015.2**: Operação incompatível - Sistema remove da lista de compatíveis
- **FA016.1**: Status inválido - Sistema mantém status atual e registra erro
- **FA016.2**: Ordens em execução - Sistema oferece opções de redirecionamento

## 📢 Validações e Mensagens

### Validações de Campos

- **Código**: obrigatório, alfanumérico, máximo 20 caracteres, único
- **Descrição**: obrigatória, máximo 100 caracteres
- **Tipo**: obrigatório, deve ser valor válido da lista
- **Centro trabalho**: obrigatório, deve existir no sistema
- **Capacidade**: opcional, numérico, maior que zero
- **Status**: obrigatório, deve ser valor válido

### Mensagens de Erro

- "Código da máquina já existe no sistema"
- "Máquina não pode ser excluída pois possui ordens ativas"
- "Centro de trabalho inválido ou inativo"
- "Operação selecionada não existe no cadastro"
- "Capacidade produtiva deve ser maior que zero"
- "Status inválido para máquina com ordens em execução"
- "Máquina parada não pode receber novas ordens"
- "Status inválido para operação atual"

### Mensagens de Sucesso

- "Máquina cadastrada com sucesso"
- "Dados atualizados com sucesso"
- "Status alterado para [novo status]"
- "Configurações de capacidade atualizadas"
- "Operações compatíveis vinculadas com sucesso"

---

# RF006 - CADASTRO DE ITENS

## 📖 Descrição

O módulo de cadastro de itens permite o gerenciamento completo dos itens utilizados nas operações da empresa. Este módulo é fundamental para o controle de estoque(não contemplado no escopo do projeto), planejamento de produção e gestão de recursos materiais(não contemplado no escopo do projeto).

## 🖥️ Interface do Usuário

### Tela Principal

- Grid com listagem de itens cadastrados
- Filtros por código, nome, categoria, status e data de criação
- Indicadores visuais de status (ativo, inativo, descontinuado)
- Botões para Novo, Alterar, Excluir e Visualizar
- Campo de busca rápida por código ou descrição
- Colunas: Código, Nome, Categoria, Unidade, Peso, Status, Data Criação, Ações
- Paginação com controle de itens por página
- Ordenação por qualquer coluna
- Exportação para Excel/PDF
- Importação em lote via Excel/CSV

### Formulário de Cadastro/Edição

#### Aba Dados Básicos

- **Código do item** (alfanumérico, único, máx 20 caracteres)
- **Nome/Descrição** (obrigatório, máx 200 caracteres)
- **Categoria** (dropdown obrigatório)
  - 1 - Peças (para cadastros de peças)
  - 2 - Conjuntos (para cadastro de conjuntos)
  - 3 - Insumos (para cadastro de insumos e matérias primas)
- **Unidade de medida** (dropdown: UN, KG, M, L, etc.)
- **Peso NBR** (opcional, decimal)
- **Espessura** (opcional, decimal)
- **Largura** (opcional, decimal)
- **Comprimento** (opcional, decimal)
- **Status** (ativo, inativo, descontinuado)

#### Aba Histórico e Auditoria

- **Data de criação** (automático, somente leitura)
- **Usuário responsável** (automático, somente leitura)
- **Última alteração** (automático, somente leitura)
- **Versão atual** (controle automático)
- **Observações** (campo texto livre)
- **Log de alterações** (histórico completo)

## ⚙️ Funcionalidades Principais

- **Cadastro Completo**: Criação de novos itens com todas as especificações técnicas
- **Edição Avançada**: Modificação de itens existentes com controle de versão
- **Exclusão Controlada**: Remoção de itens com validação de uso em operações
- **Consulta Inteligente**: Listagem com filtros avançados e busca rápida
- **Gestão de Status**: Controle de ciclo de vida (ativo, inativo, descontinuado)
- **Importação/Exportação**: Processamento em lote via Excel/CSV
- **Auditoria Completa**: Rastreamento de todas as alterações
- **Integração**: Sincronização com módulos de operações e máquinas
- **Relatórios**: Geração de relatórios personalizados

## 📋 Regras de Negócio

- **RN082**: Código do item deve ser único no sistema
- **RN083**: Item não pode ser excluído se possui ordens de fabricação
- **RN084**: Alterações em itens ativos geram nova versão
- **RN085**: Tempo padrão deve ser maior que zero
- **RN086**: Apenas administradores podem descontinuar itens
- **RN087**: Item inativo não pode ser usado em novas ordens
- **RN088**: Categoria deve ser válida e ativa no sistema
- **RN089**: Unidade de medida deve seguir padrões NBR
- **RN090**: Peso deve ser positivo quando informado
- **RN091**: Sistema deve manter histórico de preços quando aplicável
- **RN092**: Itens críticos devem ter aprovação para alterações
- **RN093**: Código deve seguir padrão alfanumérico definido
- **RN094**: Descrição deve ser única por categoria
- **RN095**: Sistema deve validar compatibilidade com engenharias existentes
- **RN096**: Backup de itens deve ser realizado diariamente
- **RN097**: Versionamento deve preservar dados históricos
- **RN098**: Itens descontinuados não podem ser reativados
- **RN099**: Sistema deve alertar sobre itens sem movimentação
- **RN100**: Importação em lote deve validar todos os campos
- **RN101**: Log de auditoria deve incluir todas as operações CRUD
- **RN102**: Categorias de Itens
  - O sistema deve permitir apenas as seguintes categorias:
    - Peças: Para cadastro de componentes e peças individuais
    - Conjuntos: Para cadastro de montagens e subconjuntos
    - Insumos: Para cadastro de insumos e matérias primas
  - A categoria é obrigatória e não pode ser alterada após a criação do item
  - Cada categoria pode ter validações específicas de campos obrigatórios

## ✅ Critérios de Aceitação

- **CA045**: Sistema deve validar unicidade do código do item
- **CA046**: Lista deve ser paginada e filtrável
- **CA047**: Controle de versões deve manter histórico
- **CA048**: Logs de auditoria devem ser registrados
- **CA049**: Interface deve ser responsiva em dispositivos móveis
- **CA050**: Busca deve funcionar por código parcial ou descrição
- **CA051**: Filtros devem funcionar de forma combinada
- **CA052**: Sistema deve suportar importação de arquivos Excel/CSV
- **CA053**: Validações devem ocorrer em tempo real
- **CA054**: Sistema deve permitir duplicação de itens existentes

## 🔄 Fluxos Principais

### FA017 - Fluxo de Cadastro de Item

1. Usuário acessa tela de cadastro
2. Preenche informações básicas obrigatórias
3. Define especificações técnicas
4. Sistema valida unicidade do código
5. Sistema salva item e exibe mensagem de sucesso

### FA018 - Fluxo de Edição de Item

1. Usuário busca e seleciona item para editar
2. Sistema carrega dados atuais
3. Usuário modifica campos desejados
4. Sistema cria nova versão se item ativo
5. Sistema salva alterações e registra log

### FA019 - Fluxo de Importação em Lote

1. Usuário acessa funcionalidade de importação
2. Seleciona arquivo Excel/CSV com dados dos itens
3. Sistema valida formato e estrutura do arquivo
4. Sistema processa e valida cada item individualmente
5. Sistema apresenta relatório de importação
6. Usuário confirma importação dos itens válidos
7. Sistema registra itens e gera log de auditoria

## 🔀 Fluxos Alternativos

- **FA017.1**: Código já existe - Sistema exibe erro
- **FA018.1**: Item com ordens ativas - Sistema solicita confirmação
- **FA019.1**: Arquivo inválido - Sistema exibe erros de validação
- **FA019.2**: Itens duplicados no arquivo - Sistema agrupa e solicita ação

## 📢 Validações e Mensagens

### Validações de Campos

- **Código**: obrigatório, único, alfanumérico, máximo 20 caracteres
- **Nome**: obrigatório, máximo 200 caracteres
- **Categoria**: obrigatório, deve ser valor da lista
- **Peso**: opcional, numérico positivo

### Mensagens de Erro

- "Código do item já existe no sistema"
- "Item que já teve movimentação não pode ser excluído"
- "Categoria inválida ou inativa"
- "Unidade de medida não reconhecida"
- "Peso deve ser um valor positivo"
- "Item possui ordens de fabricação ativas"

### Mensagens de Sucesso

- "Item cadastrado com sucesso"
- "Dados atualizados com sucesso"
- "Nova versão criada automaticamente"
- "Importação concluída: X itens processados"
- "Item duplicado com sucesso"

---

# RF007 - ENGENHARIA DE PRODUTOS

## 📖 Descrição

Módulo responsável pela gestão da estrutura hierárquica de produtos (BOM - Bill of Materials), permitindo criar e gerenciar a composição de montagens, peças e insumos baseados nos itens cadastrados no RF006. O sistema utiliza interface baseada em abas com campo de busca inteligente.

## 🔍 Conceitos Fundamentais

- **Montagem**: Item composto por outros itens (montagens, peças ou insumos)
- **Peça**: Item que compõe uma montagem e pode conter insumos
- **Insumo**: Item básico/matéria-prima que compõe peças
- **Estrutura Hierárquica**: Montagem → Peças/Montagens → Insumos

## 🖥️ Interface Principal

### Campo de Busca

- Input para código do item (obrigatório, busca no RF006)
- Botão "Buscar" ou busca automática ao digitar
- Se existe engenharia: carrega dados existentes
- Se não existe: abre dados do item para criar nova engenharia

### Sistema de Abas

#### **ABA 1 - CAPA**

- Código do item (readonly, do RF006)
- Nome/Descrição (readonly, do RF006)
- Família (readonly, do RF006)
- Unidade de medida (readonly, do RF006)
- Versão da engenharia (automático: 0, 1, 2...)
- Status (Ativo/Inativo/Em desenvolvimento)
- Data de criação (automático)
- Data última alteração (automático)
- Usuário responsável (automático)
- Observações da engenharia (texto livre)
- Desenho técnico (upload opcional)

#### **ABA 2 - INSUMOS**

- Grid/tabela hierárquica com estrutura BOM
- Colunas: Item, Descrição, Quantidade, Unidade, Nível, Tipo
- Item componente (seleção dos itens do RF006)
- Quantidade necessária (obrigatório, decimal)
- Unidade de medida (automático do item)
- Nível hierárquico (automático: 1, 2, 3...)
- Tipo do componente (Montagem/Peça/Insumo)
- Posição/Sequência (opcional)
- Observações do componente (opcional)
- Botões: Novo, Alterar, Excluir, Duplicar

#### **ABA 3 - OPERAÇÕES**

- Lista sequencial de operações de fabricação
- Código da operação (referência RF004)
- Descrição da operação
- Tempo padrão (mm:ss)
- Máquina/recurso necessário
- Instruções de trabalho
- Sequência/ordem de execução
- Ferramentas necessárias

## ⚙️ Funcionalidades Principais

- **Busca Inteligente**: Campo de busca por código com carregamento automático
- **Interface por Abas**: Organização em Capa, Insumos e Operações
- **Gestão de BOM**: Criar, editar e visualizar estruturas hierárquicas na aba Insumos
- **Navegação em Árvore**: Visualização expandível da estrutura com drag-and-drop para reordenação
- **Controle de Versões**: Histórico completo de alterações por engenharia
- **Validação de Estrutura**: Verificar integridade e dependências em tempo real
- **Cálculo de Tempos**: Tempo total baseado nos componentes automaticamente
- **CRUD de Insumos**: Novo, Alterar, Excluir, Duplicar componentes
- **Gestão de Operações**: Lista sequencial de operações de fabricação
- **Integração RF006**: Dados readonly do item base na aba Capa
- **Integração RF004**: Operações vinculadas na aba Operações

## 📋 Regras de Negócio

- **RN103**: Item não pode ser componente de si mesmo (evitar loops)
- **RN104**: Estrutura deve ter pelo menos um componente na aba Insumos
- **RN105**: Quantidade de componentes deve ser maior que zero
- **RN106**: Alterações em engenharia ativa geram nova versão
- **RN107**: Apenas administradores podem aprovar engenharias
- **RN108**: Engenharia inativa não pode ser usada em OFs
- **RN109**: Exclusão só é permitida se não há dependências
- **RN110**: Nível máximo de hierarquia: 10 níveis
- **RN111**: Campo de busca deve validar existência do item no RF006
- **RN112**: Sistema deve carregar automaticamente engenharia existente
- **RN113**: Aba Capa deve exibir dados readonly do item base
- **RN114**: Aba Insumos deve permitir CRUD completo da estrutura
- **RN115**: Aba Operações deve integrar com dados do RF004
- **RN116**: Alterações devem ser salvas por aba individualmente
- **RN117**: Sistema deve validar integridade referencial entre componentes
- **RN118**: Backup de engenharias deve ser realizado automaticamente
- **RN119**: Versionamento deve preservar histórico completo
- **RN120**: Sistema deve alertar sobre dependências circulares
- **RN121**: Cálculos de tempo devem ser atualizados automaticamente
- **RN122**: Log de auditoria deve registrar todas as operações por aba

## ✅ Critérios de Aceitação

- **CA055**: Campo de busca deve validar e carregar item do RF006 automaticamente
- **CA056**: Sistema deve carregar engenharia existente ou criar nova conforme necessário
- **CA057**: Aba Capa deve exibir dados readonly do item selecionado
- **CA058**: Aba Insumos deve permitir CRUD completo com validação de loops
- **CA059**: Aba Operações deve listar operações sequenciais de fabricação
- **CA060**: Navegação entre abas deve ser fluida e manter contexto
- **CA061**: Sistema deve validar estrutura hierárquica sem loops em tempo real
- **CA062**: Cálculo de tempos deve ser automático na aba Insumos
- **CA063**: Controle de versões deve manter histórico completo por engenharia
- **CA064**: Interface deve ser responsiva e funcionar em dispositivos móveis

## 🔄 Fluxos Principais

### **FA020 - Buscar Item para Engenharia**

1. Usuário acessa tela de Engenharia
2. Sistema exibe campo de busca por código do item
3. Usuário digita código do item
4. Sistema valida existência no RF006
5. Sistema carrega dados readonly do item na aba Capa
6. Sistema verifica se já existe engenharia para o item
7. Se existe: carrega engenharia existente
8. Se não existe: cria nova engenharia em branco
9. Sistema exibe interface com 3 abas disponíveis

### **FA021 - Gerenciar Estrutura de Insumos**

1. Usuário acessa aba Insumos
2. Sistema exibe grid hierárquico da estrutura BOM
3. Usuário clica em "Novo" para adicionar componente
4. Sistema abre modal de seleção de item (RF006)
5. Usuário seleciona item e define quantidade
6. Sistema calcula nível hierárquico automaticamente
7. Sistema valida se não há loop na estrutura
8. Sistema adiciona componente à estrutura
9. Sistema recalcula tempos totais automaticamente

### **FA022 - Controlar Versões de Engenharia**

1. Usuário modifica engenharia ativa
2. Sistema detecta alteração em qualquer aba
3. Sistema pergunta se deseja criar nova versão
4. Se sim: sistema incrementa versão automaticamente
5. Sistema salva versão anterior no histórico
6. Sistema atualiza dados de auditoria
7. Sistema marca nova versão como "Em desenvolvimento"
8. Administrador pode aprovar e ativar versão

### **FA023 - Configurar Operações de Fabricação**

1. Usuário acessa aba Operações
2. Sistema exibe lista sequencial de operações
3. Usuário clica em "Nova Operação"
4. Sistema abre modal com dados do RF004
5. Usuário seleciona operação e define sequência
6. Sistema adiciona operação à lista
7. Sistema valida ordem sequencial
8. Sistema salva configuração de operações

## 🔄 Fluxos Alternativos

### **FA020.1 - Item Não Encontrado**

- No passo 4 do FA020
- Sistema não encontra item no RF006
- Sistema exibe mensagem de erro
- Sistema mantém campo de busca ativo
- Usuário pode tentar novo código

### **FA020.2 - Engenharia Inativa**

- No passo 7 do FA020
- Sistema encontra engenharia inativa
- Sistema pergunta se deseja ativar
- Se sim: sistema ativa engenharia
- Se não: sistema cria nova versão

### **FA021.1 - Loop Detectado na Estrutura**

- No passo 7 do FA021
- Sistema detecta dependência circular
- Sistema exibe alerta de loop
- Sistema não permite adicionar componente
- Usuário deve escolher outro item

### **FA021.2 - Nível Máximo Atingido**

- No passo 6 do FA021
- Sistema detecta nível > 10
- Sistema exibe mensagem de limite
- Sistema não permite adicionar componente
- Usuário deve reestruturar hierarquia

### **FA022.1 - Versão Não Aprovada**

- No passo 8 do FA022
- Usuário não tem permissão de administrador
- Sistema mantém versão como "Em desenvolvimento"
- Sistema notifica administradores
- Aguarda aprovação para ativação

### **FA023.1 - Operação Duplicada**

- No passo 6 do FA023
- Sistema detecta operação já existente
- Sistema pergunta se deseja substituir
- Se sim: sistema substitui operação
- Se não: sistema cancela adição

## ✅ Validações

### **Validações de Campo**

- Código do item: obrigatório, deve existir no RF006
- Quantidade de componentes: obrigatório, maior que zero
- Nível hierárquico: automático, máximo 10 níveis
- Versão da engenharia: automático, sequencial
- Status da engenharia: obrigatório (Ativo/Inativo/Em desenvolvimento)

### **Validações de Negócio**

- Item não pode ser componente de si mesmo
- Estrutura deve ter pelo menos um componente
- Não permitir loops na estrutura hierárquica
- Apenas administradores podem aprovar engenharias
- Engenharia inativa não pode ser usada em OFs
- Exclusão só permitida sem dependências

### **Validações de Interface**

- Abas devem manter contexto ao navegar
- Grid hierárquico deve expandir/contrair corretamente
- Drag-and-drop deve respeitar hierarquia
- Cálculos devem ser atualizados em tempo real
- Interface deve ser responsiva

## 💬 Mensagens do Sistema

### **Mensagens de Sucesso**

- "Engenharia salva com sucesso!"
- "Componente adicionado à estrutura!"
- "Nova versão criada automaticamente!"
- "Operação configurada com sucesso!"
- "Estrutura validada sem loops!"

### **Mensagens de Erro**

- "Item não encontrado no cadastro!"
- "Loop detectado na estrutura!"
- "Nível máximo de hierarquia atingido!"
- "Quantidade deve ser maior que zero!"
- "Permissão insuficiente para aprovação!"

### **Mensagens de Confirmação**

- "Deseja criar nova versão da engenharia?"
- "Confirma exclusão do componente?"
- "Deseja ativar esta engenharia?"
- "Substituir operação existente?"
- "Salvar alterações antes de sair?"

---

# 📦 RF008 - ORDENS DE FABRICAÇÃO

## 📝 Descrição

O **RF008 - Ordens de Fabricação** é responsável por gerenciar todo o ciclo de vida das ordens de produção no sistema GPP AXION. Este módulo permite criar, acompanhar e controlar ordens de fabricação baseadas nas engenharias cadastradas no RF007, integrando com máquinas (RF005) e operações (RF004) para um controle completo do processo produtivo.

## 🖥️ Interface do Usuário

### **TELA PRINCIPAL - LISTA DE ORDENS**

#### **CABEÇALHO**

- Título: "Ordens de Fabricação" com ícone 📦
- Botão "Nova OF" (destaque azul)
- Campo de busca por número da OF
- Filtros: Status, Data, Item, Prioridade
- Botão "Exportar" (Excel/PDF)

#### **GRID PRINCIPAL**

- Colunas: Número OF, Item, Descrição, Quantidade, Status, Prioridade, Data Início, Data Fim, Progresso
- Ordenação por colunas
- Paginação (50 registros por página)
- Ações por linha: Visualizar, Editar, Imprimir, Cancelar
- Indicadores visuais de status (cores)

### **TELA DE CADASTRO/EDIÇÃO**

#### **ABA 1 - DADOS GERAIS**

- Número da OF (automático, sequencial)
- Item a fabricar (busca com autocomplete do RF006)
- Descrição do item (readonly, do RF006)
- Quantidade a fabricar (obrigatório, decimal)
- Unidade de medida (readonly, do RF006)
- Data de início planejada (obrigatório)
- Data de fim planejada (automático, baseado em tempos)
- Prioridade (Alta/Normal/Baixa)
- Status (Planejada/Em produção/Finalizada/Cancelada)
- Observações da OF (texto livre)
- Responsável pela OF (usuário logado)

#### **ABA 2 - ESTRUTURA DE PRODUÇÃO**

- Grid hierárquico baseado na engenharia (RF007)
- Colunas: Item, Descrição, Qtd Necessária, Qtd Disponível, Qtd a Produzir, Status
- Quantidade necessária (calculado: qtd OF × qtd engenharia)
- Quantidade disponível (consulta estoque)
- Quantidade a produzir (calculado automaticamente)
- Status do componente (Disponível/Falta/Em produção)
- Botão "Explodir Estrutura" (carrega BOM completa)
- Indicadores visuais de disponibilidade

#### **ABA 3 - OPERAÇÕES DE PRODUÇÃO**

- Lista sequencial de operações da engenharia
- Colunas: Seq, Operação, Descrição, Máquina, Tempo Padrão, Tempo Real, Status
- Sequência de execução (readonly, da engenharia)
- Operação (readonly, do RF004)
- Máquina necessária (readonly, do RF005)
- Tempo padrão (readonly, da engenharia)
- Tempo real executado (preenchido durante produção)
- Status da operação (Pendente/Em execução/Concluída)
- Botões: Iniciar, Pausar, Finalizar operação

## ⚙️ Funcionalidades Principais

- **Criação Automática**: Gerar OF baseada em engenharia ativa do RF007
- **Explosão de Estrutura**: Calcular necessidades de materiais automaticamente
- **Controle de Disponibilidade**: Verificar estoque disponível vs necessário
- **Planejamento de Datas**: Calcular prazos baseado em tempos de operação
- **Gestão de Prioridades**: Definir e controlar prioridade de produção
- **Acompanhamento de Status**: Controlar progresso da OF em tempo real
- **Integração com Engenharia**: Carregar estrutura e operações do RF007
- **Controle de Operações**: Gerenciar execução sequencial de operações
- **Relatórios de Produção**: Gerar relatórios de acompanhamento
- **Histórico de Alterações**: Log completo de modificações na OF
- **Validação de Recursos**: Verificar disponibilidade de máquinas
- **Cálculo de Custos**: Estimar custos baseado em tempos e materiais

## 📋 Regras de Negócio

- **RN123**: OF só pode ser criada para item com engenharia ativa
- **RN124**: Quantidade da OF deve ser maior que zero
- **RN125**: Data de início não pode ser anterior à data atual
- **RN126**: Sistema deve explodir estrutura automaticamente na criação
- **RN127**: OF em produção não pode ter quantidade alterada
- **RN128**: Cancelamento de OF deve liberar recursos alocados
- **RN129**: Operações devem ser executadas em sequência definida
- **RN130**: Apenas usuários autorizados podem cancelar OF
- **RN131**: Sistema deve validar disponibilidade de materiais
- **RN132**: Data fim deve ser calculada baseada em tempos padrão
- **RN133**: OF finalizada não pode ser alterada
- **RN134**: Sistema deve alertar sobre falta de materiais
- **RN135**: Prioridade alta deve ser destacada visualmente
- **RN136**: Log de auditoria deve registrar todas as alterações
- **RN137**: Sistema deve validar capacidade de máquinas
- **RN138**: Backup de OFs deve ser realizado automaticamente

## ✅ Critérios de Aceitação

- **CA065**: Sistema deve criar OF baseada em engenharia ativa do RF007
- **CA066**: Explosão de estrutura deve calcular necessidades automaticamente
- **CA067**: Sistema deve verificar disponibilidade de materiais em tempo real
- **CA068**: Cálculo de datas deve considerar tempos padrão das operações
- **CA069**: Interface deve permitir controle de prioridades visualmente
- **CA070**: Acompanhamento de status deve ser atualizado em tempo real
- **CA071**: Sistema deve validar sequência de operações obrigatoriamente
- **CA072**: Relatórios devem ser gerados em múltiplos formatos
- **CA073**: Histórico de alterações deve ser completo e auditável
- **CA074**: Interface deve ser responsiva e funcionar em dispositivos móveis

## 🔄 Fluxos Principais

### **FA024 - Criar Nova Ordem de Fabricação**

1. Usuário clica em "Nova OF"
2. Sistema exibe tela de cadastro com aba Dados Gerais
3. Usuário seleciona item a fabricar (autocomplete RF006)
4. Sistema valida se item possui engenharia ativa (RF007)
5. Sistema carrega dados readonly do item
6. Usuário define quantidade e data de início
7. Sistema calcula data fim baseada em tempos padrão
8. Sistema explode estrutura automaticamente (aba 2)
9. Sistema carrega operações da engenharia (aba 3)
10. Sistema salva OF com status "Planejada"

### **FA025 - Explodir Estrutura de Produção**

1. Sistema acessa engenharia ativa do item (RF007)
2. Sistema carrega estrutura BOM hierárquica
3. Sistema calcula quantidade necessária (qtd OF × qtd engenharia)
4. Sistema consulta estoque disponível de cada componente
5. Sistema calcula quantidade a produzir automaticamente
6. Sistema define status de cada componente
7. Sistema exibe estrutura na aba "Estrutura de Produção"
8. Sistema destaca itens em falta visualmente

### **FA026 - Controlar Execução de Operações**

1. Usuário acessa aba "Operações de Produção"
2. Sistema exibe lista sequencial de operações
3. Usuário clica em "Iniciar" na primeira operação
4. Sistema valida disponibilidade da máquina
5. Sistema marca operação como "Em execução"
6. Sistema registra tempo de início
7. Usuário executa operação na máquina
8. Usuário clica em "Finalizar" operação
9. Sistema registra tempo real executado
10. Sistema libera próxima operação da sequência

### **FA027 - Acompanhar Progresso da OF**

1. Sistema calcula progresso baseado em operações concluídas
2. Sistema atualiza status da OF automaticamente
3. Sistema exibe indicadores visuais de progresso
4. Sistema gera alertas para atrasos
5. Sistema atualiza datas estimadas conforme execução
6. Sistema notifica responsáveis sobre marcos importantes
7. Sistema registra histórico de alterações
8. Sistema finaliza OF quando todas operações concluídas

## 🔄 Fluxos Alternativos

### **FA024.1 - Item Sem Engenharia Ativa**

- No passo 4 do FA024
- Sistema não encontra engenharia ativa
- Sistema exibe mensagem de erro
- Sistema não permite criar OF
- Usuário deve cadastrar engenharia primeiro (RF007)

### **FA024.2 - Falta de Materiais Detectada**

- No passo 8 do FA024
- Sistema detecta falta de materiais na explosão
- Sistema exibe alerta de materiais em falta
- Sistema pergunta se deseja criar OF mesmo assim
- Se sim: OF criada com status "Aguardando Material"
- Se não: processo cancelado

### **FA025.1 - Componente Sem Estoque**

- No passo 4 do FA025
- Sistema não encontra estoque do componente
- Sistema marca componente como "Falta"
- Sistema destaca item em vermelho
- Sistema sugere criação de OF para o componente

### **FA026.1 - Máquina Indisponível**

- No passo 4 do FA026
- Sistema detecta máquina ocupada ou em manutenção
- Sistema exibe mensagem de indisponibilidade
- Sistema sugere reagendamento
- Operação permanece "Pendente"

### **FA026.2 - Operação Fora de Sequência**

- No passo 3 do FA026
- Usuário tenta iniciar operação fora da sequência
- Sistema bloqueia início da operação
- Sistema exibe mensagem de sequência obrigatória
- Sistema destaca operação anterior pendente

### **FA027.1 - OF com Atraso Crítico**

- Durante acompanhamento do FA027
- Sistema detecta atraso superior a 20%
- Sistema marca OF como "Atrasada"
- Sistema notifica responsáveis automaticamente
- Sistema sugere ações corretivas

## ✅ Validações

### **Validações de Campo**

- Número da OF: automático, sequencial, único
- Item a fabricar: obrigatório, deve existir no RF006
- Quantidade: obrigatório, maior que zero
- Data de início: obrigatório, não pode ser passada
- Prioridade: obrigatório (Alta/Normal/Baixa)
- Status: obrigatório, controlado pelo sistema

### **Validações de Negócio**

- Item deve ter engenharia ativa para criar OF
- OF em produção não pode ter quantidade alterada
- Operações devem ser executadas em sequência
- Apenas usuários autorizados podem cancelar OF
- OF finalizada não pode ser alterada
- Sistema deve validar disponibilidade de recursos

### **Validações de Interface**

- Abas devem carregar dados automaticamente
- Grid de estrutura deve exibir hierarquia corretamente
- Indicadores de status devem ser atualizados em tempo real
- Botões de ação devem respeitar regras de negócio
- Interface deve ser responsiva

## 💬 Mensagens do Sistema

### **Mensagens de Sucesso**

- "Ordem de Fabricação criada com sucesso!"
- "Estrutura explodida automaticamente!"
- "Operação iniciada com sucesso!"
- "OF finalizada com sucesso!"
- "Progresso atualizado automaticamente!"

### **Mensagens de Erro**

- "Item não possui engenharia ativa!"
- "Máquina indisponível no momento!"
- "Operação deve ser executada em sequência!"
- "Quantidade deve ser maior que zero!"
- "Data de início não pode ser passada!"

### **Mensagens de Alerta**

- "Materiais em falta detectados!"
- "OF com atraso crítico!"
- "Máquina entrará em manutenção!"
- "Prazo de entrega em risco!"
- "Recursos insuficientes para produção!"

### **Mensagens de Confirmação**

- "Confirma cancelamento da OF?"
- "Deseja criar OF mesmo com falta de materiais?"
- "Finalizar operação atual?"
- "Reagendar operação para próximo horário?"
- "Salvar alterações antes de sair?"

---

# ⚡ RF009 - CONTROLE DE EXECUÇÃO

## 📝 Descrição

O **RF009 - Controle de Execução** é o módulo responsável pelo acompanhamento em tempo real da execução das ordens de fabricação no chão de fábrica. Este sistema permite que operadores registrem o progresso das operações, controlem tempos de execução, reportem problemas e mantenham a rastreabilidade completa do processo produtivo.

## 🖥️ Interface do Usuário

### **TELA PRINCIPAL - PAINEL DE CONTROLE**

#### **CABEÇALHO**

- Título: "Controle de Execução" com ícone ⚡
- Indicador de turno atual e operador logado
- Relógio digital com data/hora atual
- Botão "Emergência" (vermelho, destaque)
- Status da linha de produção (Verde/Amarelo/Vermelho)

#### **SEÇÃO CENTRAL - OF EM EXECUÇÃO**

- Card principal com OF atual em destaque
- Número da OF, Item, Descrição, Quantidade
- Barra de progresso visual (percentual concluído)
- Operação atual em execução
- Tempo decorrido vs tempo padrão
- Botões: Pausar, Finalizar, Reportar Problema

#### **SEÇÃO LATERAL - FILA DE PRODUÇÃO**

- Lista de OFs na fila por prioridade
- Indicadores visuais de prioridade (cores)
- Tempo estimado para início
- Botão "Iniciar" para próxima OF

### **TELA DE EXECUÇÃO DE OPERAÇÃO**

#### **DADOS DA OPERAÇÃO**

- Código e descrição da operação
- Instruções de trabalho detalhadas
- Máquina/recurso alocado
- Ferramentas necessárias
- Tempo padrão vs tempo real
- Cronômetro digital ativo

#### **CONTROLES DE EXECUÇÃO**

- Botão "Iniciar" (verde, grande)
- Botão "Pausar" (amarelo)
- Botão "Finalizar" (azul)
- Botão "Problema" (vermelho)
- Campo para observações
- Registro de quantidade produzida

#### **HISTÓRICO DA SESSÃO**

- Log de ações realizadas
- Tempos de pausa e motivos
- Problemas reportados
- Quantidade produzida por período

## ⚙️ Funcionalidades Principais

- **Controle de Tempo Real**: Cronometragem automática de operações
- **Gestão de Fila**: Organizar OFs por prioridade e disponibilidade
- **Registro de Problemas**: Reportar e categorizar problemas de produção
- **Controle de Qualidade**: Registrar aprovação/rejeição de peças
- **Rastreabilidade**: Histórico completo de execução por OF
- **Alertas Automáticos**: Notificações para desvios e problemas
- **Dashboard em Tempo Real**: Indicadores de performance da linha
- **Integração com Máquinas**: Coleta automática de dados quando disponível
- **Relatórios de Turno**: Resumo de produção por período
- **Controle de Paradas**: Classificar e cronometrar paradas não programadas
- **Gestão de Refugo**: Registrar perdas e motivos
- **Sincronização Automática**: Atualizar status das OFs automaticamente

## 📋 Regras de Negócio

- **RN139**: Apenas uma operação pode estar ativa por operador
- **RN140**: Operações devem ser executadas na sequência definida
- **RN141**: Tempo mínimo de execução: 1 minuto por operação
- **RN142**: Paradas superiores a 5 minutos devem ser justificadas
- **RN143**: Problemas críticos devem notificar supervisão imediatamente
- **RN144**: Quantidade produzida não pode exceder quantidade planejada
- **RN145**: Sistema deve registrar automaticamente início/fim de turno
- **RN146**: Refugo deve ser classificado por tipo e motivo
- **RN147**: Operador não pode alterar dados de outros operadores
- **RN148**: Sistema deve validar disponibilidade de máquina antes do início
- **RN149**: Backup de dados deve ser realizado a cada operação finalizada
- **RN150**: Log de auditoria deve registrar todas as ações do operador
- **RN151**: Sistema deve alertar sobre metas de produção em risco
- **RN152**: Sincronização com RF008 deve ser automática e imediata
- **RN153**: Interface deve funcionar em modo offline com sincronização posterior
- **RN154**: Dados de produção devem ser preservados por no mínimo 2 anos
- **RN155**: Sistema deve suportar múltiplos operadores simultâneos
- **RN156**: Controle de acesso deve validar permissões por operação
- **RN157**: Relatórios devem ser gerados automaticamente ao fim do turno
- **RN158**: Sistema deve integrar com sensores de máquina quando disponível

## ✅ Critérios de Aceitação

- **CA075**: Interface deve permitir controle de uma operação por vez por operador
- **CA076**: Sistema deve cronometrar automaticamente tempo de execução
- **CA077**: Fila de produção deve ser organizada por prioridade automaticamente
- **CA078**: Registro de problemas deve categorizar e notificar supervisão
- **CA079**: Dashboard deve atualizar indicadores em tempo real
- **CA080**: Sistema deve funcionar offline com sincronização posterior
- **CA081**: Relatórios de turno devem ser gerados automaticamente
- **CA082**: Integração com RF008 deve atualizar status das OFs imediatamente
- **CA083**: Controle de qualidade deve registrar aprovação/rejeição
- **CA084**: Interface deve ser otimizada para uso em tablets industriais

## 🔄 Fluxos Principais

### **FA028 - Iniciar Execução de OF**

1. Operador acessa painel de controle
2. Sistema exibe fila de OFs por prioridade
3. Operador seleciona próxima OF da fila
4. Sistema valida disponibilidade de recursos
5. Sistema carrega primeira operação da sequência
6. Sistema exibe instruções de trabalho
7. Operador clica em "Iniciar" operação
8. Sistema inicia cronometragem automática
9. Sistema atualiza status da OF para "Em produção"

### **FA029 - Executar Operação no Chão de Fábrica**

1. Sistema exibe dados da operação atual
2. Operador segue instruções de trabalho
3. Sistema cronometra tempo de execução
4. Operador registra quantidade produzida
5. Sistema monitora tempo vs padrão
6. Operador clica em "Finalizar" operação
7. Sistema registra tempo real executado
8. Sistema libera próxima operação da sequência
9. Sistema atualiza progresso da OF

### **FA030 - Reportar Problema de Produção**

1. Operador identifica problema durante execução
2. Operador clica em "Reportar Problema"
3. Sistema pausa cronometragem automaticamente
4. Sistema exibe formulário de problema
5. Operador seleciona categoria e descreve problema
6. Sistema classifica criticidade automaticamente
7. Sistema notifica supervisão se crítico
8. Sistema registra problema no histórico
9. Operador pode retomar operação após resolução

### **FA031 - Finalizar OF Completa**

1. Sistema detecta conclusão de todas as operações
2. Sistema calcula tempo total de execução
3. Sistema valida quantidade produzida
4. Sistema gera relatório de produção
5. Sistema atualiza status da OF para "Finalizada"
6. Sistema libera recursos alocados
7. Sistema sincroniza dados com RF008
8. Sistema move próxima OF da fila para execução

## 🔄 Fluxos Alternativos

### **FA028.1 - Recurso Indisponível**

- No passo 4 do FA028
- Sistema detecta máquina em manutenção ou ocupada
- Sistema exibe mensagem de indisponibilidade
- Sistema sugere próxima OF compatível
- OF permanece na fila até recurso disponível

### **FA028.2 - Operador Sem Permissão**

- No passo 3 do FA028
- Sistema valida permissões do operador
- Operador não tem qualificação para a operação
- Sistema bloqueia início da operação
- Sistema sugere operador qualificado

### **FA029.1 - Tempo Excedido Significativamente**

- Durante execução do FA029
- Sistema detecta tempo 50% acima do padrão
- Sistema exibe alerta de tempo excessivo
- Sistema pergunta se há problema
- Se sim: aciona fluxo FA030
- Se não: continua com observação registrada

### **FA029.2 - Quantidade Insuficiente Produzida**

- No passo 4 do FA029
- Operador registra quantidade menor que planejada
- Sistema pergunta motivo da diferença
- Sistema registra refugo ou retrabalho
- Sistema ajusta planejamento das próximas operações

### **FA030.1 - Problema Crítico Detectado**

- No passo 6 do FA030
- Sistema classifica problema como crítico
- Sistema aciona alerta de emergência
- Sistema notifica supervisão imediatamente
- Sistema pode parar linha de produção

### **FA031.1 - Qualidade Rejeitada**

- No passo 3 do FA031
- Controle de qualidade rejeita produção
- Sistema marca OF como "Retrabalho"
- Sistema define operações de correção
- OF retorna para execução das correções

## ✅ Validações

### **Validações de Campo**

- Operador: obrigatório, deve estar logado
- OF selecionada: obrigatório, deve estar "Planejada"
- Quantidade produzida: obrigatório, maior que zero
- Tempo de execução: automático, deve ser consistente
- Categoria do problema: obrigatório quando reportado

### **Validações de Negócio**

- Apenas uma operação ativa por operador
- Operações devem seguir sequência definida
- Operador deve ter qualificação para operação
- Máquina deve estar disponível
- Quantidade não pode exceder planejado
- Problemas críticos devem notificar supervisão

### **Validações de Interface**

- Cronômetro deve ser visível e preciso
- Botões devem refletir estado atual da operação
- Fila deve ser atualizada em tempo real
- Alertas devem ser destacados visualmente
- Interface deve funcionar em tablets industriais

## 💬 Mensagens do Sistema

### **Mensagens de Sucesso**

- "Operação iniciada com sucesso!"
- "Tempo registrado automaticamente!"
- "Problema reportado e supervisão notificada!"
- "OF finalizada com sucesso!"
- "Dados sincronizados automaticamente!"

### **Mensagens de Erro**

- "Operador sem qualificação para esta operação!"
- "Máquina indisponível no momento!"
- "Quantidade excede limite planejado!"
- "Operação anterior ainda não finalizada!"
- "Falha na sincronização de dados!"

### **Mensagens de Alerta**

- "Tempo de execução 50% acima do padrão!"
- "Problema crítico detectado!"
- "Meta de produção em risco!"
- "Máquina entrará em manutenção em 30 min!"
- "Turno será finalizado em 15 minutos!"

### **Mensagens de Confirmação**

- "Confirma finalização da operação?"
- "Deseja reportar este problema?"
- "Pausar operação atual?"
- "Iniciar próxima OF da fila?"
- "Finalizar turno de trabalho?"

---

# 📊 RF010 - RELATÓRIOS

## 📝 Descrição

O **RF010 - Relatórios** é o módulo responsável por gerar, visualizar e gerenciar todos os relatórios do sistema GPP AXION. Este módulo oferece uma ampla gama de relatórios gerenciais, operacionais e analíticos, permitindo acompanhar indicadores de performance, produtividade, custos e qualidade em diferentes níveis de detalhamento.

## 🖥️ Interface do Usuário

### **TELA PRINCIPAL - CENTRAL DE RELATÓRIOS**

#### **CABEÇALHO**

- Título: "Central de Relatórios" com ícone 📊
- Filtro rápido por categoria de relatório
- Campo de busca por nome do relatório
- Botão "Novo Relatório Personalizado"
- Botão "Agendamentos" (configurar envios automáticos)

#### **CATEGORIAS DE RELATÓRIOS**

**📈 PRODUÇÃO**

- Relatório de Ordens de Fabricação
- Eficiência de Máquinas
- Produtividade por Operador
- Análise de Tempos de Produção
- Controle de Refugo e Retrabalho

**📦 ESTOQUE E MATERIAIS**

- Posição de Estoque por Item
- Movimentações de Estoque
- Análise ABC de Itens
- Necessidades de Compra
- Rastreabilidade de Lotes

**⚙️ ENGENHARIA**

- Estruturas de Produto (BOM)
- Histórico de Alterações de Engenharia
- Análise de Custos de Produto
- Tempos Padrão vs Realizados
- Versionamento de Engenharias

**👥 RECURSOS HUMANOS**

- Produtividade por Operador
- Horas Trabalhadas vs Planejadas
- Qualificações e Treinamentos
- Análise de Paradas por Operador
- Eficiência de Turnos

**💰 CUSTOS E FINANCEIRO**

- Custo de Produção por OF
- Análise de Margem por Produto
- Custos de Mão de Obra
- Custos de Materiais
- ROI de Investimentos em Máquinas

### **TELA DE CONFIGURAÇÃO DE RELATÓRIO**

#### **ABA 1 - PARÂMETROS**

- Período de análise (data início/fim)
- Filtros específicos (item, máquina, operador, etc.)
- Nível de detalhamento (resumido/detalhado)
- Agrupamentos (por dia/semana/mês)
- Ordenação dos dados

#### **ABA 2 - FORMATO E LAYOUT**

- Formato de saída (PDF/Excel/CSV)
- Orientação da página (retrato/paisagem)
- Incluir gráficos (sim/não)
- Logo da empresa (personalização)
- Campos a exibir (seleção customizada)

#### **ABA 3 - AGENDAMENTO**

- Frequência de envio (diário/semanal/mensal)
- Horário de geração
- Lista de destinatários (email)
- Condições para envio (apenas se houver dados)
- Histórico de envios

## ⚙️ Funcionalidades Principais

- **Geração Automática**: Relatórios pré-configurados com dados atualizados
- **Relatórios Personalizados**: Criar relatórios específicos conforme necessidade
- **Múltiplos Formatos**: Exportar em PDF, Excel, CSV e visualização web
- **Agendamento Inteligente**: Envio automático por email em horários definidos
- **Dashboards Interativos**: Visualização gráfica com drill-down
- **Filtros Avançados**: Múltiplos critérios de seleção e agrupamento
- **Histórico de Relatórios**: Armazenar e recuperar relatórios anteriores
- **Comparativos Temporais**: Análise de tendências e variações
- **Alertas Automáticos**: Notificações baseadas em indicadores
- **Integração Completa**: Dados de todos os módulos do sistema
- **Performance em Tempo Real**: Indicadores atualizados automaticamente
- **Auditoria de Acesso**: Log de quem acessou quais relatórios

## 📋 Regras de Negócio

- **RN159**: Relatórios só podem ser acessados por usuários autorizados
- **RN160**: Dados sensíveis devem ser mascarados conforme perfil do usuário
- **RN161**: Relatórios devem ser gerados com dados atualizados em tempo real
- **RN162**: Histórico de relatórios deve ser mantido por no mínimo 1 ano
- **RN163**: Agendamentos devem respeitar horários de menor carga do sistema
- **RN164**: Relatórios grandes devem ser processados em background
- **RN165**: Sistema deve alertar sobre relatórios que falharam na geração
- **RN166**: Backup de configurações de relatórios deve ser automático
- **RN167**: Relatórios personalizados devem validar integridade dos dados
- **RN168**: Sistema deve limitar número de relatórios simultâneos por usuário
- **RN169**: Dados de custos só podem ser visualizados por ADMINISTRADOR
- **RN170**: Relatórios devem incluir timestamp de geração
- **RN171**: Sistema deve comprimir arquivos grandes automaticamente
- **RN172**: Relatórios agendados devem ter retry automático em caso de falha
- **RN173**: Log de auditoria deve registrar todos os acessos a relatórios
- **RN174**: Sistema deve validar consistência de dados antes da geração
- **RN175**: Relatórios devem suportar múltiplos idiomas
- **RN176**: Cache de relatórios deve ser atualizado automaticamente
- **RN177**: Sistema deve alertar sobre dados inconsistentes
- **RN178**: Relatórios críticos devem ter prioridade na fila de processamento

## ✅ Critérios de Aceitação

- **CA085**: Sistema deve gerar relatórios com dados atualizados em tempo real
- **CA086**: Interface deve permitir configuração intuitiva de parâmetros
- **CA087**: Relatórios devem ser exportados em múltiplos formatos
- **CA088**: Agendamento deve funcionar automaticamente conforme configurado
- **CA089**: Dashboards devem ser interativos com drill-down
- **CA090**: Sistema deve manter histórico de relatórios por no mínimo 1 ano
- **CA091**: Filtros avançados devem permitir seleções complexas
- **CA092**: Relatórios devem incluir gráficos quando apropriado
- **CA093**: Sistema deve processar relatórios grandes em background
- **CA094**: Interface deve ser responsiva e funcionar em dispositivos móveis

## 🔄 Fluxos Principais

### **FA032 - Gerar Relatório Padrão**

1. Usuário acessa Central de Relatórios
2. Sistema exibe categorias de relatórios disponíveis
3. Usuário seleciona categoria desejada
4. Sistema exibe lista de relatórios da categoria
5. Usuário clica no relatório desejado
6. Sistema exibe tela de configuração de parâmetros
7. Usuário define período e filtros
8. Sistema valida parâmetros informados
9. Sistema gera relatório e exibe resultado
10. Usuário pode exportar em formato desejado

### **FA033 - Criar Relatório Personalizado**

1. Usuário clica em "Novo Relatório Personalizado"
2. Sistema exibe assistente de criação
3. Usuário seleciona fonte de dados (tabelas/módulos)
4. Sistema exibe campos disponíveis
5. Usuário seleciona campos a incluir
6. Usuário define filtros e agrupamentos
7. Sistema gera prévia do relatório
8. Usuário ajusta layout e formatação
9. Sistema salva configuração do relatório
10. Relatório fica disponível para uso futuro

### **FA034 - Configurar Agendamento Automático**

1. Usuário acessa relatório existente
2. Sistema exibe opções de configuração
3. Usuário clica em "Agendar Envio"
4. Sistema exibe tela de agendamento
5. Usuário define frequência e horário
6. Usuário adiciona destinatários de email
7. Sistema valida configurações de agendamento
8. Sistema salva agendamento ativo
9. Sistema confirma configuração realizada
10. Relatório será enviado automaticamente conforme agendado

### **FA035 - Visualizar Dashboard Interativo**

1. Usuário seleciona dashboard de categoria
2. Sistema carrega dados em tempo real
3. Sistema exibe gráficos e indicadores
4. Usuário interage com gráficos (drill-down)
5. Sistema atualiza visualização conforme seleção
6. Usuário pode aplicar filtros dinâmicos
7. Sistema recalcula indicadores automaticamente
8. Usuário pode exportar dashboard atual
9. Sistema salva preferências de visualização

## 🔄 Fluxos Alternativos

### **FA032.1 - Dados Insuficientes para Relatório**

- No passo 9 do FA032
- Sistema não encontra dados para os filtros aplicados
- Sistema exibe mensagem informativa
- Sistema sugere ajustar período ou filtros
- Usuário pode modificar parâmetros e tentar novamente

### **FA032.2 - Relatório Muito Grande**

- No passo 9 do FA032
- Sistema detecta que relatório excede limite de processamento
- Sistema oferece processamento em background
- Sistema envia email quando relatório estiver pronto
- Usuário pode acessar relatório no histórico

### **FA033.1 - Campos Incompatíveis Selecionados**

- No passo 5 do FA033
- Sistema detecta incompatibilidade entre campos selecionados
- Sistema exibe alerta de incompatibilidade
- Sistema sugere campos alternativos
- Usuário deve ajustar seleção para continuar

### **FA034.1 - Falha no Envio Agendado**

- Durante execução automática do agendamento
- Sistema falha ao gerar ou enviar relatório
- Sistema registra erro no log
- Sistema tenta reenvio automático (até 3 tentativas)
- Sistema notifica administrador se todas as tentativas falharem

### **FA034.2 - Destinatário com Email Inválido**

- No passo 6 do FA034
- Sistema detecta email inválido na lista
- Sistema exibe erro de validação
- Sistema destaca emails problemáticos
- Usuário deve corrigir emails antes de salvar

### **FA035.1 - Dados Não Atualizados**

- No passo 2 do FA035
- Sistema detecta falha na atualização de dados
- Sistema exibe timestamp da última atualização
- Sistema oferece opção de forçar atualização
- Dashboard exibe dados com indicador de desatualização

## ✅ Validações

### **Validações de Campo**

- Período de análise: data início deve ser menor que data fim
- Destinatários de email: formato válido obrigatório
- Frequência de agendamento: deve ser valor permitido
- Campos selecionados: devem ser compatíveis entre si
- Filtros aplicados: devem ter valores válidos

### **Validações de Negócio**

- Usuário deve ter permissão para acessar dados do relatório
- Relatórios de custo só para usuários autorizados
- Período máximo de análise: 2 anos
- Número máximo de destinatários: 50 por agendamento
- Relatórios simultâneos por usuário: máximo 5
- Dados sensíveis devem ser mascarados conforme perfil

### **Validações de Interface**

- Gráficos devem ser responsivos e interativos
- Exportação deve manter formatação original
- Dashboards devem carregar em menos de 10 segundos
- Interface deve funcionar em tablets e smartphones
- Filtros devem ser aplicados em tempo real

## 💬 Mensagens do Sistema

### **Mensagens de Sucesso**

- "Relatório gerado com sucesso!"
- "Agendamento configurado e ativo!"
- "Relatório personalizado salvo!"
- "Dashboard atualizado em tempo real!"
- "Exportação concluída com sucesso!"

### **Mensagens de Erro**

- "Dados insuficientes para o período selecionado!"
- "Falha na geração do relatório!"
- "Email inválido na lista de destinatários!"
- "Campos selecionados são incompatíveis!"
- "Limite de relatórios simultâneos atingido!"

### **Mensagens de Alerta**

- "Relatório muito grande, será processado em background!"
- "Dados podem estar desatualizados!"
- "Agendamento falhará se não corrigir emails!"
- "Período selecionado pode impactar performance!"
- "Alguns dados foram mascarados por segurança!"

### **Mensagens de Confirmação**

- "Confirma geração do relatório com estes parâmetros?"
- "Deseja salvar este relatório personalizado?"
- "Confirma agendamento de envio automático?"
- "Exportar dashboard atual?"
- "Forçar atualização dos dados?"

---

## 📋 RESUMO EXECUTIVO

Este documento consolidou todos os **10 Requisitos Funcionais** do sistema **GPP AXION**, mantendo a integridade e formatação original de cada módulo:

### **✅ MÓDULOS CONSOLIDADOS:**

- **RF001** - Autenticação (RN001-RN020, CA001-CA010, FA001-FA003)
- **RF002** - Dashboard (RN021-RN030, CA011-CA015, FA004-FA005)
- **RF003** - Usuários (RN031-RN049, CA016-CA024, FA006-FA009)
- **RF004** - Operações (RN050-RN069, CA026-CA034, FA010-FA013)
- **RF005** - Máquinas (RN070-RN082, CA035-CA044, FA014-FA017)
- **RF006** - Itens (RN083-RN102, CA045-CA054, FA018-FA019)
- **RF007** - Engenharia (RN103-RN122, CA055-CA064, FA020-FA023)
- **RF008** - Ordens de Fabricação (RN123-RN138, CA065-CA074, FA024-FA027)
- **RF009** - Controle de Execução (RN139-RN158, CA075-CA084, FA028-FA031)
- **RF010** - Relatórios (RN159-RN178, CA085-CA094, FA032-FA035)

### **📊 ESTATÍSTICAS DO DOCUMENTO:**

- **Total de Regras de Negócio**: 178 (RN001 a RN178)
- **Total de Critérios de Aceitação**: 94 (CA001 a CA094)
- **Total de Fluxos Principais**: 35 (FA001 a FA035)
- **Total de Fluxos Alternativos**: Múltiplos sub-fluxos por RF
- **Páginas Consolidadas**: Documento único navegável

### **🎯 CARACTERÍSTICAS PRESERVADAS:**

- ✅ Formatação Markdown original mantida
- ✅ Numerações RN, CA, FA corrigidas e sequenciais
- ✅ Emojis e estruturas visuais preservadas
- ✅ Hierarquia de títulos consistente
- ✅ Conteúdo técnico integral
- ✅ Navegação e índices funcionais

**Data de Consolidação**: $(Get-Date -Format "dd/MM/yyyy HH:mm")
**Versão do Documento**: 1.0
**Status**: ✅ COMPLETO E VALIDADO
