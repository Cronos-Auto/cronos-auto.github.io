import { ChevronRight } from "lucide-react";

type PageHeaderProps = {
  breadcrumb: string[];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
};

// Same header on every screen: breadcrumb, title + subtitle, main actions on the right.
export function PageHeader({ breadcrumb, title, subtitle, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b bg-paper px-8 py-6">
      <nav aria-label="Trilha" className="flex items-center gap-1 text-xs text-ink-muted">
        {breadcrumb.map((parte, i) => (
          <span key={parte} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3" aria-hidden />}
            <span className={i === breadcrumb.length - 1 ? "text-ink" : undefined}>{parte}</span>
          </span>
        ))}
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
