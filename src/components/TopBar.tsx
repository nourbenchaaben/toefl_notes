"use client";

import { useEffect, useRef } from "react";
import { Menu, Plus, Search, X } from "lucide-react";

export function TopBar({
  query,
  onQueryChange,
  onOpenMenu,
  onQuickAdd,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onOpenMenu: () => void;
  onQuickAdd: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line-soft bg-canvas/85 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="rounded-xl border border-line bg-surface p-2 text-muted transition-colors hover:text-ink lg:hidden"
      >
        <Menu size={18} />
      </button>

      <div className="relative max-w-xl flex-1">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search notes, words, templates…"
          aria-label="Search all notes and vocabulary"
          className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-16 text-sm text-ink placeholder:text-subtle transition-colors focus:border-accent/60 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Clear search input"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted hover:bg-surface-3 hover:text-ink"
          >
            <X size={14} />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-line bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-subtle sm:block">
            ⌘K
          </kbd>
        )}
      </div>

      <button
        type="button"
        onClick={onQuickAdd}
        className="btn-primary shrink-0 !px-3.5 sm:!px-4"
      >
        <Plus size={16} />
        <span className="hidden sm:inline">Add Entry</span>
      </button>
    </header>
  );
}
