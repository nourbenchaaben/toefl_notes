"use client";

import { Plus, Star, Type } from "lucide-react";
import { SECTIONS } from "@/lib/constants";
import type { Entry, EntryDraft, SectionId } from "@/lib/types";
import { cn, sortByNewest } from "@/lib/utils";
import { EmptyState, EntriesGrid, PillRow, SectionHeading } from "../shared";

export function VocabularyBankView({
  entries,
  sectionFilter,
  favoritesOnly,
  onSectionChange,
  onFavoritesChange,
  onAddWord,
  onEdit,
  onDelete,
  onToggleFavorite,
  onCopy,
}: {
  entries: Entry[];
  sectionFilter: SectionId | "all";
  favoritesOnly: boolean;
  onSectionChange: (section: SectionId | "all") => void;
  onFavoritesChange: (value: boolean) => void;
  onAddWord: (defaults: Partial<EntryDraft>) => void;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  onToggleFavorite: (id: string) => void;
  onCopy: (entry: Entry) => void;
}) {
  const vocabulary = sortByNewest(
    entries.filter((entry) => entry.kind === "vocabulary")
  );
  const filtered = vocabulary.filter((entry) => {
    if (sectionFilter !== "all" && entry.section !== sectionFilter) return false;
    if (favoritesOnly && !entry.favorite) return false;
    return true;
  });

  return (
    <div className="space-y-7 animate-fade-in">
      <SectionHeading
        eyebrow="Library"
        title="Vocabulary Bank"
        description="Every word you save, with meanings, translations, and examples. Each one becomes a flashcard automatically."
        action={
          <button
            type="button"
            onClick={() =>
              onAddWord({
                kind: "vocabulary",
                category: "vocabulary",
                section: sectionFilter === "all" ? "reading" : sectionFilter,
              })
            }
            className="btn-primary"
          >
            <Plus size={16} /> Add Word
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillRow
          value={sectionFilter}
          onChange={onSectionChange}
          options={[{ id: "all", label: "All sections" }, ...SECTIONS]}
        />
        <button
          type="button"
          onClick={() => onFavoritesChange(!favoritesOnly)}
          className={cn("chip", favoritesOnly && "chip-active")}
        >
          <Star size={13} fill={favoritesOnly ? "currentColor" : "none"} />
          Favorites
        </button>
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
          icon={Type}
          title="No words here yet"
          description="Add a vocabulary word with its definition and it will also appear in Flashcards."
          actionLabel="Add Word"
          onAction={() =>
            onAddWord({
              kind: "vocabulary",
              category: "vocabulary",
              section: sectionFilter === "all" ? "reading" : sectionFilter,
            })
          }
        />
      )}
    </div>
  );
}
