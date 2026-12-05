"use client";
import { useApiHealth, useDbHealth } from "../queries/health";
import { cn } from "../lib/utils";

function Linha({ nome, ok, carregando }: { nome: string; ok: boolean; carregando: boolean }) {
  const rotulo = carregando ? "Verificando…" : ok ? "Operacional" : "Indisponível";
  return (
    <li className="flex items-center justify-between py-3 text-sm">
      <span>{nome}</span>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
          carregando && "bg-surface-2 text-ink-muted",
          !carregando && ok && "bg-brand-50 text-brand-800",
          !carregando && !ok && "bg-red-50 text-status-inconsistencia",
        )}
      >
        <span className="size-1.5 rounded-full bg-current" aria-hidden />
        {rotulo}
      </span>
    </li>
  );
}

export function StatusSistema() {
  const api = useApiHealth();
  const db = useDbHealth();
  return (
    <section className="rounded-xl border bg-paper p-5">
      <h2 className="font-display text-base font-semibold">Status do sistema</h2>
      <ul className="mt-2 divide-y">
        <Linha nome="API" ok={api.data?.status === "ok"} carregando={api.isPending} />
        <Linha nome="Banco de dados" ok={db.data?.status === "ok"} carregando={db.isPending} />
      </ul>
    </section>
  );
}
