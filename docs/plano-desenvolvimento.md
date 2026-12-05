# Cronos Auto — Plano de Desenvolvimento

Plano de execução derivado do documento **"Cronos Auto — Plano Técnico Completo & Roadmap de Estudos"**, adaptado ao estado atual deste monorepo.

**Decisões já tomadas**

| Tema | Decisão |
|---|---|
| Arquitetura | Monólito modular (não microsserviços) |
| Backend | **NestJS + Prisma + PostgreSQL (Neon)**, em `packages/api` (substitui o Express atual) |
| Frontend do sistema | Novo pacote **`packages/app`** (Next.js App Router + Tailwind v4 + TanStack Query) |
| Landing page | Continua em `packages/web`, publicada no GitHub Pages (sem mudanças) |
| Escopo funcional | O sistema **não calcula nem registra horas**: preenche só a identificação (nome, matrícula, setor, cargo, competência); os campos de horário saem em branco |
| Competência | **Bimestral** (ex.: "Set–Out/2023") |

---

## 1. Diagnóstico: documento × repositório

| Item | Documento pede | Repositório hoje | Ação |
|---|---|---|---|
| API | NestJS modular | Express com `routes/ping.ts`, `cors({ origin: true })` | Reescrever `packages/api` em NestJS |
| Banco | Neon + modelagem da Parte 5 | Prisma já configurado para Neon, schema vazio | Escrever o schema (seção 3) |
| Front do RH | Next.js na Vercel | Só a landing page (export estático) | Criar `packages/app` |
| CI | Lint/typecheck/test a cada push | Só o deploy da landing | Novo workflow `ci.yml` |
| Convenções | — | `konsistent.json` exige `packages/api/src/routes/{feature}.ts` exportando `xxxRouter` | Trocar essa regra por uma de módulos Nest (`src/modules/{nome}/{nome}.module.ts`) |
| Mobile | Fora do escopo | `packages/mobile` (Expo) | Manter fora do `dev`/`build` do Turbo; não evoluir |
| Scripts raiz | — | README diz que os nomes dos scripts são contrato | Manter `dev`, `build`, `lint`, `typecheck`, `db:*`; só mudar os filtros por trás |

**Inconsistências a resolver no Figma/mock antes de implementar telas**

1. As colunas **Prev. / Trab. / Extras / Faltas** do mock contradizem a decisão de não registrar horas. Remover da tabela.
2. O estado **"Com Inconsistência"** perde sentido sem dados de horas. Definir com a orientadora o que gera inconsistência (ex.: funcionário inativo, dados faltando, cargo/setor divergente após sincronização) ou remover o estado.
3. O seletor "Competência: Outubro 2023" precisa virar bimestre.
4. Confirmar papéis do RH: **operador** (cria/gera) e **aprovador** (aprova) — o plano assume esses dois mais um **admin**.

---

## 2. Arquitetura alvo

```
packages/
  app/   Next.js (Vercel)  ──HTTPS──▶  api/  NestJS  ──▶  Neon (Postgres)
  web/   Landing (GitHub Pages)              │
  api/                                       ├─ FonteEscolaAdapter (mock → real, read-only)
                                             └─ Puppeteer (HTML → PDF)
```

**Módulos NestJS** (`packages/api/src/modules/`):

| Módulo | Responsabilidade |
|---|---|
| `auth` | Login, JWT de acesso (15 min) + refresh com rotação em cookie `HttpOnly`, guards |
| `usuarios` | CRUD de `UsuarioSistema` (só admin), papéis |
| `funcionarios` | Leitura/listagem, sincronização via `FonteEscolaAdapter` |
| `referencias` | Setores, cargos, competências |
| `folhas` | Criação, listagem com filtros/paginação, máquina de estados |
| `pdf` | Template HTML → PDF (Puppeteer); recebe dados prontos, não conhece `folhas` |
| `auditoria` | Log append-only, consumido pelos outros módulos via serviço/interceptor |
| `importacao` | *(Fase 2)* upload e validação de planilha |

