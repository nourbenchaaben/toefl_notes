"use client";

import { Search, Star, X } from "lucide-react";
import { CATEGORIES, SECTIONS } from "@/lib/constants";
import type { CategoryId, Entry, SectionId } from "@/lib/types";
import { cn, entryMatchesQuery, sortByNewest } from "@/lib/utils";
import { CategoryIcon } from "../Icons";
import { EmptyState, EntriesGrid, PillRow, SectionHeading } from "../shared";

export function SearchResultsView({
  query,
  entries,
  sectionFilter,
  categoryFilter,
  favoritesOnly,
  onSectionChange,
  onCategoryChange,
  onFavoritesChange,
  onClearSearch,
  onEdit,
  onDelete,
  onToggleFavorite,
  onCopy,
}: {
  query: string;
  entries: Entry[];
  sectionFilter: SectionId | "all";
  categoryFilter: CategoryId | "all";
  favoritesOnly: boolean;
  onSectionChange: (section: SectionId | "all") => void;
  onCategoryChange: (category: CategoryId | "all") => void;
  onFavoritesChange: (value: boolean) => void;
  onClearSearch: () => void;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  onToggleFavorite: (id: string) => void;
  onCopy: (entry: Entry) => void;
}) {
  const results = sortByNewest(
    entries.filter((entry) => {
      if (!entryMatchesQuery(entry, query)) return false;
      if (sectionFilter !== "all" && entry.section !== sectionFilter) return false;
      if (categoryFilter === "flashcards") return false;
      if (
        categoryFilter !== "all" &&
        (categoryFilter === "vocabulary"
          ? entry.kind !== "vocabulary"
          : entry.category !== categoryFilter)
      ) {
        return false;
      }
      if (favoritesOnly && !entry.favorite) return false;
      return true;
    })
  );

  return (
    <div className="space-y-7 animate-fade-in">
      <SectionHeading
        eyebrow="Search"
        title={`Results for “${query.trim()}”`}
        description={`${results.length} ${results.length === 1 ? "entry" : "entries"} found across notes and vocabulary.`}
        action={
          <button type="button" onClick={onClearSearch} className="btn-secondary">
            <X size={15} /> Clear search
          </button>
        }
      />

      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">
          Section
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <PillRow
            value={sectionFilter}
            onChange={onSectionChange}
            options={[{ id: "all", label: "All sections" }, ...SECTIONS]}
          />
          <button
            type="button"
            onClick={() => onFavoritesChange(!favoritesOnly)}
            className={cn("chip ml-auto", favoritesOnly && "chip-active")}
          >
            <Star size={13} fill={favoritesOnly ? "currentColor" : "none"} />
            Favorites
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">
          Category
        </p>
        <PillRow
          value={categoryFilter}
          onChange={onCategoryChange}
          options={[
            { id: "all", label: "All categories" },
            ...CATEGORIES.filter((c) => c.id !== "flashcards").map((c) => ({
              id: c.id,
              label: c.label,
              icon: CategoryIcon[c.id],
            })),
          ]}
        />
      </div>

      {results.length > 0 ? (
        <EntriesGrid
          entries={results}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
          onCopy={onCopy}
        />
      ) : (
        <EmptyState
          icon={Search}
          title="No results found"
          description="Try a different word, or clear the filters to see more of your notebook."
          actionLabel="Clear search"
          onAction={onClearSearch}
        />
      )}
    </div>
  );
}
