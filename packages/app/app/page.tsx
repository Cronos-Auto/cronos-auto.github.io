import { PageHeader } from "../components/page-header";
import { StatusSistema } from "./status-sistema";

export default function VisaoGeralPage() {
  return (
    <>
      <PageHeader
        breadcrumb={["Início", "Visão Geral"]}
        title="Visão Geral"
        subtitle="Resumo das folhas de horário do bimestre."
      />
      <div className="grid gap-6 p-8 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-dashed bg-paper p-5 text-sm text-ink-muted">
          Indicadores do bimestre chegam com o módulo de Folhas (Fase 4).
        </div>
        <StatusSistema />
      </div>
    </>
  );
}