**Hospedagem da API:** NestJS com Puppeteer não roda bem em funções serverless da Vercel (tamanho do Chromium, tempo de execução). Recomendação: API em um container (Render, Railway ou Fly.io) e `packages/app` na Vercel. Alternativa se precisar ficar 100% na Vercel: `@sparticuz/chromium` + adaptador serverless do Nest — mais frágil, decidir na Fase 1.

---

## 3. Modelo de dados (Prisma, rascunho)

Entidades (todas com `escolaId`, `createdAt`, `updatedAt`; soft delete via `ativo`/`deletedAt`):

- **Escola** — `id`, `nome`, `codigo`. Uma linha (Etec Bento Quirino) no MVP.
- **Setor**, **Cargo** — `id`, `escolaId`, `nome` (único por escola).
- **Funcionario** — `id` (cuid), `matricula` (única por escola, ≠ id), `nome`, `setorId`, `cargoId`, `ativo`, `sincronizadoEm`. Só os campos necessários (minimização LGPD).
- **Competencia** — `id`, `escolaId`, `ano`, `bimestre` (1–6), `inicio`, `fim`; único em (`escolaId`, `ano`, `bimestre`).
- **FolhaDePonto** — `id`, `funcionarioId`, `competenciaId`, `situacao` (enum), `criadoPorId`, `aprovadoPorId?`, `aprovadoEm?`, `pdfGeradoEm?`; único em (`funcionarioId`, `competenciaId`).
- **UsuarioSistema** — `id`, `email`, `nome`, `senhaHash` (argon2id), `papel` (enum `ADMIN | OPERADOR | APROVADOR`), `ativo`.
- **RefreshToken** — `id`, `usuarioId`, `hash`, `familia`, `expiraEm`, `revogadoEm?` (para rotação e detecção de reuso).
- **LogDeAuditoria** — `id`, `usuarioId?`, `acao` (enum), `entidade`, `entidadeId?`, `metadados` (JSON sem dado pessoal desnecessário), `ip`, `criadoEm`. Sem `update`/`delete` no código; opcionalmente revogar `UPDATE/DELETE` no Postgres para o usuário da aplicação.

**Índices:** `Funcionario(escolaId, matricula)`, `Funcionario(setorId)`, `Funcionario(cargoId)`, `Funcionario(nome)` (trigram para busca), `FolhaDePonto(competenciaId, situacao)`, `LogDeAuditoria(entidade, entidadeId)`, `LogDeAuditoria(criadoEm)`.

**Máquina de estados da folha (proposta para validar):**

```
PENDENTE ──gerar PDF──▶ GERADA ──aprovar (APROVADOR)──▶ APROVADA
    │                      │
    └─────── marcar inconsistência ───▶ COM_INCONSISTENCIA ──corrigir──▶ PENDENTE
```

Transições ficam numa tabela única em `folhas` (estado atual × ação × papel → próximo estado); qualquer outra transição retorna 409. Toda transição gera um registro de auditoria.

---

## 4. Fases

Cada fase termina com algo demonstrável e com CI verde.

### Fase 0 — Fechamento de produto (sem código)

- [ ] Validar com a professora Simone: estados da folha, papéis, o que é "inconsistência", campos exatos do template.
- [ ] Atualizar o mock no Figma (remover colunas de horas, competência bimestral).
- [ ] Desenhar o diagrama ER da seção 3 e simular os fluxos A–E no papel.
- [ ] Enviar à escola as perguntas da integração (tecnologia do banco, forma de acesso, política de dados). Isso corre em paralelo a todo o resto.

**Pronto quando:** ER e diagrama de estados aprovados.

### Fase 1 — Fundação

