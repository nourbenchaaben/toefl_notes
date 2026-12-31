"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { CATEGORY_LABELS, CATEGORY_TONES, SECTION_LABELS } from "@/lib/constants";
import type { Entry } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { CategoryIcon, SectionIcon } from "./Icons";
import { MarkdownContent } from "./MarkdownContent";

export function EntryCard({
  entry,
  onEdit,
  onDelete,
  onToggleFavorite,
  onCopy,
}: {
  entry: Entry;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  onToggleFavorite: (id: string) => void;
  onCopy: (entry: Entry) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const CategoryIconComponent = CategoryIcon[entry.category];
  const SectionIconComponent = SectionIcon[entry.section];
  const isLong = entry.kind === "note" && entry.content.length > 240;

  const handleCopy = () => {
    onCopy(entry);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article className="group relative flex flex-col rounded-2xl border border-line-soft bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:bg-surface-2/70 animate-fade-in">
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
            CATEGORY_TONES[
              entry.kind === "vocabulary"
                ? "violet"
                : {
                    tips: "amber",
                    methods: "sky",
                    templates: "emerald",
                    expressions: "pink",
                    mistakes: "rose",
                    personal: "slate",
                  }[entry.category]
            ]
          )}
        >
          <CategoryIconComponent size={12} />
          {CATEGORY_LABELS[entry.category]}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] text-muted">
          <SectionIconComponent size={11} />
          {SECTION_LABELS[entry.section]}
        </span>
        {entry.topic && (
          <span className="rounded-full bg-canvas/60 px-2.5 py-1 text-[11px] text-subtle">
            {entry.topic}
          </span>
        )}

        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onToggleFavorite(entry.id)}
            title={entry.favorite ? "Remove from favorites" : "Add to favorites"}
            aria-label={entry.favorite ? "Remove from favorites" : "Add to favorites"}
            className={cn(
              "rounded-lg p-1.5 transition-colors",
              entry.favorite
                ? "text-amber-400 hover:bg-amber-400/10"
                : "text-subtle hover:bg-surface-3 hover:text-amber-300"
            )}
          >
            <Star size={15} fill={entry.favorite ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            title="Copy text"
            aria-label="Copy text"
            className="rounded-lg p-1.5 text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
          >
            {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
          </button>
          <button
            type="button"
            onClick={() => onEdit(entry)}
            title="Edit entry"
            aria-label="Edit entry"
            className="rounded-lg p-1.5 text-subtle transition-colors hover:bg-surface-3 hover:text-violet-300"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(entry)}
            title="Delete entry"
            aria-label="Delete entry"
            className="rounded-lg p-1.5 text-subtle transition-colors hover:bg-rose-500/10 hover:text-rose-300"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {entry.kind === "vocabulary" ? (
        <div className="flex flex-1 flex-col">
          <h3 className="text-xl font-semibold tracking-tight text-ink">
            {entry.word}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            <span className="mr-1.5 font-medium text-violet-300">Meaning:</span>
            {entry.definition}
          </p>

          {(entry.french || entry.arabic) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {entry.french && (
                <span className="rounded-lg border border-line bg-canvas/60 px-2.5 py-1 text-xs text-muted">
                  <span className="mr-1.5 text-subtle">FR</span>
                  <span className="text-ink/90">{entry.french}</span>
                </span>
              )}
              {entry.arabic && (
                <span
                  dir="auto"
                  className="rounded-lg border border-line bg-canvas/60 px-2.5 py-1 text-xs text-muted"
                >
                  <span className="mr-1.5 text-subtle">AR</span>
                  <span className="text-ink/90">{entry.arabic}</span>
                </span>
              )}
            </div>
          )}

          {entry.synonyms.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium uppercase tracking-wide text-subtle">
                Synonyms
              </span>
              {entry.synonyms.map((syn) => (
                <span
                  key={syn}
                  className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] text-violet-200"
                >
                  {syn}
                </span>
              ))}
            </div>
          )}

          {entry.example && (
            <p className="mt-3 border-l-2 border-violet-500/40 pl-3 text-xs italic leading-relaxed text-muted">
              “{entry.example}”
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-1 flex-col">
          <h3 className="text-base font-semibold tracking-tight text-ink">
            {entry.title}
          </h3>
          <div className="relative mt-2">
            <div
              className={cn(
                "overflow-hidden transition-all duration-200",
                isLong && !expanded && "max-h-[168px]"
              )}
            >
              <MarkdownContent content={entry.content} />
            </div>
            {isLong && !expanded && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface to-transparent" />
            )}
          </div>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="mt-2 inline-flex w-fit items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
            >
              {expanded ? (
                <>
                  Show less <ChevronUp size={13} />
                </>
              ) : (
                <>
                  Show more <ChevronDown size={13} />
                </>
              )}
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-line-soft pt-3 text-[11px] text-subtle">
        <span>Updated {formatRelativeDate(entry.updatedAt)}</span>
        {entry.favorite && (
          <span className="inline-flex items-center gap-1 text-amber-400/80">
            <Star size={11} fill="currentColor" /> Favorite
          </span>
        )}
      </div>
    </article>
  );
}
