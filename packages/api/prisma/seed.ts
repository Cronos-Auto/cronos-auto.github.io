// Dados FICTÍCIOS para desenvolvimento. Nunca rodar com dados reais de funcionários.
// Idempotente: pode rodar várias vezes sem duplicar nada.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SETORES = ["Secretaria", "Coordenação Pedagógica", "Direção", "Biblioteca", "Laboratórios"];
const CARGOS = [
  "Professor",
  "Coordenador de Curso",
  "Diretor",
  "Agente Técnico e Administrativo",
  "Auxiliar de Docente",
  "Assistente Administrativo",
  "Bibliotecário",
  "Analista de Suporte",
];
const NOMES = [
  "Ana", "Bruno", "Carla", "Daniel", "Eduarda", "Felipe", "Gabriela", "Henrique",
  "Isabela", "João", "Karina", "Lucas", "Mariana", "Nicolas", "Olívia", "Paulo",
  "Rafaela", "Sérgio", "Tatiane", "Vinícius",
];
const SOBRENOMES = [
  "Almeida", "Barbosa", "Cardoso", "Dias", "Esteves", "Ferreira",
  "Gomes", "Moraes", "Nogueira", "Ribeiro",
];
const TOTAL_FUNCIONARIOS = 120;

// Bimestre n cobre os meses 2n-1 e 2n.
function periodoDoBimestre(ano: number, bimestre: number) {
  const inicio = new Date(Date.UTC(ano, (bimestre - 1) * 2, 1));
  const fim = new Date(Date.UTC(ano, bimestre * 2, 0));
  return { inicio, fim };
}

async function main() {
  const escola = await prisma.escola.upsert({
    where: { codigo: "ETEC-BQ" },
    update: {},
    create: { codigo: "ETEC-BQ", nome: "Etec Bento Quirino" },
  });

  const setores = await Promise.all(
    SETORES.map((nome) =>
      prisma.setor.upsert({
        where: { escolaId_nome: { escolaId: escola.id, nome } },
        update: {},
        create: { escolaId: escola.id, nome },
      }),
    ),
  );

  const cargos = await Promise.all(
    CARGOS.map((nome) =>
      prisma.cargo.upsert({
        where: { escolaId_nome: { escolaId: escola.id, nome } },
        update: {},
        create: { escolaId: escola.id, nome },
      }),
    ),
  );

  for (let i = 0; i < TOTAL_FUNCIONARIOS; i++) {
    const matricula = String(100001 + i);
    const nome = `${NOMES[i % NOMES.length]} ${SOBRENOMES[Math.floor(i / NOMES.length) % SOBRENOMES.length]} ${SOBRENOMES[(i * 7) % SOBRENOMES.length]}`;
    const setor = setores[i % setores.length]!;
    // Maioria professores, como numa escola técnica.
    const cargo = i % 3 === 0 ? cargos[(i / 3) % cargos.length]! : cargos[0]!;

    await prisma.funcionario.upsert({
      where: { escolaId_matricula: { escolaId: escola.id, matricula } },
      update: {},
      create: {
        escolaId: escola.id,
        matricula,
        nome,
        setorId: setor.id,
        cargoId: cargo.id,
        ativo: i % 25 !== 24,
        sincronizadoEm: new Date(),
      },
    });
  }

  for (const bimestre of [4, 5, 6]) {
    const ano = 2026;
    await prisma.competencia.upsert({
      where: { escolaId_ano_bimestre: { escolaId: escola.id, ano, bimestre } },
      update: {},
      create: { escolaId: escola.id, ano, bimestre, ...periodoDoBimestre(ano, bimestre) },
    });
  }

  console.log(
    `Seed ok: 1 escola, ${setores.length} setores, ${cargos.length} cargos, ` +
      `${TOTAL_FUNCIONARIOS} funcionários, 3 competências.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