- [x] Substituir `packages/api` por um projeto NestJS (prefixo global `/api`, porta `API_PORT` 4201, mesmos scripts `dev/build/start/typecheck/db:*`).
- [x] Ajustar `konsistent.json` (regra de rotas Express → regra de módulos Nest).
- [x] `ConfigModule` com validação das variáveis de ambiente (zod) — falha ao subir se faltar segredo.
- [x] Schema Prisma da seção 3 + primeira migração + seed com dados **fictícios** (1 escola, 5 setores, 8 cargos, ~120 funcionários, 3 competências).
- [ ] Neon: branch `main` (produção) e `dev`; branch por PR opcional.
- [x] Criar `packages/app` (Next.js App Router, Tailwind v4 com os tokens do `design.md`, TanStack Query) com layout base: sidebar, breadcrumb, cabeçalho de página.
- [x] Turbo: `dev` passa a subir `app` + `api`; `mobile` fora do pipeline.
- [x] Workflow `ci.yml`: install → lint → typecheck → test (Jest/Vitest) → build, em todo PR.
- [ ] Deploy "hello world": `app` na Vercel, `api` no host escolhido, `/api/health` respondendo via HTTPS.

**Pronto quando:** front em produção chama `/api/health` e o CI bloqueia PR quebrado.

### Fase 2 — Autenticação, autorização e auditoria

- [ ] `POST /api/auth/login`, `/refresh`, `/logout`; access token no corpo/memória, refresh em cookie `HttpOnly; Secure; SameSite=Strict`.
- [ ] Rotação de refresh com família: reuso de token revogado invalida a família toda.
- [ ] Senhas com argon2id; seed cria só o admin inicial (senha via variável de ambiente).
- [ ] `JwtAuthGuard` global + decorator `@Publico()` para exceções; `RolesGuard` com `@Papeis(...)`.
- [ ] Rate limit no login (`@nestjs/throttler`), Helmet, CORS só para o domínio do `app`.
- [ ] `ValidationPipe` global (whitelist + forbidNonWhitelisted) em todos os DTOs.
- [ ] `AuditoriaService` + registro de login (sucesso e falha), logout, refresh reusado.
- [ ] Front: tela de login, refresh silencioso, rota protegida, tela de usuários (admin).

**Pronto quando:** testes e2e cobrem login, token expirado, refresh reusado e acesso negado por papel.

### Fase 3 — Funcionários

- [ ] Interface `FonteEscolaAdapter` com implementação `MockFonteEscola` (lê os dados fictícios).
- [ ] `POST /api/funcionarios/sincronizar` (admin): busca → valida → upsert por matrícula → marca ausentes como inativos → audita (quantos criados/atualizados/inativados).
- [ ] `GET /api/funcionarios` com busca (nome/matrícula), filtros (setor, cargo, ativo) e paginação no servidor.
- [ ] `GET /api/setores`, `/api/cargos`, `/api/competencias`.
- [ ] Front: tela Funcionários com filtros refletidos na URL.

**Pronto quando:** sincronização do mock é idempotente (rodar 2× não duplica nada) e auditada.

### Fase 4 — Folhas de ponto (núcleo do MVP)

- [ ] `POST /api/folhas` (individual e para vários funcionários de uma competência; ignora quem já tem folha, retorna o que foi criado e o que foi pulado).
- [ ] `GET /api/folhas` — busca, filtros (setor, cargo, situação, competência), paginação, ordenação.
- [ ] `POST /api/folhas/:id/transicoes` com a ação; validação pela tabela de estados + papel.
- [ ] Soft delete de folha (só `PENDENTE`), auditado.
- [ ] Front: tela "Folhas de Horário" fiel ao mock atualizado — tabela densa, badges de situação, filtros na URL, "Limpar filtros", itens por página, ações por linha, seletor de bimestre.

**Pronto quando:** testes unitários cobrem todas as transições válidas e inválidas da máquina de estados.

### Fase 5 — Geração de PDF

- [ ] Template HTML/CSS da folha recriado a partir do Figma (Dev Mode), com fontes embutidas (sem depender de fontes do sistema).
- [ ] `PdfService.gerar(dados)` com uma instância reaproveitada do Chromium (Puppeteer).
- [ ] `GET /api/folhas/:id/pdf` — síncrono, gera, transiciona `PENDENTE → GERADA` na primeira vez, audita a exportação.
- [ ] Teste de regressão visual: comparar o PDF gerado com uma imagem de referência aprovada.
- [ ] Conferência impressa real de uma folha.

