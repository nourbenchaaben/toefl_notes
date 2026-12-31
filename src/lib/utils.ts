import { CATEGORY_LABELS, SECTION_LABELS } from "./constants";
import type { Entry } from "./types";

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function createEntryId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `entry-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function entryToPlainText(entry: Entry): string {
  if (entry.kind === "vocabulary") {
    const lines = [`${entry.word} — ${entry.definition}`];
    if (entry.french) lines.push(`French: ${entry.french}`);
    if (entry.arabic) lines.push(`Arabic: ${entry.arabic}`);
    if (entry.synonyms.length) lines.push(`Synonyms: ${entry.synonyms.join(", ")}`);
    if (entry.example) lines.push(`Example: ${entry.example}`);
    lines.push(`Section: ${SECTION_LABELS[entry.section]}`);
    return lines.join("\n");
  }
  return `${entry.title}\n\n${entry.content}`;
}

export function entryMatchesQuery(entry: Entry, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    entry.kind === "vocabulary" ? entry.word : entry.title,
    entry.kind === "vocabulary" ? entry.definition : entry.content,
    entry.kind === "vocabulary" ? entry.french : "",
    entry.kind === "vocabulary" ? entry.arabic : "",
    entry.kind === "vocabulary" ? entry.synonyms.join(" ") : "",
    entry.kind === "vocabulary" ? entry.example : "",
    entry.topic ?? "",
    SECTION_LABELS[entry.section],
    CATEGORY_LABELS[entry.category],
    entry.kind,
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((term) => haystack.includes(term));
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function sortByNewest(entries: Entry[]): Entry[] {
  return [...entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
