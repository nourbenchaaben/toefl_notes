"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadNotebook, saveNotebook } from "@/lib/storage";
import type { Entry, EntryDraft, EntryKind } from "@/lib/types";
import { createEntryId } from "@/lib/utils";

function draftToEntry(draft: EntryDraft, id?: string, createdAt?: string): Entry {
  const now = new Date().toISOString();
  const base = {
    id: id ?? createEntryId(),
    section: draft.section,
    topic: draft.topic.trim() || undefined,
    favorite: draft.favorite,
    createdAt: createdAt ?? now,
    updatedAt: now,
  };

  if (draft.kind === "vocabulary") {
    return {
      ...base,
      kind: "vocabulary",
      category: "vocabulary",
      word: draft.word.trim(),
      definition: draft.definition.trim(),
      french: draft.french.trim(),
      arabic: draft.arabic.trim(),
      synonyms: draft.synonyms
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      example: draft.example.trim(),
    };
  }

  return {
    ...base,
    kind: "note",
    category:
      draft.category === "vocabulary" ? "personal" : draft.category,
    title: draft.title.trim(),
    content: draft.content.trim(),
  };
}

export function entryToDraft(entry: Entry): EntryDraft {
  const common = {
    section: entry.section,
    topic: entry.topic ?? "",
    favorite: entry.favorite,
    word: "",
    definition: "",
    french: "",
    arabic: "",
    synonyms: "",
    example: "",
    title: "",
    content: "",
  };
  if (entry.kind === "vocabulary") {
    return {
      ...common,
      kind: "vocabulary",
      category: "vocabulary",
      word: entry.word,
      definition: entry.definition,
      french: entry.french,
      arabic: entry.arabic,
      synonyms: entry.synonyms.join(", "),
      example: entry.example,
    };
  }
  return {
    ...common,
    kind: "note",
    category: entry.category,
    title: entry.title,
    content: entry.content,
  };
}

export function isDraftValid(draft: EntryDraft): boolean {
  if (draft.kind === "vocabulary") {
    return Boolean(draft.word.trim() && draft.definition.trim());
  }
  return Boolean(draft.title.trim() && draft.content.trim());
}

export function useNotebook() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const firstLoad = useRef(true);

  useEffect(() => {
    setEntries(loadNotebook());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    saveNotebook(entries);
  }, [entries, hydrated]);

  const addEntry = useCallback((draft: EntryDraft): Entry | null => {
    if (!isDraftValid(draft)) return null;
    const entry = draftToEntry(draft);
    setEntries((prev) => [entry, ...prev]);
    return entry;
  }, []);

  const updateEntry = useCallback((id: string, draft: EntryDraft): void => {
    if (!isDraftValid(draft)) return;
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? draftToEntry(draft, entry.id, entry.createdAt)
          : entry
      )
    );
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, favorite: !entry.favorite } : entry
      )
    );
  }, []);

  const replaceAll = useCallback((next: Entry[]) => {
    setEntries(next);
  }, []);

  const mergeEntries = useCallback((incoming: Entry[]) => {
    setEntries((prev) => {
      const byId = new Map(prev.map((entry) => [entry.id, entry]));
      for (const entry of incoming) {
        if (!byId.has(entry.id)) byId.set(entry.id, entry);
      }
      return Array.from(byId.values());
    });
  }, []);

  return {
    entries,
    hydrated,
    addEntry,
    updateEntry,
    deleteEntry,
    toggleFavorite,
    replaceAll,
    mergeEntries,
  };
}

export function makeEmptyDraft(defaults?: Partial<EntryDraft>): EntryDraft {
  // A category determines which form is shown. In particular, opening a
  // section's "Tips" filter must open the note form, not the vocabulary form.
  const kind: EntryKind =
    defaults?.kind ??
    (defaults?.category
      ? defaults.category === "vocabulary"
        ? "vocabulary"
        : "note"
      : "vocabulary");
  const category: EntryDraft["category"] =
    kind === "vocabulary"
      ? "vocabulary"
      : defaults?.category && defaults.category !== "vocabulary"
        ? defaults.category
        : "personal";

  return {
    section: "reading",
    topic: "",
    favorite: false,
    word: "",
    definition: "",
    french: "",
    arabic: "",
    synonyms: "",
    example: "",
    title: "",
    content: "",
    ...defaults,
    // Keep the two fields normalized even if a caller supplied both.
    kind,
    category,
  };
}

export function draftKindForCategory(category: EntryDraft["category"]): EntryKind {
  return category === "vocabulary" ? "vocabulary" : "note";
}
