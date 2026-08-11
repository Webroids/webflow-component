"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import CopyButton from "./CopyButton";

export type GridItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  tags: string[];
  status: "draft" | "published";
  previewUrl: string | null;
  webflow_json: string;
  updated_at: string;
  created_at: string;
};

type Sort = "newest" | "oldest" | "az";

const SORT_LABEL: Record<Sort, string> = {
  newest: "Newest",
  oldest: "Oldest",
  az: "A–Z",
};

function SortMenu({ value, onChange }: { value: Sort; onChange: (s: Sort) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-[var(--text-muted)] transition-colors hover:bg-white/8 hover:text-white"
      >
        {SORT_LABEL[value]}
        <span className="text-[10px]">▾</span>
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-20 mt-2 w-36 overflow-hidden rounded-xl border border-[var(--border)] bg-dark-800 p-1 shadow-2xl">
          {(Object.keys(SORT_LABEL) as Sort[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                onChange(s);
                setOpen(false);
              }}
              className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm transition-colors hover:bg-white/8 ${
                s === value ? "text-white" : "text-[var(--text-muted)]"
              }`}
            >
              {SORT_LABEL[s]}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function ComponentGrid({ items }: { items: GridItem[] }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("newest");
  const searchRef = useRef<HTMLInputElement>(null);

  // ⌘K focuses search
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const tags = useMemo(() => Array.from(new Set(items.flatMap((i) => i.tags))).sort(), [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((i) => {
      if (tag && !i.tags.includes(tag)) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.tags.some((t) => t.includes(q))
      );
    });

    return list.sort((a, b) => {
      if (sort === "az") return a.name.localeCompare(b.name);
      const da = new Date(a.created_at).getTime();
      const db = new Date(b.created_at).getTime();
      return sort === "oldest" ? da - db : db - da;
    });
  }, [items, query, tag, sort]);

  return (
    <>
      {/* search pill */}
      <div className="mx-auto flex w-full max-w-md items-center gap-1 rounded-full border border-[var(--border)] bg-dark-800 py-1.5 pl-4 pr-1.5">
        <span className="text-[var(--text-faint)]">⌕</span>
        <input
          ref={searchRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${items.length} component${items.length === 1 ? "" : "s"}`}
          className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-[var(--text-faint)]"
        />
        <kbd className="hidden rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--text-faint)] sm:block">
          ⌘K
        </kbd>
        <SortMenu value={sort} onChange={setSort} />
      </div>

      {/* tag filters */}
      {tags.length ? (
        <div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2">
          <button
            onClick={() => setTag(null)}
            className={`chip transition-colors ${
              tag === null ? "!border-white/40 !bg-white/10 !text-white" : "hover:!text-white"
            }`}
          >
            All
          </button>
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setTag(tag === t ? null : t)}
              className={`chip transition-colors ${
                tag === t ? "!border-white/40 !bg-white/10 !text-white" : "hover:!text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      ) : null}

      {/* grid */}
      {filtered.length === 0 ? (
        <p className="mt-24 text-center text-sm text-[var(--text-faint)]">
          {items.length === 0 ? "Nothing here yet. Add your first component." : "No matches."}
        </p>
      ) : (
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-dark-800 transition-colors hover:border-white/25"
            >
              <Link href={`/c/${item.slug}`} className="relative block">
                <div className="aspect-[16/10] overflow-hidden bg-[#191718]">
                  {item.previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[var(--text-faint)]">
                      No preview
                    </div>
                  )}
                </div>

                {item.status === "draft" ? (
                  <span className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-1 text-[11px] font-medium text-white backdrop-blur">
                    Draft
                  </span>
                ) : null}
              </Link>

              <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-3">
                <Link href={`/c/${item.slug}`} className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-medium">{item.name}</h3>
                  {item.tags.length ? (
                    <p className="mt-0.5 truncate text-xs text-[var(--text-faint)]">
                      {item.tags.join(" · ")}
                    </p>
                  ) : null}
                </Link>

                <CopyButton
                  text={item.webflow_json}
                  webflow
                  label="Copy"
                  className="shrink-0 rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--text-muted)] transition-colors hover:border-white/40 hover:text-white"
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
