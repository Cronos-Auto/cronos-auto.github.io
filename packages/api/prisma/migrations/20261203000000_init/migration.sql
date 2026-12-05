-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "SituacaoFolha" AS ENUM ('PENDENTE', 'GERADA', 'COM_INCONSISTENCIA', 'APROVADA');

-- CreateEnum
CREATE TYPE "PapelUsuario" AS ENUM ('ADMIN', 'OPERADOR', 'APROVADOR');

-- CreateEnum
CREATE TYPE "AcaoAuditoria" AS ENUM ('LOGIN_SUCESSO', 'LOGIN_FALHA', 'LOGOUT', 'REFRESH_REUSADO', 'USUARIO_CRIADO', 'USUARIO_ALTERADO', 'SINCRONIZACAO_FUNCIONARIOS', 'FOLHA_CRIADA', 'FOLHA_TRANSICAO', 'FOLHA_REMOVIDA', 'PDF_EXPORTADO');

-- CreateTable
CREATE TABLE "Escola" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Escola_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Setor" (
    "id" TEXT NOT NULL,
    "escolaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Setor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cargo" (
    "id" TEXT NOT NULL,
    "escolaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cargo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Funcionario" (
    "id" TEXT NOT NULL,
    "escolaId" TEXT NOT NULL,
    "matricula" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "setorId" TEXT NOT NULL,
    "cargoId" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "sincronizadoEm" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Funcionario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Competencia" (
    "id" TEXT NOT NULL,
    "escolaId" TEXT NOT NULL,
    "ano" INTEGER NOT NULL,
    "bimestre" INTEGER NOT NULL,
    "inicio" DATE NOT NULL,
    "fim" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Competencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FolhaDePonto" (
    "id" TEXT NOT NULL,
    "funcionarioId" TEXT NOT NULL,
    "competenciaId" TEXT NOT NULL,
    "situacao" "SituacaoFolha" NOT NULL DEFAULT 'PENDENTE',
    "criadoPorId" TEXT NOT NULL,
    "aprovadoPorId" TEXT,
    "aprovadoEm" TIMESTAMP(3),
    "pdfGeradoEm" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FolhaDePonto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UsuarioSistema" (
    "id" TEXT NOT NULL,
    "escolaId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "papel" "PapelUsuario" NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UsuarioSistema_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "familia" TEXT NOT NULL,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "revogadoEm" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogDeAuditoria" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT,
    "acao" "AcaoAuditoria" NOT NULL,
    "entidade" TEXT,
    "entidadeId" TEXT,
    "metadados" JSONB,
    "ip" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LogDeAuditoria_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Escola_codigo_key" ON "Escola"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Setor_escolaId_nome_key" ON "Setor"("escolaId", "nome");

-- CreateIndex
CREATE UNIQUE INDEX "Cargo_escolaId_nome_key" ON "Cargo"("escolaId", "nome");

-- CreateIndex
CREATE INDEX "Funcionario_setorId_idx" ON "Funcionario"("setorId");

-- CreateIndex
CREATE INDEX "Funcionario_cargoId_idx" ON "Funcionario"("cargoId");

-- CreateIndex
CREATE INDEX "Funcionario_escolaId_nome_idx" ON "Funcionario"("escolaId", "nome");

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_escolaId_matricula_key" ON "Funcionario"("escolaId", "matricula");

-- CreateIndex
CREATE UNIQUE INDEX "Competencia_escolaId_ano_bimestre_key" ON "Competencia"("escolaId", "ano", "bimestre");

-- CreateIndex
CREATE INDEX "FolhaDePonto_competenciaId_situacao_idx" ON "FolhaDePonto"("competenciaId", "situacao");

-- CreateIndex
CREATE UNIQUE INDEX "FolhaDePonto_funcionarioId_competenciaId_key" ON "FolhaDePonto"("funcionarioId", "competenciaId");

-- CreateIndex
CREATE UNIQUE INDEX "UsuarioSistema_email_key" ON "UsuarioSistema"("email");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

-- CreateIndex
CREATE INDEX "RefreshToken_familia_idx" ON "RefreshToken"("familia");

-- CreateIndex
CREATE INDEX "LogDeAuditoria_entidade_entidadeId_idx" ON "LogDeAuditoria"("entidade", "entidadeId");

-- CreateIndex
CREATE INDEX "LogDeAuditoria_criadoEm_idx" ON "LogDeAuditoria"("criadoEm");

-- AddForeignKey
ALTER TABLE "Setor" ADD CONSTRAINT "Setor_escolaId_fkey" FOREIGN KEY ("escolaId") REFERENCES "Escola"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cargo" ADD CONSTRAINT "Cargo_escolaId_fkey" FOREIGN KEY ("escolaId") REFERENCES "Escola"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Funcionario" ADD CONSTRAINT "Funcionario_escolaId_fkey" FOREIGN KEY ("escolaId") REFERENCES "Escola"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Funcionario" ADD CONSTRAINT "Funcionario_setorId_fkey" FOREIGN KEY ("setorId") REFERENCES "Setor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Funcionario" ADD CONSTRAINT "Funcionario_cargoId_fkey" FOREIGN KEY ("cargoId") REFERENCES "Cargo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Competencia" ADD CONSTRAINT "Competencia_escolaId_fkey" FOREIGN KEY ("escolaId") REFERENCES "Escola"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FolhaDePonto" ADD CONSTRAINT "FolhaDePonto_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "Funcionario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FolhaDePonto" ADD CONSTRAINT "FolhaDePonto_competenciaId_fkey" FOREIGN KEY ("competenciaId") REFERENCES "Competencia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FolhaDePonto" ADD CONSTRAINT "FolhaDePonto_criadoPorId_fkey" FOREIGN KEY ("criadoPorId") REFERENCES "UsuarioSistema"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FolhaDePonto" ADD CONSTRAINT "FolhaDePonto_aprovadoPorId_fkey" FOREIGN KEY ("aprovadoPorId") REFERENCES "UsuarioSistema"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsuarioSistema" ADD CONSTRAINT "UsuarioSistema_escolaId_fkey" FOREIGN KEY ("escolaId") REFERENCES "Escola"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "UsuarioSistema"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogDeAuditoria" ADD CONSTRAINT "LogDeAuditoria_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "UsuarioSistema"("id") ON DELETE SET NULL ON UPDATE CASCADE;

