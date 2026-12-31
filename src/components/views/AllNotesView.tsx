"use client";

import { LayoutGrid, Plus, Star } from "lucide-react";
import { CATEGORIES, SECTIONS } from "@/lib/constants";
import type { CategoryId, Entry, EntryDraft, SectionId } from "@/lib/types";
import { cn, sortByNewest } from "@/lib/utils";
import { CategoryIcon } from "../Icons";
import { EmptyState, EntriesGrid, PillRow, SectionHeading } from "../shared";

export function AllNotesView({
  entries,
  sectionFilter,
  categoryFilter,
  favoritesOnly,
  onSectionChange,
  onCategoryChange,
  onFavoritesChange,
  onAddEntry,
  onEdit,
  onDelete,
  onToggleFavorite,
  onCopy,
}: {
  entries: Entry[];
  sectionFilter: SectionId | "all";
  categoryFilter: CategoryId | "all";
  favoritesOnly: boolean;
  onSectionChange: (section: SectionId | "all") => void;
  onCategoryChange: (category: CategoryId | "all") => void;
  onFavoritesChange: (value: boolean) => void;
  onAddEntry: (defaults: Partial<EntryDraft>) => void;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  onToggleFavorite: (id: string) => void;
  onCopy: (entry: Entry) => void;
}) {
  const filtered = sortByNewest(
    entries.filter((entry) => {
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
        eyebrow="Library"
        title="All Notes"
        description="Everything you've saved across sections, words included."
        action={
          <button
            type="button"
            onClick={() =>
              onAddEntry({
                section: sectionFilter === "all" ? "reading" : sectionFilter,
                category:
                  categoryFilter === "all" || categoryFilter === "flashcards"
                    ? "vocabulary"
                    : categoryFilter,
              })
            }
            className="btn-primary"
          >
            <Plus size={16} /> Add Entry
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

      {filtered.length > 0 ? (
        <EntriesGrid
          entries={filtered}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
          onCopy={onCopy}
        />
      ) : (
        <EmptyState
          icon={LayoutGrid}
          title="No matching entries"
          description="Try clearing a filter or add a new note to your notebook."
          actionLabel="Add Entry"
          onAction={() =>
            onAddEntry({
              section: sectionFilter === "all" ? "reading" : sectionFilter,
            })
          }
        />
      )}
    </div>
  );
}
