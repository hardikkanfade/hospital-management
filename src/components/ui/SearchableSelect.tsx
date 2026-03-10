"use client";

import { useMemo, useState } from "react";

export type SelectOption = { label: string; value: string };

export default function SearchableSelect({
  options,
  onSelect,
  placeholder,
  isLoading,
}: {
  options: SelectOption[];
  onSelect: (opt: SelectOption) => void;
  placeholder?: string;
  isLoading?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 30);
    return options
      .filter((o) => o.label.toLowerCase().includes(q))
      .slice(0, 30);
  }, [options, query]);

  return (
    <div className="relative">
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        placeholder={placeholder ?? "Search…"}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
      />
      {open ? (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {isLoading ? (
            <div className="px-3 py-2 text-sm text-slate-500">Loading…</div>
          ) : filtered.length ? (
            <ul className="max-h-64 overflow-auto py-1">
              {filtered.map((o) => (
                <li key={o.value}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onSelect(o);
                      setQuery(o.label);
                      setOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                  >
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-3 py-2 text-sm text-slate-500">No matches</div>
          )}
        </div>
      ) : null}
    </div>
  );
}

