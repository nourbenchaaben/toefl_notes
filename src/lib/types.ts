export type SectionId = "reading" | "listening" | "speaking" | "writing";

export type ViewId =
  | "home"
  | SectionId
  | "vocabulary"
  | "flashcards"
  | "all-notes"
  | "search";

export type NoteCategory =
  | "tips"
  | "methods"
  | "templates"
  | "expressions"
  | "mistakes"
  | "personal";

export type CategoryId = "vocabulary" | "flashcards" | NoteCategory;
export type EntryCategory = "vocabulary" | NoteCategory;

interface EntryBase {
  id: string;
  section: SectionId;
  topic?: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VocabularyEntry extends EntryBase {
  kind: "vocabulary";
  category: "vocabulary";
  word: string;
  definition: string;
  french: string;
  arabic: string;
  synonyms: string[];
  example: string;
}

export interface NoteEntry extends EntryBase {
  kind: "note";
  category: NoteCategory;
  title: string;
  content: string;
}

export type Entry = VocabularyEntry | NoteEntry;

export interface NotebookData {
  version: 1;
  entries: Entry[];
}

export interface EntryDraft {
  kind: EntryKind;
  section: SectionId;
  category: EntryCategory;
  topic: string;
  favorite: boolean;
  // vocabulary
  word: string;
  definition: string;
  french: string;
  arabic: string;
  synonyms: string;
  example: string;
  // note
  title: string;
  content: string;
}

export type EntryKind = "vocabulary" | "note";
