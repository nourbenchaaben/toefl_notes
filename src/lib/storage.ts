import { CATEGORY_LABELS, SECTION_LABELS, STORAGE_KEY } from "./constants";
import { createSeedData } from "./seed";
import type { Entry, NoteCategory, NotebookData, SectionId } from "./types";
import { createEntryId } from "./utils";

const VALID_SECTIONS = Object.keys(SECTION_LABELS) as SectionId[];
const VALID_CATEGORIES = Object.keys(CATEGORY_LABELS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function sanitizeEntry(raw: unknown): Entry | null {
  if (!isRecord(raw)) return null;
  if (raw.kind !== "vocabulary" && raw.kind !== "note") return null;

  const section = VALID_SECTIONS.includes(raw.section as SectionId)
    ? (raw.section as SectionId)
    : "reading";
  const category =
    typeof raw.category === "string" && VALID_CATEGORIES.includes(raw.category)
      ? raw.category
      : raw.kind === "vocabulary"
        ? "vocabulary"
        : "personal";
  const finalCategory: NoteCategory =
    category === "vocabulary" || category === "flashcards"
      ? "personal"
      : (category as NoteCategory);

  const base = {
    id: str(raw.id) || createEntryId(),
    section,
    topic: str(raw.topic) || undefined,
    favorite: Boolean(raw.favorite),
    createdAt: str(raw.createdAt) || new Date().toISOString(),
    updatedAt: str(raw.updatedAt) || new Date().toISOString(),
  };

  if (raw.kind === "vocabulary") {
    const synonyms = Array.isArray(raw.synonyms)
      ? raw.synonyms.filter((s): s is string => typeof s === "string").map((s) => s.trim()).filter(Boolean)
      : str(raw.synonyms)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    return {
      ...base,
      kind: "vocabulary",
      category: "vocabulary",
      word: str(raw.word),
      definition: str(raw.definition, str(raw.meaning)),
      french: str(raw.french),
      arabic: str(raw.arabic),
      synonyms,
      example: str(raw.example),
    };
  }

  return {
    ...base,
    kind: "note",
    category: finalCategory,
    title: str(raw.title),
    content: str(raw.content),
  };
}

export function parseNotebookData(text: string): Entry[] | null {
  try {
    const parsed: unknown = JSON.parse(text);
    const list = Array.isArray(parsed)
      ? parsed
      : isRecord(parsed) && Array.isArray(parsed.entries)
        ? parsed.entries
        : null;
    if (!list) return null;
    return list
      .map(sanitizeEntry)
      .filter((entry): entry is Entry => entry !== null)
      .filter((entry) =>
        entry.kind === "vocabulary" ? Boolean(entry.word) : Boolean(entry.title)
      );
  } catch {
    return null;
  }
}

export function loadNotebook(): Entry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createSeedData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed.entries;
    }
    const entries = parseNotebookData(raw);
    return entries ?? [];
  } catch {
    return [];
  }
}

export function saveNotebook(entries: Entry[]): void {
  if (typeof window === "undefined") return;
  try {
    const data: NotebookData = { version: 1, entries };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage might be unavailable (private mode / quota); keep in-memory state.
  }
}

export function downloadNotebook(entries: Entry[]): void {
  const data: NotebookData = { version: 1, entries };
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `toefl-notebook-${date}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
