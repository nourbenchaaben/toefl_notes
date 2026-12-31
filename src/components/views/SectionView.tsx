"use client";

import { ArrowRight, Layers, Plus } from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  SECTIONS,
  SECTION_TOPICS,
} from "@/lib/constants";
import type { CategoryId, Entry, EntryDraft, SectionId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CategoryIcon, SectionIcon } from "../Icons";
import { EmptyState, EntriesGrid, PillRow, SectionHeading } from "../shared";

export function SectionView({
  section,
  entries,
  categoryFilter,
  topicFilter,
  onCategoryChange,
  onTopicChange,
  onAddEntry,
  onStudyFlashcards,
  onEdit,
  onDelete,
  onToggleFavorite,
  onCopy,
}: {
  section: SectionId;
  entries: Entry[];
  categoryFilter: CategoryId | "all";
  topicFilter: string;
  onCategoryChange: (category: CategoryId | "all") => void;
  onTopicChange: (topic: string) => void;
  onAddEntry: (defaults: Partial<EntryDraft>) => void;
  onStudyFlashcards: (section: SectionId) => void;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  onToggleFavorite: (id: string) => void;
  onCopy: (entry: Entry) => void;
}) {
  const meta = SECTIONS.find((s) => s.id === section)!;
  const Icon = SectionIcon[section];
  const sectionEntries = entries.filter((e) => e.section === section);
  const sectionVocab = sectionEntries.filter((e) => e.kind === "vocabulary");

  const categoryCounts = {
    all: sectionEntries.length,
    vocabulary: sectionVocab.length,
    flashcards: sectionVocab.length,
    tips: sectionEntries.filter((e) => e.category === "tips").length,
    methods: sectionEntries.filter((e) => e.category === "methods").length,
    templates: sectionEntries.filter((e) => e.category === "templates").length,
    expressions: sectionEntries.filter((e) => e.category === "expressions").length,
    mistakes: sectionEntries.filter((e) => e.category === "mistakes").length,
    personal: sectionEntries.filter((e) => e.category === "personal").length,
  };

  const byTopic = (list: Entry[]) =>
    topicFilter === "all" ? list : list.filter((e) => e.topic === topicFilter);

  const visible =
    categoryFilter === "flashcards"
      ? []
      : byTopic(
          categoryFilter === "all"
            ? sectionEntries
            : sectionEntries.filter((e) =>
                categoryFilter === "vocabulary"
                  ? e.kind === "vocabulary"
                  : e.category === categoryFilter
              )
        );

  const preselectedCategory: CategoryId =
    categoryFilter === "all" || categoryFilter === "flashcards"
      ? "vocabulary"
      : categoryFilter;

  return (
    <div className="space-y-7 animate-fade-in">
      <SectionHeading
        eyebrow="TOEFL Section"
        title={meta.label}
        description={meta.description}
        action={
          <button
            type="button"
            onClick={() =>
              onAddEntry({
                section,
                category: preselectedCategory,
                topic: topicFilter === "all" ? "" : topicFilter,
              })
            }
            className="btn-primary"
          >
            <Plus size={16} /> Add Entry
          </button>
        }
      />

      <div className="flex items-center gap-2.5 rounded-2xl border border-accent/20 bg-accent-soft/60 px-4 py-3">
        <Icon size={16} className="shrink-0 text-violet-300" />
        <span className="text-xs text-violet-100/90">
          Adding from here automatically selects <strong>{meta.label}</strong>.
        </span>
      </div>

      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">
          Categories
        </p>
        <PillRow
          value={categoryFilter}
          onChange={onCategoryChange}
          counts={categoryCounts}
          options={[
            { id: "all", label: "All" },
            ...CATEGORIES.map((c) => ({
              id: c.id,
              label: c.label,
              icon: CategoryIcon[c.id],
            })),
          ]}
        />
      </div>

      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">
          {meta.label} topics
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onTopicChange("all")}
            className={cn("chip", topicFilter === "all" && "chip-active")}
          >
            All topics
          </button>
          {SECTION_TOPICS[section].map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => onTopicChange(topic)}
              className={cn("chip", topicFilter === topic && "chip-active")}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {categoryFilter === "flashcards" ? (
        <div className="space-y-4">
          <div className="card-panel flex flex-wrap items-center justify-between gap-4 border-accent/30 bg-gradient-to-r from-violet-500/10 to-transparent p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-violet-300">
                <Layers size={20} />
              </span>
              <div>
                <h3 className="text-base font-semibold text-ink">
                  {meta.label} flashcards
                </h3>
                <p className="mt-1 max-w-md text-sm text-muted">
                  Every {meta.label.toLowerCase()} vocabulary word becomes a flashcard
                  automatically. Click a card to reveal its meaning.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStudyFlashcards(section)}
              disabled={sectionVocab.length === 0}
              className="btn-primary"
            >
              Study {sectionVocab.length > 0 ? `${sectionVocab.length} cards` : "flashcards"}
              <ArrowRight size={15} />
            </button>
          </div>
          {byTopic(sectionVocab).length > 0 ? (
            <EntriesGrid
              entries={byTopic(sectionVocab)}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleFavorite={onToggleFavorite}
              onCopy={onCopy}
            />
          ) : (
            <EmptyState
              icon={Layers}
              title="No vocabulary in this topic yet"
              description="Add a word and its flashcard will appear here automatically."
              actionLabel="Add Vocabulary"
              onAction={() =>
                onAddEntry({
                  section,
                  category: "vocabulary",
                  topic: topicFilter === "all" ? "" : topicFilter,
                })
              }
            />
          )}
        </div>
      ) : visible.length > 0 ? (
        <EntriesGrid
          entries={visible}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
          onCopy={onCopy}
        />
      ) : (
        <EmptyState
          icon={Icon}
          title={
            categoryFilter === "all"
              ? `No ${meta.label} entries yet`
              : `No ${CATEGORY_LABELS[categoryFilter].toLowerCase()} yet`
          }
          description="Add a quick entry to keep your strategies, words, and templates in one place."
          actionLabel="Add Entry"
          onAction={() =>
            onAddEntry({
              section,
              category: preselectedCategory,
              topic: topicFilter === "all" ? "" : topicFilter,
            })
          }
        />
      )}
    </div>
  );
}
