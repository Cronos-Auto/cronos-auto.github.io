import type { Metadata } from "next";
import { EmBreve } from "../../components/em-breve";
import { PageHeader } from "../../components/page-header";

export const metadata: Metadata = { title: "Configurações" };

export default function ConfiguracoesPage() {
  return (
    <>
      <PageHeader breadcrumb={["Sistema", "Configurações"]} title="Configurações" subtitle="Usuários do sistema e papéis de acesso." />
      <EmBreve fase="Fase 2" />
    </>
  );
}
