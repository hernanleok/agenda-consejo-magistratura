import { formatDateLong } from "@/lib/weeks";
import type { OrdenDelDia } from "@/lib/wordpress";

export function OrdenCard({ item }: { item: OrdenDelDia }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="card p-4 flex flex-col gap-2 group"
    >
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-semibold text-brand-900 group-hover:text-brand-700 leading-snug">
          {item.title}
        </h4>
        <svg
          className="w-4 h-4 text-brand-400 group-hover:text-brand-600 shrink-0 mt-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M14 5l7 7m0 0l-7 7m7-7H3"
          />
        </svg>
      </div>
      <div className="text-xs text-brand-600">{formatDateLong(item.date)}</div>
      {item.excerpt && (
        <p className="text-sm text-slate-600 line-clamp-2">{item.excerpt}</p>
      )}
    </a>
  );
}
