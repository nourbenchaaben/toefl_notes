"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Layers,
  Loader2,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  ENTRY_CATEGORIES,
  SECTION_LABELS,
  SECTION_TOPICS,
  SECTIONS,
} from "@/lib/constants";
import type { Entry, EntryDraft } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  entryToDraft,
  isDraftValid,
  makeEmptyDraft,
} from "@/hooks/useNotebook";
import { MarkdownEditor } from "./MarkdownEditor";
import { CategoryIcon, SectionIcon } from "./Icons";

export interface ModalRequest {
  mode: "create" | "edit";
  entry: Entry | null;
  defaults: Partial<EntryDraft> | null;
}

export function EntryModal({
  request,
  onClose,
  onAdd,
  onUpdate,
  onDelete,
}: {
  request: ModalRequest | null;
  onClose: () => void;
  onAdd: (draft: EntryDraft) => void;
  onUpdate: (id: string, draft: EntryDraft) => void;
  onDelete: (entry: Entry) => void;
}) {
  const open = request !== null;
  const [draft, setDraft] = useState<EntryDraft>(() =>
    request?.mode === "edit" && request.entry
      ? entryToDraft(request.entry)
      : makeEmptyDraft(request?.defaults ?? undefined)
  );
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const hasEdited = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const isEdit = request?.mode === "edit";
  const valid = request ? isDraftValid(draft) : false;

  const handleClose = useCallback(() => {
    if (
      request?.mode === "edit" &&
      request.entry &&
      valid &&
      hasEdited.current
    ) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
      hasEdited.current = false;
      onUpdate(request.entry.id, draft);
    }
    onClose();
  }, [draft, onClose, onUpdate, request, valid]);

  useEffect(() => {
    if (!request) return;
    hasEdited.current = false;
    setSaveState("idle");
    setDraft(
      request.mode === "edit" && request.entry
        ? entryToDraft(request.entry)
        : makeEmptyDraft(request.defaults ?? undefined)
    );
    const focusTimer = setTimeout(() => {
      firstFieldRef.current?.focus();
    }, 80);
    return () => {
      clearTimeout(focusTimer);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [request]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, handleClose]);

  // Debounced automatic saving while editing an existing entry. The ref is
  // set by actual form edits so merely opening a card does not change its date.
  useEffect(() => {
    if (!request || request.mode !== "edit" || !request.entry || !hasEdited.current) {
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    setSaveState("saving");
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (isDraftValid(draft)) {
        onUpdate(request.entry!.id, draft);
        hasEdited.current = false;
        setSaveState("saved");
      } else {
        setSaveState("idle");
      }
    }, 700);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [draft, request, onUpdate]);

  if (!request) return null;

  const updateDraft = (updater: (prev: EntryDraft) => EntryDraft) => {
    hasEdited.current = true;
    setDraft(updater);
  };

  const set = <K extends keyof EntryDraft>(key: K, value: EntryDraft[K]) =>
    updateDraft((prev) => ({ ...prev, [key]: value }));

  const handleSave = (addAnother: boolean) => {
    if (!valid) return;
    onAdd(draft);
    if (addAnother) {
      const keep = {
        section: draft.section,
        category: draft.category,
        topic: draft.topic,
      };
      hasEdited.current = false;
      setDraft(makeEmptyDraft(keep));
      requestAnimationFrame(() => firstFieldRef.current?.focus());
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? "Edit entry" : "Add entry"}
        className="animate-modal-in flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-line bg-sidebar shadow-2xl sm:rounded-3xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line-soft px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              {isEdit ? "Edit entry" : "Add entry"}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {draft.kind === "vocabulary"
                ? "Saving a word automatically creates a flashcard."
                : "Write it once, find it whenever you practice."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="rounded-xl p-2 text-muted transition-colors hover:bg-surface-3 hover:text-ink"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Entry type */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-subtle">
              Entry type
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ENTRY_CATEGORIES.map((cat) => {
                const Icon = CategoryIcon[cat.id];
                const active = draft.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      updateDraft((prev) => ({
                        ...prev,
                        category: cat.id,
                        kind: cat.id === "vocabulary" ? "vocabulary" : "note",
                      }))
                    }
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all duration-150",
                      active
                        ? "border-accent/60 bg-accent-soft text-violet-100 shadow-[0_0_0_1px_rgba(139,92,246,0.2)]"
                        : "border-line bg-surface text-muted hover:border-accent/30 hover:text-ink"
                    )}
                  >
                    <Icon size={14} className={active ? "text-violet-300" : "text-subtle"} />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section, topic, favorite */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-subtle">
                TOEFL Section
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SECTIONS.map((section) => {
                  const Icon = SectionIcon[section.id];
                  const active = draft.section === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          section: section.id,
                          topic: "",
                        }))
                      }
                      className={cn(
                        "flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-all",
                        active
                          ? "border-accent/60 bg-accent-soft text-violet-100"
                          : "border-line bg-surface text-muted hover:border-accent/30 hover:text-ink"
                      )}
                    >
                      <Icon size={13} />
                      {section.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-2">
              <div>
                <label
                  htmlFor="entry-topic"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-subtle"
                >
                  Topic <span className="font-normal normal-case">(optional)</span>
                </label>
                <select
                  id="entry-topic"
                  value={draft.topic}
                  onChange={(e) => set("topic", e.target.value)}
                  className="input-field"
                >
                  <option value="">No specific topic</option>
                  {SECTION_TOPICS[draft.section].map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => set("favorite", !draft.favorite)}
                className={cn(
                  "inline-flex w-fit items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                  draft.favorite
                    ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                    : "border-line bg-surface text-muted hover:text-ink"
                )}
              >
                <Star size={14} fill={draft.favorite ? "currentColor" : "none"} />
                {draft.favorite ? "Marked as favorite" : "Mark as favorite"}
              </button>
            </div>
          </div>

          {draft.kind === "vocabulary" ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vocab-word" className="mb-1.5 block text-xs font-medium text-muted">
                    Word <span className="text-violet-400">*</span>
                  </label>
                  <input
                    ref={firstFieldRef}
                    id="vocab-word"
                    value={draft.word}
                    onChange={(e) => set("word", e.target.value)}
                    placeholder="Civilization"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="vocab-french" className="mb-1.5 block text-xs font-medium text-muted">
                    French translation <span className="text-subtle">(optional)</span>
                  </label>
                  <input
                    id="vocab-french"
                    value={draft.french}
                    onChange={(e) => set("french", e.target.value)}
                    placeholder="Civilisation"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="vocab-definition" className="mb-1.5 block text-xs font-medium text-muted">
                  English definition <span className="text-violet-400">*</span>
                </label>
                <textarea
                  id="vocab-definition"
                  value={draft.definition}
                  onChange={(e) => set("definition", e.target.value)}
                  rows={2}
                  placeholder="A complex human society with an organized culture."
                  className="input-field resize-y"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vocab-arabic" className="mb-1.5 block text-xs font-medium text-muted">
                    Arabic translation <span className="text-subtle">(optional)</span>
                  </label>
                  <input
                    id="vocab-arabic"
                    dir="auto"
                    value={draft.arabic}
                    onChange={(e) => set("arabic", e.target.value)}
                    placeholder="حضارة"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="vocab-synonyms" className="mb-1.5 block text-xs font-medium text-muted">
                    Synonyms <span className="text-subtle">(comma separated)</span>
                  </label>
                  <input
                    id="vocab-synonyms"
                    value={draft.synonyms}
                    onChange={(e) => set("synonyms", e.target.value)}
                    placeholder="society, culture"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="vocab-example" className="mb-1.5 block text-xs font-medium text-muted">
                  Example sentence <span className="text-subtle">(optional)</span>
                </label>
                <textarea
                  id="vocab-example"
                  value={draft.example}
                  onChange={(e) => set("example", e.target.value)}
                  rows={2}
                  placeholder="Ancient civilizations developed near rivers."
                  className="input-field resize-y"
                />
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-accent/25 bg-accent-soft px-3.5 py-2.5 text-xs text-violet-200">
                <Layers size={15} className="shrink-0 text-violet-300" />
                {SECTION_LABELS[draft.section]} flashcard will be generated automatically for this word.
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label htmlFor="note-title" className="mb-1.5 block text-xs font-medium text-muted">
                  Title <span className="text-violet-400">*</span>
                </label>
                <input
                  ref={firstFieldRef}
                  id="note-title"
                  value={draft.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Taking effective notes"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">
                  Content <span className="text-violet-400">*</span>
                </label>
                <MarkdownEditor
                  value={draft.content}
                  onChange={(value) => set("content", value)}
                  placeholder="Write your tip, strategy, template, or note…"
                />
              </div>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft bg-sidebar px-6 py-4">
          {isEdit && request.entry ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(request.entry!);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300/80 transition-colors hover:bg-rose-500/10 hover:text-rose-200"
              >
                <Trash2 size={14} /> Delete entry
              </button>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-subtle">
                  {saveState === "saving" ? (
                    <>
                      <Loader2 size={13} className="animate-spin text-violet-300" />
                      Saving…
                    </>
                  ) : saveState === "saved" ? (
                    <>
                      <Check size={13} className="text-emerald-400" />
                      Saved automatically
                    </>
                  ) : null}
                </span>
                <button type="button" onClick={handleClose} className="btn-primary">
                  Done
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="text-[11px] text-subtle">
                Required fields marked <span className="text-violet-400">*</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  disabled={!valid}
                  className="btn-secondary"
                >
                  <Plus size={15} /> Save &amp; Add Another
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(false)}
                  disabled={!valid}
                  className="btn-primary"
                >
                  Save Entry
                </button>
              </div>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
