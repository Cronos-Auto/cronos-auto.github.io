import { Construction } from "lucide-react";

export function EmBreve({ fase }: { fase: string }) {
  return (
    <div className="m-8 flex flex-col items-center gap-2 rounded-xl border border-dashed bg-paper px-6 py-16 text-center">
      <Construction className="size-6 text-ink-muted" aria-hidden />
      <p className="font-medium">Tela em construção</p>
      <p className="text-sm text-ink-muted">Prevista para a {fase} do plano de desenvolvimento.</p>
    </div>
  );
}
