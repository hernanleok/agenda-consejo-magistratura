import { ReactNode } from "react";

export function WeekSection({
  label,
  count,
  children,
}: {
  label: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="mb-8">
      <div className="flex items-baseline gap-3 mb-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-800">
          Semana del {label}
        </h3>
        <span className="text-xs text-brand-500">
          {count} {count === 1 ? "ítem" : "ítems"}
        </span>
      </div>
      <div className="grid gap-3">{children}</div>
    </section>
  );
}
