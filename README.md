# 🚀 Belmont Realtime Chat

Uma plataforma completa de Chat em Tempo Real com Chat Geral, Mensagens Diretas (Privado), Autenticação, Perfis Personalizados e Presença Online.

Pronta para ser implantada na **Vercel** (Frontend Next.js) e em sua **VPS** (Servidor Realtime Socket.io), utilizando **Supabase** como Banco de Dados e Gerenciador de Autenticação.

---

## 🛠️ Arquitetura do Sistema

```
 ┌─────────────────────────────────────────────────────────┐
 │                   FRONTEND (Vercel)                     │
 │ Next.js 14 (App Router) + Tailwind CSS + Lucide Icons   │
 └───────────┬─────────────────────────────────┬───────────┘
             │ Autenticação & Perfil           │ WebSockets / Socket.io
             ▼                                 ▼
 ┌─────────────────────────┐       ┌─────────────────────────┐
 │    SUPABASE (Cloud)     │       │    NODE.JS VPS SERVER   │
 │ Auth, PostgreSQL & RLS  │◄──────┤  Socket.io + Auth Check │
 └─────────────────────────┘       └─────────────────────────┘
```

---

## 📁 Estrutura de Pastas

- **`client/`**: Aplicação Next.js (App Router) com interface futurista em *dark glassmorphic style*, responsiva, pronta para o Vercel.
- **`server/`**: Servidor Node.js + Express + Socket.io para gerenciar as salas, presenciais online e comunicação em tempo real na sua VPS.
- **`supabase/`**: Script SQL com a estrutura de tabelas (`profiles`, `messages`), regras de segurança RLS e *triggers* para criação automática de perfis.

---

## ⚡ Guia de Configuração e Deploy

### 1. Configurar o Supabase

1. Acesse o painel do seu projeto no [Supabase](https://supabase.com).
2. Vá até a seção **SQL Editor**.
3. Copie todo o conteúdo do arquivo `supabase/schema.sql` e execute o script.
4. Acesse **Project Settings -> API** e copie as seguintes chaves:
   - `URL` do Supabase
   - `anon key` (Chave pública)
   - `service_role key` (Chave secreta de administração)

---

### 2. Deploy do Servidor na sua VPS (`server/`)

No seu servidor VPS (Ubuntu/Debian):

#### Opção A: Utilizando PM2 (Recomendado)
```bash
# Na pasta /server do projeto na VPS:
npm install

# Criar arquivo .env baseado no .env.example
cp .env.example .env
```

Edite o `.env` na VPS com suas credenciais do Supabase e URL do Frontend Vercel:
```env
PORT=4000
FRONTEND_URL=https://seu-app.vercel.app
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
SUPABASE_ANON_KEY=sua-anon-key
```

Inicie o servidor com PM2:
```bash
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
```

#### Opção B: Utilizando Docker
```bash
docker build -t belmont-chat-server .
docker run -d -p 4000:4000 --env-file .env --name belmont-chat-server belmont-chat-server
```

---

### 3. Deploy do Frontend no Vercel (`client/`)

1. Suba o código para o GitHub ou faça upload direto na [Vercel](https://vercel.com).
2. Defina o **Root Directory** do projeto Vercel como `client`.
3. Adicione as **Environment Variables** no painel da Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`: Suas URL do Supabase.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Sua chave pública anon do Supabase.
   - `NEXT_PUBLIC_SOCKET_URL`: O endereço da sua VPS (Ex: `https://chat-api.seudominio.com` ou `http://seu-ip-vps:4000`).
4. Clique em **Deploy**.

---

## 🎨 Funcionalidades do Chat

- 🌐 **Chat Geral**: Canal global para todos os membros ativos.
- 🔒 **Chat Privado (Mensagens Diretas)**: Conversas 1 contra 1 com histórico em tempo real.
- 👥 **Membros & Presença**: Status Online/Offline em tempo real e busca de usuários.
- ✍️ **Indicador "Digitando..."**: Alerta visual quando um contato está escrevendo.
- 👤 **Gestão de Perfil**: Edição de Nome de Exibição, Avatar (geração de robôs/dicebear ou link customizado) e Recado/Status.
- 📱 **100% Responsivo**: Funciona perfeitamente em celulares, tablets e desktops.
