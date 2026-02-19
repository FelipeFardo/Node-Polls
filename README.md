# Node Polls

Aplicação de enquetes em Node.js + TypeScript com API REST e WebSocket para resultados em tempo real.

**Visão Geral**

- **Descrição:** Cria enquetes, permite votar e fornece resultados em tempo real via WebSocket.
- **Arquitetura:** Fastify (HTTP + websocket), Prisma (Postgres), Redis (contagem + pub/sub).

**Principais Tecnologias**

- **Node.js / TypeScript**: aplicação e tipagem.
- **Fastify**: servidor HTTP e websocket.
- **Prisma**: ORM e migrações (Postgres).
- **Redis (ioredis)**: armazenar contagens e pub/sub para atualizações em tempo real.

**Estrutura do projeto (resumido)**

- `src/http/routes`: rotas REST principais (`create-polls.ts`, `get-poll.ts`, `vote-on-poll.ts`).
- `src/http/ws/poll-results.ts`: websocket para receber atualizações de resultados.
- `src/lib/prisma.ts`: cliente Prisma.
- `src/lib/redis.ts`: cliente Redis.
- `src/utils/voting-pub-sub.ts`: lógica de publicação/assinatura para resultados.
- `prisma/schema.prisma`: esquema do banco e migrações em `prisma/migrations`.

**Requisitos**

- Node.js 18+ (ou compatível com as dependências).
- PostgreSQL.
- Redis.
- `npm` ou `pnpm`.

**Variáveis de ambiente**

Defina um arquivo `.env` com as seguintes variáveis:

- `PORT` (opcional, padrão 3333)
- `POSTGRES_URL` (ex: `postgresql://user:pass@host:5432/db`)
- `REDIS_URL` (ex: `redis://:password@host:6379`)

As variáveis são validadas em `src/env.ts`.

**Instalação**

```bash
npm install
```

**Migrações (Prisma)**

Inicialize ou aplique migrações antes de rodar a aplicação:

```bash
# Cria/atualiza o banco no ambiente de desenvolvimento
npx prisma migrate dev --name init

# Gera o cliente Prisma (geralmente rodado automaticamente nas migrations)
npx prisma generate
```

**Executando em desenvolvimento**

```bash
npm run dev
```

O script `dev` utiliza `tsx` (veja `package.json`) e carrega `src/http/server.ts`.

**Endpoints principais**

- `POST /polls` — cria uma enquete.
  - Body: `{ title: string, options: string[] }`
  - Retorno: `{ pollId: string }` (201)
- `GET /polls/:pollId` — obtém enquete com opções e contagens.
- `POST /polls/:pollId/votes` — registra um voto.
  - Body: `{ pollOptionId: string }`
  - Lida com `sessionId` via cookie para evitar votos duplicados por mesma sessão.

**WebSocket (resultados em tempo real)**

- Conecte ao websocket `GET /polls/:pollId/results` (padrão Fastify websocket).
- A cada voto, o servidor publica uma mensagem com `{ pollOptionId, votes }`.

**Observações e dicas**

- As contagens são mantidas em um ZSET no Redis com a chave `poll:{pollId}:results`.
- A persistência histórica de votos também existe via tabela `Vote` em Prisma.
- Para desenvolvimento remoto, verifique conexões e credenciais do Postgres/Redis.

**Próximos passos sugeridos**

- Adicionar testes de integração para endpoints e pub/sub.
- Adicionar scripts de CI para rodar migrações e testes.

---

Arquivo criado automaticamente a partir do repositório. Veja `src/http` e `prisma` para detalhes de implementação.
