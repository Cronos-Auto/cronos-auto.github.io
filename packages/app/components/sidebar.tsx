"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "../lib/utils";

const principal = [
  { href: "/", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/folhas", label: "Folhas de Horário", icon: FileSpreadsheet },
  { href: "/funcionarios", label: "Funcionários", icon: Users },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3 },
];

const sistema = [{ href: "/configuracoes", label: "Configurações", icon: Settings }];

function NavLink({ href, label, icon: Icon }: (typeof principal)[number]) {
  const pathname = usePathname();
  const ativo = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={ativo ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        ativo
          ? "bg-brand-50 text-brand-950"
          : "text-ink-muted hover:bg-surface-2 hover:text-ink",
      )}
    >
      <Icon className={cn("size-4", ativo && "text-brand-800")} aria-hidden />
      {label}
    </Link>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r bg-paper">
      <div className="flex h-16 items-center gap-2.5 border-b px-5">
        <img src="/images/cronos-mark.png" alt="" className="h-7 w-auto" />
        <span className="font-display text-[17px] font-semibold tracking-tight">
          Cronos <span className="text-brand-800">Auto</span>
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto p-3" aria-label="Principal">
        <div className="flex flex-col gap-0.5">
          {principal.map((item) => (
            <NavLink key={item.href} {...item} />
          ))}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
            Sistema
          </p>
          {sistema.map((item) => (
            <NavLink key={item.href} {...item} />
          ))}
        </div>
      </nav>

      <div className="border-t p-3">
        {/* Logout real chega na Fase 2 (auth). */}
        <button
          type="button"
          disabled
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted disabled:opacity-50"
        >
          <LogOut className="size-4" aria-hidden />
          Sair
        </button>
      </div>
    </aside>
  );
}
