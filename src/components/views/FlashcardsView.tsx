"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  Plus,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import { SECTION_LABELS, SECTIONS } from "@/lib/constants";
import type { Entry, EntryDraft, SectionId, VocabularyEntry } from "@/lib/types";
import { cn, shuffleArray } from "@/lib/utils";
import { PillRow, SectionHeading } from "../shared";

type SectionFilter = SectionId | "all";

export function FlashcardsView({
  entries,
  sectionFilter,
  onSectionChange,
  onAddWord,
}: {
  entries: Entry[];
  sectionFilter: SectionFilter;
  onSectionChange: (section: SectionFilter) => void;
  onAddWord: (defaults: Partial<EntryDraft>) => void;
}) {
  const [shuffledIds, setShuffledIds] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const vocabulary = useMemo(
    () =>
      entries.filter(
        (entry): entry is VocabularyEntry =>
          entry.kind === "vocabulary" &&
          (sectionFilter === "all" || entry.section === sectionFilter)
      ),
    [entries, sectionFilter]
  );

  const deck = useMemo(() => {
    if (!shuffledIds) {
      return [...vocabulary].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }
    const byId = new Map(vocabulary.map((v) => [v.id, v]));
    const ordered = shuffledIds
      .map((id) => byId.get(id))
      .filter((v): v is VocabularyEntry => Boolean(v));
    const seen = new Set(shuffledIds);
    for (const v of vocabulary) {
      if (!seen.has(v.id)) ordered.push(v);
    }
    return ordered;
  }, [vocabulary, shuffledIds]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const current = deck[safeIndex];

  useEffect(() => {
    setShuffledIds(null);
    setIndex(0);
    setFlipped(false);
  }, [sectionFilter]);

  useEffect(() => {
    if (index >= deck.length) setIndex(0);
  }, [deck.length, index]);

  const go = useCallback(
    (delta: number) => {
      if (deck.length === 0) return;
      setFlipped(false);
      setIndex((prev) => (prev + delta + deck.length) % deck.length);
    },
    [deck.length]
  );

  const handleShuffle = () => {
    if (deck.length < 2) return;
    setShuffledIds(shuffleArray(deck.map((v) => v.id)));
    setIndex(0);
    setFlipped(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [go]);

  return (
    <div className="space-y-7 animate-fade-in">
      <SectionHeading
        eyebrow="Library"
        title="Flashcards"
        description="Simple flip cards generated automatically from your vocabulary. Click a card to reveal its meaning."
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
          onClick={handleShuffle}
          disabled={deck.length < 2}
          className="btn-secondary !py-2"
        >
          <Shuffle size={15} /> Shuffle
        </button>
      </div>

      {current ? (
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label={
              flipped ? "Flip card back to the word" : "Reveal the meaning"
            }
            className={cn(
              "group relative flex min-h-[340px] w-full flex-col justify-between rounded-3xl border p-7 text-left transition-all duration-300 hover:border-violet-400/50 sm:min-h-[380px] sm:p-9",
              flipped
                ? "border-accent/50 bg-gradient-to-br from-violet-500/15 via-surface to-surface-2 shadow-glow"
                : "border-line bg-gradient-to-br from-surface-2 via-surface to-surface shadow-card"
            )}
          >
            <div key={`${current.id}-${flipped}`} className="animate-card-flip flex flex-1 flex-col">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas/60 px-3 py-1 text-[11px] font-medium text-muted">
                  {SECTION_LABELS[current.section]}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-subtle">
                  {flipped ? "Meaning" : "Word"}
                </span>
              </div>

              {!flipped ? (
                <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                  <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                    {current.word}
                  </h2>
                  <p className="mt-5 text-xs text-subtle">Click to reveal</p>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  <h2 className="text-xl font-semibold text-ink">{current.word}</h2>
                  <p className="text-base leading-relaxed text-ink/90">
                    {current.definition}
                  </p>

                  {(current.french || current.arabic) && (
                    <div className="flex flex-wrap gap-2">
                      {current.french && (
                        <span className="rounded-lg border border-line bg-canvas/60 px-3 py-1.5 text-sm text-muted">
                          <span className="mr-2 text-[11px] uppercase text-subtle">FR</span>
                          {current.french}
                        </span>
                      )}
                      {current.arabic && (
                        <span
                          dir="auto"
                          className="rounded-lg border border-line bg-canvas/60 px-3 py-1.5 text-sm text-muted"
                        >
                          <span className="mr-2 text-[11px] uppercase text-subtle">AR</span>
                          {current.arabic}
                        </span>
                      )}
                    </div>
                  )}

                  {current.synonyms.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium uppercase tracking-wide text-subtle">
                        Synonyms
                      </span>
                      {current.synonyms.map((syn) => (
                        <span
                          key={syn}
                          className="rounded-md bg-accent-soft px-2 py-0.5 text-xs text-violet-200"
                        >
                          {syn}
                        </span>
                      ))}
                    </div>
                  )}

                  {current.example && (
                    <p className="border-l-2 border-violet-500/50 pl-3 text-sm italic leading-relaxed text-muted">
                      “{current.example}”
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-subtle">
              <RotateCcw size={12} />
              {flipped ? "Click to flip back" : "Click the card to reveal"}
            </div>
          </button>

          <div className="flex w-full items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={deck.length < 2}
              className="btn-secondary"
            >
              <ArrowLeft size={16} /> Previous
            </button>

            <span className="text-sm font-medium text-muted">
              Card {safeIndex + 1} of {deck.length}
            </span>

            <button
              type="button"
              onClick={() => go(1)}
              disabled={deck.length < 2}
              className="btn-secondary"
            >
              Next <ArrowRight size={16} />
            </button>
          </div>
          <p className="text-[11px] text-subtle">
            Tip: use ← and → arrow keys to move between cards
          </p>
        </div>
      ) : (
        <div className="card-panel flex flex-col items-center justify-center px-6 py-16 text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-violet-300">
            <Layers size={22} />
          </span>
          <h3 className="text-base font-semibold text-ink">
            No vocabulary cards yet
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-muted">
            Add a word in the Vocabulary Bank and a flashcard will appear here instantly.
          </p>
          <button
            type="button"
            onClick={() =>
              onAddWord({
                kind: "vocabulary",
                category: "vocabulary",
                section: sectionFilter === "all" ? "reading" : sectionFilter,
              })
            }
            className="btn-primary mt-5"
          >
            <Plus size={15} /> Add Word
          </button>
        </div>
      )}
    </div>
  );
}