**Pronto quando:** fluxo login → criar folha → baixar PDF funciona em produção com dados fictícios.

### Fase 6 — Hardening e entrega do MVP

- [ ] Passar o checklist 6.7 do documento item a item.
- [ ] Revisão OWASP Top 10 (2025) por módulo; `pnpm audit` / Dependabot no CI.
- [ ] Tratamento global de exceções: nunca devolver stack trace nem detalhe de banco.
- [ ] Observabilidade: logs estruturados (pino) + Sentry (ou similar) em `app` e `api`.
- [ ] Backup: confirmar PITR da Neon e **restaurar** uma vez num branch de teste.
- [ ] Teste e2e de ponta a ponta (Playwright) do fluxo principal.
- [ ] README: decisão de monólito modular, arquitetura, como rodar, decisões de LGPD.

**Pronto quando:** checklist final (Parte 10 do documento) todo marcado.

### Fase 7 — Pós-MVP (ordem sugerida)

1. **Exportação em lote** — vários PDFs num único arquivo; geração assíncrona com fila (BullMQ + Redis ou tabela de jobs no Postgres) e aviso quando pronto.
2. **Importação em lote** — template de planilha fixo (.xlsx/.csv), validação linha a linha, relatório de aceitas/rejeitadas, nada é gravado se o usuário não confirmar.
3. **Fluxo de aprovação completo** com os dois papéis e trilha de quem aprovou.
4. **Integração real com o banco da escola** — nova implementação de `FonteEscolaAdapter`, usuário read-only, acesso restrito (VPN/allowlist), sincronização agendada.
5. **Relatórios** (menu do mock) — folhas por situação/competência/setor.
6. **Multiescola** — `escolaId` já existe; falta escopar consultas pelo usuário logado e cadastro de escolas.
7. **Fotos de funcionário** — só se houver base legal e necessidade real (minimização).

---

## 5. Contrato de API do MVP

| Método | Rota | Papel |
|---|---|---|
| POST | `/api/auth/login` · `/refresh` · `/logout` | público / autenticado |
| GET | `/api/auth/me` | autenticado |
| GET/POST/PATCH | `/api/usuarios` | ADMIN |
| GET | `/api/funcionarios` | todos |
| POST | `/api/funcionarios/sincronizar` | ADMIN |
| GET | `/api/setores` · `/api/cargos` · `/api/competencias` | todos |
| GET/POST | `/api/folhas` | OPERADOR, APROVADOR |
| POST | `/api/folhas/:id/transicoes` | conforme transição |
| DELETE | `/api/folhas/:id` | OPERADOR (só `PENDENTE`) |
| GET | `/api/folhas/:id/pdf` | OPERADOR, APROVADOR |
| GET | `/api/auditoria` | ADMIN |

---

## 6. Testes

- **Unitários:** máquina de estados, validações de DTO, normalização da sincronização, rotação de refresh.
- **Integração (API + Postgres real em branch Neon ou container):** guards/papéis em cada rota, filtros e paginação, unicidade folha × competência.
- **E2E (Playwright):** login → filtrar → criar folha → baixar PDF → aprovar.
- **Visual:** PDF gerado vs. referência.

---

## 7. Riscos

| Risco | Mitigação |
|---|---|
| Acesso ao banco da escola demora ou é negado | Adapter isolado + dados fictícios; o MVP não depende dele |
| Puppeteer pesado no host | Instância compartilhada; fallback para `pdf-lib` se o template for simples |
| Escopo cresce (importação, relatórios) antes do núcleo pronto | Fase 7 só começa após o checklist da Fase 6 |
| Dado real em ambiente de dev | Seed só fictício; proibido importar dump real fora de produção |
| Divergência mock × regra de negócio | Fase 0 fecha o mock antes das telas |

---

## 8. Próximos passos imediatos

1. Levar as 4 inconsistências da seção 1 para a orientadora.
2. Fechar o ER e a máquina de estados.
3. Começar a Fase 1 pelo scaffold do NestJS em `packages/api` e o ajuste do `konsistent.json`.
