# Cronos Auto — sandbox-app-template

Monorepo: pnpm workspaces + Turborepo.

## Stack

| Camada  | Tecnologia                                              |
| ------- | -------------------------------------------------------- |
| API     | NestJS (monólito modular) + Prisma + PostgreSQL (Neon)   |
| App     | Painel do RH — Next.js (App Router) + Tailwind v4 + TanStack Query |
| Web     | Landing page — Next.js (export estático, GitHub Pages)   |
| Mobile  | Expo + React Native (expo-router)                          |

## Comandos

Os scripts do `package.json` da raiz são o contrato externo — deploy e ferramentas só chamam
esses comandos nomeados. Nunca renomeie ou remova; o que roda por trás pode mudar livremente.
 
| Comando                                          | Finalidade                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------|
| `pnpm install`                                    | Instala as dependências de todos os pacotes do monorepo          |
| `pnpm run dev`                                    | Sobe app (painel, porta 4202) + api (NestJS, 4201) em modo dev   |
| `pnpm run dev:web`                                | Sobe só a landing page (porta 4200)                              |
| `pnpm run dev:mobile`                             | Sobe o dev server do Expo                                        |
| `pnpm run build`                                  | Builda api, app e web (mobile fica fora)                        |
| `pnpm run start`                                  | Sobe (ou reinicia) web + app + api via pm2 (idempotente)          |
| `pnpm run stop`                                   | Para web + app + api                                              |
| `pnpm run lint`                                   | Convenções + oxlint                                               |
| `pnpm run typecheck`                              | Checa tipos (mobile fica fora)                                    |
| `pnpm run test`                                   | Testes (Jest, packages/api)                                       |
| `pnpm run db:generate` / `db:migrate` / `db:push` / `db:seed` | Workflows do Prisma (packages/api)                    |

> **Se o `pnpm run dev` (via Turborepo) falhar no Windows** sem mensagem de erro clara, rode a
> API e o Web em dois terminais separados como alternativa:
> ```
> # terminal 1
> cd packages\api && pnpm run dev
> # terminal 2
> cd packagespp && pnpm run dev
> ```

Convenções fixas que o contrato depende: a landing escuta em `$PORT` (padrão `4200`), o painel
em `$APP_PORT` (padrão `4202`); os dois fazem proxy de `/api/*` para a API NestJS, que escuta em
`$API_PORT` (padrão `4201`). Health check em `/api/health` (e `/api/health/db` para o banco).
Segredos no `.env` da raiz. Nomes dos apps no pm2: `web-app`, `app`, `api`.

Plano completo: [docs/plano-desenvolvimento.md](docs/plano-desenvolvimento.md).

## Estrutura do projeto

```
.env                         Segredos (gitignored)
pnpm-workspace.yaml           Declaração dos workspaces (packages/*)
packages/
  api/                       API NestJS (monólito modular)
    src/
      main.ts                Bootstrap + listen
      setup.ts               Prefixo /api, Helmet, CORS (usado também nos testes e2e)
      app.module.ts          Módulo raiz: Config (env validado com zod), Prisma, módulos
      config/env.ts          Schema das variáveis de ambiente
      prisma/                PrismaService (global)
      modules/{nome}/        Um módulo por domínio: {nome}.module.ts + controllers/services
    test/                    Testes e2e (supertest)
    prisma/
      schema.prisma          Modelo de dados (escola, funcionário, competência, folha, usuário, auditoria)
      migrations/            Migrations versionadas
      seed.ts                Dados FICTÍCIOS de desenvolvimento
  app/                       Painel do RH (Next.js, deploy na Vercel)
    app/                     Rotas: / (visão geral), folhas, funcionarios, relatorios, configuracoes
    components/              Sidebar, PageHeader e demais componentes
    lib/api.ts               Client de fetch (chama /api/* same-origin)
    queries/                 Hooks do TanStack Query, um arquivo por feature
  web/                       App Next.js (App Router)
    next.config.ts           Faz proxy de /api/* para packages/api em dev e produção
    scripts/
      run-next.mjs            Wrapper cross-platform pra porta do next dev/start
    app/
      layout.tsx             Layout raiz (Provider, estilos globais)
      page.tsx                Landing page (compõe os componentes de seção)
      globals.css             Entry do Tailwind
    components/               Componentes de UI + seções
    lib/
      api.ts                  Client de fetch tipado (chama /api/* same-origin)
      utils.ts                 Utilitários compartilhados
    queries/                  Hooks do TanStack Query, um arquivo por feature
  mobile/                    Expo + React Native + expo-router (client fino, sem server/db)
    lib/
      api.ts                  Client de fetch apontando pra packages/api (EXPO_PUBLIC_API_URL)
    queries/                  Hooks de dados (useX), um arquivo por feature
```

