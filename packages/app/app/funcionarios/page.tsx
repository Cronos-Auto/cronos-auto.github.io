import type { Metadata } from "next";
import { EmBreve } from "../../components/em-breve";
import { PageHeader } from "../../components/page-header";

export const metadata: Metadata = { title: "Funcionários" };

export default function FuncionariosPage() {
  return (
    <>
      <PageHeader breadcrumb={["Administração", "Funcionários"]} title="Funcionários" subtitle="Funcionários sincronizados com o cadastro da escola." />
      <EmBreve fase="Fase 3" />
    </>
  );
}
