import type { Metadata } from "next";
import { EmBreve } from "../../components/em-breve";
import { PageHeader } from "../../components/page-header";

export const metadata: Metadata = { title: "Folhas de Horário" };

export default function FolhasPage() {
  return (
    <>
      <PageHeader breadcrumb={["Administração", "Folhas de Horário"]} title="Folhas de Horário" subtitle="Gere e acompanhe as folhas de horário por bimestre." />
      <EmBreve fase="Fase 4" />
    </>
  );
}
