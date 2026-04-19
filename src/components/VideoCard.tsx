import { formatDateLong } from "@/lib/weeks";
import type { Video } from "@/lib/youtube";

export function VideoCard({ item }: { item: Video }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="card overflow-hidden flex flex-col sm:flex-row group"
    >
      <div className="relative sm:w-60 shrink-0 bg-brand-100 aspect-video sm:aspect-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.thumbnail}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-brand-900/40 transition-opacity">
          <svg
            className="w-12 h-12 text-white drop-shadow-lg"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <h4 className="font-semibold text-brand-900 group-hover:text-brand-700 leading-snug">
          {item.title}
        </h4>
        <div className="text-xs text-brand-600">{formatDateLong(item.date)}</div>
        {item.description && (
          <p className="text-sm text-slate-600 line-clamp-3 mt-1">{item.description}</p>
        )}
      </div>
    </a>
  );
}
