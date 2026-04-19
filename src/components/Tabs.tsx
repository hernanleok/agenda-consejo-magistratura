"use client";

import { useState, ReactNode } from "react";

export interface Tab {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  content: ReactNode;
}

export function Tabs({ tabs, initial }: { tabs: Tab[]; initial?: string }) {
  const [active, setActive] = useState(initial ?? tabs[0]?.id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            onClick={() => setActive(t.id)}
            className={`tab-button ${active === t.id ? "tab-active" : "tab-inactive"}`}
          >
            <span className="inline-flex items-center gap-2">
              {t.icon}
              {t.label}
              {t.badge !== undefined && (
                <span
                  className={`ml-1 inline-flex items-center justify-center rounded-full text-xs px-2 py-0.5 ${
                    active === t.id ? "bg-white/20" : "bg-brand-100 text-brand-800"
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
      <div role="tabpanel">{current?.content}</div>
    </div>
  );
}
