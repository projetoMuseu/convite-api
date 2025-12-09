# 🎉 Event Invitation System API

Sistema completo de gerenciamento de convites para eventos com confirmação única de presença, QR Code de acesso e controle de acompanhantes.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-316192.svg)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 📋 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Regras de Negócio](#-regras-de-negócio)
- [Tecnologias](#-tecnologias)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Executando o Projeto](#-executando-o-projeto)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Endpoints da API](#-endpoints-da-api)
- [Autenticação](#-autenticação)
- [Scripts Disponíveis](#-scripts-disponíveis)
- [Documentação Swagger](#-documentação-swagger)
- [Deploy](#-deploy)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

---

## 📖 Sobre o Projeto

O **Event Invitation System** é uma API RESTful completa para gerenciamento de eventos e convites. O sistema permite que organizadores criem eventos, cadastrem convidados, enviem convites personalizados e controlem a entrada através de QR Codes únicos.

### ✨ Funcionalidades Principais

- 🎫 **Gestão de Eventos:** Criação e gerenciamento completo de eventos
- 👥 **Gestão de Convidados:** Cadastro com códigos únicos (ex: XLR8, AB12)
- ✅ **Confirmação Única:** Cada convidado pode responder apenas uma vez
- ❌ **Recusa de Convite:** Sistema registra recusas e impede alterações
- 📱 **QR Code:** Geração automática para convidados confirmados
- 🤝 **Sistema de Acompanhantes:** Vinculação inteligente com validações
- 🚪 **Check-in:** Validação de QR Code na portaria
- 🔐 **Autenticação Completa:** Senha + Google OAuth + Recuperação
- 📧 **Verificação de E-mail:** Sistema completo com reenvio
- 📚 **Documentação:** Swagger UI interativo

---

## 📜 Regras de Negócio

### 1️⃣ Sistema de Convites

- Cada convidado recebe um **código único** de 4 caracteres (ex: `XLR8`)
- O código é gerado automaticamente usando caracteres alfanuméricos (exceto caracteres confusos: 0, O, I, 1)
- Cada convidado possui um **link exclusivo** para confirmação: `/public/guest/:code`

### 2️⃣ Confirmação de Presença

**Regra Principal:** Resposta única e imutável

- ✅ O convidado pode confirmar presença **apenas uma vez**
- ❌ O convidado pode recusar o convite **apenas uma vez**
- 🔒 Após responder (confirmar ou recusar), **não é possível alterar**
- 🛡️ Validações existem no **frontend e backend**
- 👨‍💼 Apenas o **organizador** pode alterar manualmente via painel admin

**Restrições de Confirmação:**

- ❌ **Evento Cancelado:** Não permite confirmação/recusa
- ❌ **Evento já Ocorreu:** Não permite confirmação/recusa
- ❌ **Prazo Expirado:** Se o organizador definiu `confirmationDeadline`, não permite após a data
- ❌ **Já Respondeu:** Não permite alterar resposta (PENDING → CONFIRMED ou DECLINED é permanente)

**Fluxo de Confirmação:**
```
1. Convidado acessa link ou insere código manualmente
2. Status inicial: PENDING
3. Escolhe: "Confirmar presença" ou "Não poderei comparecer"
4. Status final: CONFIRMED ou DECLINED
5. Sistema bloqueia novas tentativas de resposta
```

**Após Confirmar:**
- Exibe mensagem de confirmação personalizada
- Gera QR Code único automaticamente
- QR Code permanece disponível para acesso futuro
- Libera funcionalidade de adicionar acompanhante (opcional)

**Após Recusar:**
- Exibe mensagem de agradecimento
- Informa que alterações devem ser feitas pelo organizador
- Exibe links de contato (WhatsApp e/ou e-mail do anfitrião)
- QR Code não é gerado

### 3️⃣ Sistema de Acompanhantes

**Regra Principal:** Controle inteligente de vínculos

✅ **Pode adicionar acompanhante SE:**
- O acompanhante está com status `PENDING` (ainda não respondeu), **OU**
- O acompanhante está com status `CONFIRMED` (já confirmou presença)
- O acompanhante pertence ao **mesmo evento**
- O convidado principal **não possui outro acompanhante**
- O acompanhante **não está vinculado a outro convidado**

❌ **NÃO pode adicionar acompanhante SE:**
- O acompanhante já **recusou o convite** (`DECLINED`)
  - Mensagem: *"Não é possível adicionar este convidado como acompanhante, pois ele já informou que não comparecerá ao evento"*
- Tentar adicionar **a si mesmo** como acompanhante
  - Mensagem: *"Você não pode se adicionar como seu próprio acompanhante"*
- O acompanhante é de **outro evento**
  - Mensagem: *"Os convidados devem ser do mesmo evento"*

**Validações implementadas em:**
- ✅ Frontend (feedback imediato ao usuário)
- ✅ Backend (segurança e consistência dos dados)

### 4️⃣ QR Code

**Formato do QR Code:**
```
eventSlug|guestCode|timestamp
Exemplo: aniversario-levi|XLR8|1762747830057
```

**Regras:**
- QR Code é gerado **apenas para convidados confirmados**
- Formato: Data URL (base64) - pode ser exibido diretamente em `<img>`
- Contém: slug do evento, código do convidado e timestamp de geração
- Único e seguro contra falsificações

**Validação na Portaria:**
1. Scanner lê o QR Code
2. Sistema valida formato e parse dos dados
3. Busca convidado no banco de dados
4. Verifica se o evento corresponde (via slug)
5. Confirma status `CONFIRMED`
6. Verifica se evento não foi cancelado
7. Registra check-in (se ainda não realizado)
8. Permite ou bloqueia entrada

**Restrições de QR Code:**
- ❌ **Evento Cancelado:** QR Code não funciona
- ✅ **Evento já Ocorreu:** QR Code ainda funciona (para registro)
- ✅ **Prazo Expirado:** QR Code ainda funciona (prazo é só para confirmação)

### 5️⃣ Check-in

**Regras:**
- Apenas convidados com status `CONFIRMED` podem fazer check-in
- Check-in só pode ser feito **no dia do evento ou após**
- Check-in é registrado com data/hora exata
- Não é possível fazer check-in duplicado
- Sistema identifica check-ins já realizados
- **Evento cancelado:** Check-in bloqueado

### 6️⃣ Cancelamento e Status de Eventos

**Status possíveis:**
- `ACTIVE` - Evento ativo e aceitando confirmações
- `CANCELLED` - Evento cancelado pelo organizador
- `COMPLETED` - Evento concluído (opcional, para histórico)

**Evento Cancelado:**
- ❌ Não permite confirmação/recusa de presença
- ❌ QR Codes não funcionam
- ❌ Check-in bloqueado
- 📧 Organizador deve notificar convidados (manual)

**Evento já Ocorreu:**
- ❌ Não permite confirmação/recusa
- ✅ QR Code ainda funciona
- ✅ Check-in permitido

**Prazo de Confirmação (`confirmationDeadline`):**
- Opcional, definido pelo organizador
- Após a data limite, confirmações são bloqueadas
- QR Code e check-in continuam funcionando

---

## 🔐 Sistema de Autenticação

### **Autenticação Tradicional (E-mail + Senha)**

✅ **Registro com Senha:**
- Senha com mínimo 8 caracteres
- Deve conter: maiúscula, minúscula e número
- Hash bcrypt (salt rounds: 10)
- E-mail de verificação enviado automaticamente

✅ **Login com Senha:**
- Validação de e-mail e senha
- Retorna JWT token (válido por 7 dias)
- Aviso se e-mail não foi verificado

### **Verificação de E-mail**

✅ **Ao se Cadastrar:**
- E-mail com link de verificação enviado
- Token único de 64 caracteres (hex)
- Link válido sem expiração (até ser usado)
- Usuário pode fazer login mesmo sem verificar, mas recebe aviso

✅ **Reenvio de Verificação:**
- Disponível se e-mail ainda não foi verificado
- Gera novo token
- Pode ser solicitado quantas vezes necessário
- Endpoint: `POST /api/auth/resend-verification`

### **Recuperação de Senha**

✅ **Esqueci Minha Senha:**
- E-mail com link de redefinição
- Token único válido por **1 hora**
- Não revela se e-mail existe (segurança)
- Após trocar senha, e-mail de confirmação é enviado

✅ **Redefinir Senha:**
- Token validado no backend
- Nova senha com mesmas regras de força
- Token invalidado após uso
- E-mail de confirmação automático

### **Google OAuth 2.0**

✅ **Login Social:**
- E-mail automaticamente verificado
- Não possui senha (só pode logar via Google)
- Se tentar login tradicional, recebe mensagem:
  - *"Esta conta foi criada com Google. Use o botão 'Entrar com Google'"*

❌ **Separação de Contas:**
- Se criar conta com senha E depois tentar Google com mesmo e-mail: **bloqueado**
- Se criar conta com Google E depois tentar senha: **bloqueado**
- São métodos **exclusivos** por segurança

### **Tokens JWT**

- Algoritmo: HS256
- Expiração: 7 dias (configurável)
- Payload: `{ userId, email }`
- Enviado no header: `Authorization: Bearer TOKEN`

### **Segurança**

✅ **Implementado:**
- Hash de senha (bcrypt, 10 rounds)
- Tokens únicos criptograficamente seguros
- Validação de força de senha
- Rate limiting recomendado (não implementado)
- CORS configurado
- Sanitização de entrada (Zod)

❌ **Não Implementado (futuro):**
- Rate limiting (proteção contra brute force)
- Captcha no registro/login
- 2FA (Two-Factor Authentication)
- Logs de tentativas de login
- Bloqueio temporário após X tentativas

---

## 🚀 Tecnologias

### Backend
- **Node.js** (v18+) - Runtime JavaScript
- **TypeScript** - Superset JavaScript com tipagem estática
- **Express** - Framework web minimalista
- **Prisma ORM** - ORM moderno para Node.js e TypeScript
- **PostgreSQL** - Banco de dados relacional

### Autenticação & Segurança
- **JWT (jsonwebtoken)** - Tokens de autenticação
- **bcryptjs** - Hash de senhas
- **Passport.js** - Middleware de autenticação
- **Google OAuth 2.0** - Login social

### E-mail
- **Nodemailer** - Envio de e-mails
- Suporte para: Gmail, Mailtrap, SendGrid, AWS SES, etc.

### Utilitários
- **Zod** - Validação de schemas e tipos
- **QRCode** - Geração de QR Codes
- **Nanoid** - Geração de códigos únicos
- **Swagger** - Documentação interativa da API

### DevOps
- **Docker & Docker Compose** - Containerização
- **ESLint** - Linter para código consistente
- **Prettier** - Formatação automática de código

---

## ⚙️ Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** v18 ou superior - [Download](https://nodejs.org/)
- **npm** ou **yarn** - Gerenciador de pacotes
- **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop/)
- **Git** - [Download](https://git-scm.com/)

---

## 📦 Instalação

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/event-invitation-api.git
cd event-invitation-api
```

### 2. Instale as dependências
```bash
npm install
```

---

## 🔧 Configuração

### 1. Configure as variáveis de ambiente

Copie o arquivo de exemplo e edite com suas credenciais:
```bash
cp .env.example .env
```

### 2. Edite o arquivo `.env`
```env
# Database
DATABASE_URL="postgresql://postgres:root@localhost:5432/event_invitation?schema=public"

# Server
PORT=3333
NODE_ENV=development

# Frontend URL (CORS)
FRONTEND_URL=http://localhost:5173

# JWT
JWT_SECRET=sua_chave_secreta_super_segura_aqui_mude_em_producao
JWT_EXPIRES_IN=7d

# Google OAuth (opcional - para login social)
GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3333/api/auth/google/callback

# E-mail (SMTP) - Escolha uma opção abaixo

# Opção 1: Gmail (recomendado para desenvolvimento)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seu-email@gmail.com
SMTP_PASS=sua-senha-de-app-do-gmail

# Opção 2: Mailtrap (teste sem enviar e-mails reais)
# SMTP_HOST=smtp.mailtrap.io
# SMTP_PORT=2525
# SMTP_USER=seu-user-mailtrap
# SMTP_PASS=sua-senha-mailtrap

# Opção 3: SendGrid, AWS SES, etc (produção)
# Veja documentação do provedor

# Remetente dos e-mails
EMAIL_FROM=noreply@eventinvitation.com
EMAIL_FROM_NAME=Event Invitation System
```

### 3. Configurar E-mail

#### **Opção A: Gmail (Desenvolvimento)**

1. Acesse: https://myaccount.google.com/security
2. Ative **Verificação em duas etapas**
3. Vá em **Senhas de app**
4. Gere uma senha para "Mail"
5. Use a senha gerada no `.env` (`SMTP_PASS`)

#### **Opção B: Mailtrap (Testes)**

1. Cadastre-se em: https://mailtrap.io
2. Pegue as credenciais SMTP do inbox
3. Configure no `.env`

Mailtrap captura todos os e-mails enviados, sem enviar de verdade. Perfeito para testes!

#### **Opção C: Produção (SendGrid, AWS SES, etc.)**

Consulte a documentação do provedor escolhido.

### 4. Configure Google OAuth (Opcional)

Se desejar usar login com Google:

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto
3. Ative a **Google+ API**
4. Vá em **Credentials** → **Create Credentials** → **OAuth client ID**
5. Configure:
   - **Application type:** Web application
   - **Authorized redirect URIs:** `http://localhost:3333/api/auth/google/callback`
6. Copie **Client ID** e **Client Secret** para o `.env`

---

## 🏃 Executando o Projeto

### Método Completo (Recomendado)

Execute todos os passos automaticamente:
```bash
# 1. Subir banco de dados PostgreSQL no Docker
npm run docker:up

# 2. Aguardar ~5 segundos para o banco inicializar

# 3. Gerar Prisma Client, criar migrations e popular banco
npm run db:setup

# 4. Iniciar servidor em modo desenvolvimento
npm run dev
```

### Método Manual (Passo a Passo)
```bash
# 1. Subir PostgreSQL
npm run docker:up

# 2. Gerar Prisma Client
npm run prisma:generate

# 3. Criar migrations
npm run prisma:migrate

# 4. Popular banco com dados de teste
npm run prisma:seed

# 5. Iniciar servidor
npm run dev
```

### ✅ Servidor Rodando!

Você verá no terminal:
```
🚀 Server running on http://localhost:3333
📚 API available at http://localhost:3333/api
📖 Swagger Docs: http://localhost:3333/api-docs
🔐 Google OAuth: http://localhost:3333/api/auth/google
✅ Servidor de e-mail pronto para enviar mensagens
```

**Endpoints disponíveis:**
- Health Check: http://localhost:3333/health
- Swagger Docs: http://localhost:3333/api-docs
- Teste Google OAuth: http://localhost:3333/test-google-auth.html

---

## 📁 Estrutura do Projeto
```
event-invitation-api/
├── prisma/
│   ├── migrations/           # Migrations do banco de dados
│   ├── schema.prisma         # Schema do Prisma (modelos)
│   └── seed.ts               # Script de seed (dados iniciais)
├── public/
│   └── test-google-auth.html # Página de teste OAuth
├── src/
│   ├── config/
│   │   ├── database.ts       # Configuração Prisma Client
│   │   ├── email.ts          # Configuração Nodemailer
│   │   ├── passport.ts       # Configuração Google OAuth
│   │   └── swagger.ts        # Configuração Swagger
│   ├── controllers/          # Controllers (handlers HTTP)
│   │   ├── AuthController.ts
│   │   ├── EventController.ts
│   │   ├── GuestController.ts
│   │   └── PublicController.ts
│   ├── entities/             # Interfaces e tipos TypeScript
│   │   ├── Auth.ts
│   │   ├── Event.ts
│   │   └── Guest.ts
│   ├── middlewares/          # Middlewares (autenticação, etc)
│   │   └── authMiddleware.ts
│   ├── repositories/         # Camada de acesso ao banco
│   │   ├── EventRepository.ts
│   │   ├── GuestRepository.ts
│   │   └── UserRepository.ts
│   ├── routes/               # Definição de rotas
│   │   ├── authRoutes.ts
│   │   ├── eventRoutes.ts
│   │   ├── guestRoutes.ts
│   │   ├── publicRoutes.ts
│   │   └── index.ts
│   ├── services/             # Regras de negócio
│   │   ├── AuthService.ts
│   │   ├── EmailService.ts
│   │   ├── EventService.ts
│   │   └── GuestService.ts
│   ├── utils/                # Utilitários
│   │   ├── codeGenerator.ts  # Gerador de códigos únicos
│   │   ├── jwtHelper.ts      # Helper JWT
│   │   ├── passwordHelper.ts # Helper de senha (bcrypt)
│   │   ├── qrCodeGenerator.ts # Gerador de QR Codes
│   │   └── tokenGenerator.ts # Gerador de tokens
│   ├── validators/           # Schemas de validação (Zod)
│   │   ├── authValidator.ts
│   │   ├── eventValidator.ts
│   │   └── guestValidator.ts
│   └── server.ts             # Entry point da aplicação
├── .env                      # Variáveis de ambiente (não commitado)
├── .env.example              # Exemplo de variáveis
├── .gitignore
├── docker-compose.yml        # Configuração Docker
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🌐 Endpoints da API

### 📍 Rotas Públicas (sem autenticação)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/public/events/:slug` | Buscar evento por slug |
| `GET` | `/api/public/guest/:code` | Buscar convidado por código |
| `POST` | `/api/public/confirm` | Confirmar presença |
| `POST` | `/api/public/decline` | Recusar convite |
| `GET` | `/api/public/qrcode/:code` | Gerar QR Code (confirmados) |

### 🔐 Rotas de Autenticação

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/auth/register` | Registrar novo usuário |
| `POST` | `/api/auth/login` | Login com e-mail e senha |
| `GET` | `/api/auth/verify-email?token=xxx` | Verificar e-mail |
| `POST` | `/api/auth/resend-verification` | Reenviar e-mail de verificação |
| `POST` | `/api/auth/forgot-password` | Solicitar recuperação de senha |
| `POST` | `/api/auth/reset-password` | Redefinir senha |
| `GET` | `/api/auth/profile` | Buscar perfil (protegido) |
| `GET` | `/api/auth/google` | Iniciar OAuth Google |
| `GET` | `/api/auth/google/callback` | Callback OAuth Google |

### 🎫 Rotas de Eventos (requer autenticação)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/events` | Criar evento |
| `GET` | `/api/events` | Listar eventos do usuário |
| `GET` | `/api/events/:id` | Buscar evento por ID |
| `GET` | `/api/events/slug/:slug` | Buscar evento por slug |
| `PUT` | `/api/events/:id` | Atualizar evento |
| `DELETE` | `/api/events/:id` | Deletar evento |
| `PATCH` | `/api/events/:id/cancel` | Cancelar evento |

### 👥 Rotas de Convidados (requer autenticação)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/guests` | Criar convidado |
| `GET` | `/api/guests?eventId=xxx` | Listar convidados do evento |
| `GET` | `/api/guests/:id` | Buscar convidado por ID |
| `GET` | `/api/guests/code/:code` | Buscar convidado por código |
| `PUT` | `/api/guests/:id` | Atualizar convidado |
| `DELETE` | `/api/guests/:id` | Deletar convidado |
| `POST` | `/api/guests/confirm` | Confirmar presença (admin) |
| `POST` | `/api/guests/decline` | Recusar convite (admin) |
| `POST` | `/api/guests/companion/add` | Adicionar acompanhante |
| `POST` | `/api/guests/companion/remove` | Remover acompanhante |
| `GET` | `/api/guests/qrcode/:code` | Gerar QR Code |
| `POST` | `/api/guests/qrcode/validate` | Validar QR Code |
| `POST` | `/api/guests/checkin` | Registrar check-in |

---

## 🔐 Autenticação

### JWT (JSON Web Token)

Todas as rotas administrativas requerem autenticação via JWT.

**Como usar:**

1. Registre-se ou faça login:
```bash
POST /api/auth/register
{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "SenhaForte123"
}
```

2. Copie o token da resposta

3. Adicione o token no header das requisições:
```
Authorization: Bearer SEU_TOKEN_AQUI
```

### Verificação de E-mail

Após registrar, um e-mail é enviado com link de verificação:
```
http://localhost:5173/auth/verify-email?token=XXXXX
```

**Se o link expirar ou não chegar:**
```bash
POST /api/auth/resend-verification
{
  "email": "joao@example.com"
}
```

### Recuperação de Senha

**1. Solicitar recuperação:**
```bash
POST /api/auth/forgot-password
{
  "email": "joao@example.com"
}
```

Você receberá um e-mail com link válido por **1 hora**.

**2. Redefinir senha:**
```bash
POST /api/auth/reset-password
{
  "token": "TOKEN_DO_EMAIL",
  "newPassword": "NovaSenhaForte456"
}
```

### Google OAuth 2.0

Login social com conta Google:

1. Acesse: `http://localhost:3333/api/auth/google`
2. Autorize o aplicativo
3. Será redirecionado com o token JWT

**Importante:** Contas criadas via Google **não possuem senha** e só podem fazer login via Google.

---

## 📜 Scripts Disponíveis

### Desenvolvimento
```bash
npm run dev              # Iniciar servidor em modo desenvolvimento
npm run build            # Compilar TypeScript para produção
npm run start            # Iniciar servidor em produção
```

### Docker
```bash
npm run docker:up        # Subir containers (PostgreSQL + Adminer)
npm run docker:down      # Parar containers
npm run docker:logs      # Ver logs do PostgreSQL
npm run docker:restart   # Reiniciar PostgreSQL
npm run docker:clean     # Remover containers e volumes
```

### Prisma / Banco de Dados
```bash
npm run prisma:generate  # Gerar Prisma Client
npm run prisma:migrate   # Criar nova migration
npm run prisma:studio    # Abrir Prisma Studio (GUI)
npm run prisma:seed      # Popular banco com dados de teste
npm run prisma:reset     # Resetar banco (CUIDADO!)
npm run db:setup         # Setup completo (docker + prisma + seed)
```

### Code Quality
```bash
npm run lint             # Executar ESLint
npm run lint:fix         # Corrigir problemas ESLint automaticamente
npm run format           # Formatar código com Prettier
```

---

## 📖 Documentação Swagger

Acesse a documentação interativa em: **http://localhost:3333/api-docs**

### Como usar o Swagger:

1. **Registrar usuário:**
   - Expanda `POST /api/auth/register`
   - Clique em "Try it out"
   - Preencha os dados e execute
   - **Copie o token** da resposta

2. **Autenticar:**
   - Clique no botão **"Authorize"** 🔒 (topo direito)
   - Cole o token no formato: `Bearer SEU_TOKEN`
   - Clique em "Authorize"

3. **Testar endpoints protegidos:**
   - Agora você pode testar qualquer endpoint que requer autenticação
   - Clique em "Try it out" em qualquer rota
   - Preencha os dados e execute

### Ferramentas Adicionais

**Prisma Studio** (GUI para o banco):
```bash
npm run prisma:studio
```
Acesse: http://localhost:5555

**Adminer** (alternativa ao Prisma Studio):

Acesse: http://localhost:8080
- Sistema: PostgreSQL
- Servidor: postgres
- Usuário: postgres
- Senha: root
- Base de dados: event_invitation

---

## 🧪 Dados de Teste (Seed)

Após executar `npm run prisma:seed`, o banco será populado com:

### Usuário de Teste
- **E-mail:** admin@teste.com
- **Senha:** Admin123
- **Status:** E-mail verificado ✅

### Evento de Teste
- **Nome:** Aniversário do Levi
- **Slug:** aniversario-levi
- **Data:** 2025-12-15 às 18:00
- **Local:** Salão de Festas XYZ
- **Prazo Confirmação:** 2025-12-10 23:59

### Convidados de Teste

| Nome | E-mail | Telefone | Código | Status |
|------|--------|----------|--------|--------|
| João Silva | joao@teste.com | 11999999999 | XLR8 | PENDING |
| Maria Santos | maria@teste.com | 11988888888 | AB12 | PENDING |
| Pedro Costa | - | 11977777777 | CD34 | PENDING |
| Ana Paula | ana@teste.com | - | EF56 | PENDING |

**Teste o fluxo completo:**
```bash
# 1. Login
POST /api/auth/login
{
  "email": "admin@teste.com",
  "password": "Admin123"
}

# 2. Confirmar presença
POST /api/public/confirm
{ "code": "XLR8" }

# 3. Gerar QR Code
GET /api/public/qrcode/XLR8

# 4. Adicionar acompanhante
POST /api/guests/companion/add
{
  "guestCode": "XLR8",
  "companionCode": "AB12"
}
```

---

## 🚢 Deploy

### Preparação para Produção

1. **Variáveis de Ambiente:**
   - Altere `JWT_SECRET` para uma chave forte e única
   - Configure `FRONTEND_URL` para o domínio de produção
   - Use credenciais seguras para o PostgreSQL
   - Configure serviço de e-mail profissional (SendGrid, AWS SES, etc.)

2. **Build:**
```bash
npm run build
```

3. **Iniciar em Produção:**
```bash
NODE_ENV=production npm start
```

### Opções de Hospedagem

**Backend:**
- [Render](https://render.com/) - Free tier disponível
- [Railway](https://railway.app/) - Deploy automático
- [Fly.io](https://fly.io/) - Global deployment
- VPS (Digital Ocean, AWS, etc.)

**Banco de Dados:**
- [Render PostgreSQL](https://render.com/)
- [Supabase](https://supabase.com/)
- [Neon](https://neon.tech/)
- [Railway PostgreSQL](https://railway.app/)

**E-mail (Produção):**
- [SendGrid](https://sendgrid.com/) - 100 e-mails/dia grátis
- [AWS SES](https://aws.amazon.com/ses/) - Pay-as-you-go
- [Mailgun](https://www.mailgun.com/)
- [Postmark](https://postmarkapp.com/)

### Deploy no Render (Exemplo)

1. Crie conta no [Render](https://render.com/)
2. Conecte seu repositório GitHub
3. Configure:
   - **Build Command:** `npm install && npm run build && npm run prisma:generate`
   - **Start Command:** `npm start`
4. Adicione variáveis de ambiente
5. Deploy automático! 🚀

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Siga os passos:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'feat: Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

### Padrão de Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nova funcionalidade
- `fix:` Correção de bug
- `docs:` Documentação
- `style:` Formatação
- `refactor:` Refatoração de código
- `test:` Testes
- `chore:` Tarefas de manutenção

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 👨‍💻 Autor

Desenvolvido com ❤️ por [Seu Nome]

- GitHub: [@seu-usuario](https://github.com/seu-usuario)
- LinkedIn: [Seu Nome](https://linkedin.com/in/seu-usuario)
- E-mail: seu-email@example.com

---

## 🙏 Agradecimentos

- [Node.js](https://nodejs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Prisma](https://www.prisma.io/)
- [Express](https://expressjs.com/)
- [Nodemailer](https://nodemailer.com/)
- Comunidade open source 💙

---

## 📞 Suporte

Encontrou algum problema? Tem alguma dúvida?

- 🐛 Abra uma [issue](https://github.com/seu-usuario/event-invitation-api/issues)
- 💬 Entre em contato: seu-email@example.com
- 📖 Consulte o [Swagger](http://localhost:3333/api-docs)

---

<div align="center">
  <strong>🎉 Event Invitation System API</strong>
  <br />
  Transformando eventos em experiências memoráveis!
  <br /><br />
  <sub>Feito com TypeScript, Node.js, PostgreSQL e muito ☕</sub>
</div>