## Variáveis de ambiente

Segredos e credenciais ficam no `.env` da raiz do projeto (gitignored). Copie o modelo:

```
copy .env.template .env
```
*(no PowerShell: `Copy-Item .env.template .env`; no Mac/Linux: `cp .env.template .env`)*

- `PORT` — porta da landing page (padrão `4200`)
- `APP_PORT` — porta do painel do RH (padrão `4202`)
- `API_PORT` — porta da API NestJS (padrão `4201`)
- `APP_ORIGIN` — origem do painel; única aceita pelo CORS da API
- `API_URL` — usada pelo Next.js pra fazer proxy de `/api/*` até a API (derivada de `API_PORT` por padrão)
- `DATABASE_URL` — connection string **pooled** do Postgres do Neon (queries em runtime)
- `DIRECT_URL` — connection string **unpooled** do Neon (migrations do Prisma)
- `EXPO_PUBLIC_API_URL` — URL base da API pro app mobile

Na API, declare toda variável nova em `packages/api/src/config/env.ts` e leia via `ConfigService`. No app web (Next.js), só variáveis com prefixo
`NEXT_PUBLIC_` ficam expostas no navegador.

> A landing page em si (`packages/web`) não usa nada disso — nenhuma seção consulta a API ou
> o banco. Essas variáveis só importam quando funcionalidades reais forem implementadas.

## Deploy no GitHub Pages

A landing page (`packages/web`) pode ser publicada como site estático no GitHub Pages —
GitHub Pages não roda Node.js, então isso serve **só a página**, sem a API/banco.

**Configuração única no repositório:**
1. Settings → Pages → em "Build and deployment", escolha **Source: GitHub Actions**.

Depois disso, todo push na branch `main` roda `.github/workflows/deploy-pages.yml`, que builda
`packages/web` em modo estático (`output: "export"`) e publica em
`https://<seu-usuario>.github.io/<nome-do-repo>/`.

Pra testar o build estático localmente antes de dar push:
```
cd packages/web
pnpm run build:gh-pages
```
Isso gera a pasta `packages/web/out/` — pode abrir num servidor estático local
(ex: `npx serve out`) pra conferir.

> Como o site de projeto do GitHub Pages fica em `/<repo>/` (não na raiz do domínio), o build
> usa `basePath`/`assetPrefix` com o nome do repositório — isso já é calculado automaticamente
> pelo workflow. Não precisa configurar nada manualmente, a não ser se você renomear o repositório.

## Banco de dados

Em dev, use um branch `dev` da Neon ou o Postgres local do `docker-compose.yml`
(`docker compose up -d`, depois `DATABASE_URL` e `DIRECT_URL` =
`postgresql://cronos:cronos@localhost:5432/cronos`).

```
cd packages/api
pnpm run db:migrate:dev # Cria/aplica migrations a partir do schema (dev)
pnpm run db:seed        # Popula com dados fictícios (idempotente)
pnpm run db:generate    # Gera o Prisma Client
pnpm run db:migrate     # Aplica migrations (produção)
```

Nunca use dados reais de funcionários fora de produção.

## Sobre

Landing page do **Cronos Auto**, projeto acadêmico da ETEC Bento Quirino (Centro Paula Souza).
Veja [packages/web/README.md](packages/web/README.md) para detalhes do produto e do conteúdo
da página.
