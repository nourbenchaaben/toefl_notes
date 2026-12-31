"use client";

import { ArrowRight, Plus } from "lucide-react";
import { SECTIONS, SECTION_TOPICS } from "@/lib/constants";
import type { Entry, ViewId } from "@/lib/types";
import { sortByNewest } from "@/lib/utils";
import { SectionIcon, ViewIcon } from "../Icons";
import { EmptyState, EntriesGrid, SectionHeading } from "../shared";

export function HomeView({
  entries,
  onNavigate,
  onQuickAdd,
  onEdit,
  onDelete,
  onToggleFavorite,
  onCopy,
}: {
  entries: Entry[];
  onNavigate: (view: ViewId) => void;
  onQuickAdd: () => void;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  onToggleFavorite: (id: string) => void;
  onCopy: (entry: Entry) => void;
}) {
  const recent = sortByNewest(entries).slice(0, 3);
  const quickLinks: {
    id: Exclude<ViewId, "search">;
    label: string;
    description: string;
  }[] = [
    {
      id: "vocabulary",
      label: "Vocabulary Bank",
      description: "Every word, meaning & translation",
    },
    {
      id: "flashcards",
      label: "Flashcards",
      description: "Flip through your saved words",
    },
    {
      id: "all-notes",
      label: "All Notes",
      description: "Browse & filter your whole notebook",
    },
  ];

  return (
    <div className="space-y-10 animate-fade-in">
      <SectionHeading
        eyebrow="FluentPrep companion"
        title="Your TOEFL Smart Notebook"
        description="A quiet place to save words, strategies, templates, and notes while you practice."
        action={
          <button type="button" onClick={onQuickAdd} className="btn-primary">
            <Plus size={16} /> Add Entry
          </button>
        }
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">
            Sections
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {SECTIONS.map((section) => {
            const Icon = SectionIcon[section.id];
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onNavigate(section.id)}
                className="group card-panel flex flex-col p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-surface-2/80"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-violet-300 transition-colors group-hover:bg-violet-500/25">
                    <Icon size={19} />
                  </span>
                  <ArrowRight
                    size={16}
                    className="text-subtle transition-transform duration-200 group-hover:translate-x-1 group-hover:text-violet-300"
                  />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-ink">{section.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{section.short}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {SECTION_TOPICS[section.id].slice(0, 3).map((topic) => (
                    <span
                      key={topic}
                      className="rounded-md bg-canvas/70 px-2 py-1 text-[10px] text-subtle"
                    >
                      {topic}
                    </span>
                  ))}
                  {SECTION_TOPICS[section.id].length > 3 && (
                    <span className="rounded-md bg-canvas/70 px-2 py-1 text-[10px] text-subtle">
                      +{SECTION_TOPICS[section.id].length - 3}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">
          Library
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {quickLinks.map((link) => {
            const Icon = ViewIcon[link.id];
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className="card-panel flex items-center gap-3 p-4 text-left transition-all duration-200 hover:border-accent/40 hover:bg-surface-2/80"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-3 text-violet-300">
                  <Icon size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">{link.label}</span>
                  <span className="block truncate text-xs text-subtle">
                    {link.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">
            Recently added
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("all-notes")}
            className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
          >
            View all <ArrowRight size={13} />
          </button>
        </div>
        {recent.length > 0 ? (
          <EntriesGrid
            entries={recent}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleFavorite={onToggleFavorite}
            onCopy={onCopy}
          />
        ) : (
          <EmptyState
            icon={Plus}
            title="Start your notebook"
            description="Add your first word, tip, or template — it will show up here."
            actionLabel="Add Entry"
            onAction={onQuickAdd}
          />
        )}
      </section>
    </div>
  );
}
