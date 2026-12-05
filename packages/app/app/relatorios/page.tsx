import type { Metadata } from "next";
import { EmBreve } from "../../components/em-breve";
import { PageHeader } from "../../components/page-header";

export const metadata: Metadata = { title: "Relatórios" };

export default function RelatoriosPage() {
  return (
    <>
      <PageHeader breadcrumb={["Administração", "Relatórios"]} title="Relatórios" subtitle="Situação das folhas por bimestre e setor." />
      <EmBreve fase="Fase 7" />
    </>
  );
}
