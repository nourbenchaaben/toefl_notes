import type {
  CategoryId,
  EntryCategory,
  NoteCategory,
  SectionId,
  ViewId,
} from "./types";

export const SECTIONS: {
  id: SectionId;
  label: string;
  description: string;
  short: string;
}[] = [
  {
    id: "reading",
    label: "Reading",
    short: "Passages, inference & vocabulary",
    description: "Main ideas, inference questions, and the vocabulary you meet in passages.",
  },
  {
    id: "listening",
    label: "Listening",
    short: "Notes, abbreviations & intention",
    description: "Note-taking systems, abbreviations, and catching speaker intention.",
  },
  {
    id: "speaking",
    label: "Speaking",
    short: "Structure, fluency & expressions",
    description: "Response structures, useful expressions, pronunciation, and fluency.",
  },
  {
    id: "writing",
    label: "Writing",
    short: "Templates, grammar & connectors",
    description: "Email and essay formats, grammar rules, connectors, and academic style.",
  },
];

export const SECTION_TOPICS: Record<SectionId, string[]> = {
  reading: [
    "Vocabulary",
    "Inference strategies",
    "Main idea techniques",
    "Question-solving methods",
    "Mistakes to avoid",
  ],
  listening: [
    "Note-taking techniques",
    "Abbreviations",
    "Speaker intention",
    "Listening strategies",
    "Vocabulary",
  ],
  speaking: [
    "Response structures",
    "Useful expressions",
    "Pronunciation tips",
    "Fluency techniques",
    "Speaking templates",
  ],
  writing: [
    "Email formats",
    "Writing templates",
    "Grammar rules",
    "Academic expressions",
    "Connectors",
    "Sentence structures",
    "Writing strategies",
  ],
};

export const CATEGORIES: {
  id: CategoryId;
  label: string;
  short: string;
  tone: string;
}[] = [
  { id: "vocabulary", label: "Vocabulary", short: "Words & meanings", tone: "violet" },
  { id: "flashcards", label: "Flashcards", short: "Study your words", tone: "fuchsia" },
  { id: "tips", label: "Tips & Tricks", short: "Quick wins", tone: "amber" },
  {
    id: "methods",
    label: "Methods & Strategies",
    short: "Step-by-step approaches",
    tone: "sky",
  },
  {
    id: "templates",
    label: "Templates & Formats",
    short: "Reusable skeletons",
    tone: "emerald",
  },
  {
    id: "expressions",
    label: "Useful Expressions",
    short: "Phrases to reuse",
    tone: "pink",
  },
  {
    id: "mistakes",
    label: "Mistakes to Avoid",
    short: "Pitfalls & fixes",
    tone: "rose",
  },
  { id: "personal", label: "Personal Notes", short: "Anything else", tone: "slate" },
];

export const ENTRY_CATEGORIES: {
  id: EntryCategory;
  label: string;
  description: string;
  tone: string;
}[] = [
  { id: "vocabulary", label: "Vocabulary", description: "A word with meanings & example", tone: "violet" },
  { id: "tips", label: "Tips & Tricks", description: "Short practical advice", tone: "amber" },
  { id: "methods", label: "Methods & Strategies", description: "Step-by-step techniques", tone: "sky" },
  { id: "templates", label: "Templates & Formats", description: "Reusable text skeletons", tone: "emerald" },
  { id: "expressions", label: "Useful Expressions", description: "Phrases and connectors", tone: "pink" },
  { id: "mistakes", label: "Mistakes to Avoid", description: "Common traps to remember", tone: "rose" },
  { id: "personal", label: "Personal Notes", description: "Free-form reminders", tone: "slate" },
];

export const NOTE_CATEGORIES: NoteCategory[] = [
  "tips",
  "methods",
  "templates",
  "expressions",
  "mistakes",
  "personal",
];

export const SECTION_LABELS: Record<SectionId, string> = {
  reading: "Reading",
  listening: "Listening",
  speaking: "Speaking",
  writing: "Writing",
};

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  vocabulary: "Vocabulary",
  flashcards: "Flashcards",
  tips: "Tips & Tricks",
  methods: "Methods & Strategies",
  templates: "Templates & Formats",
  expressions: "Useful Expressions",
  mistakes: "Mistakes to Avoid",
  personal: "Personal Notes",
};

export const CATEGORY_TONES: Record<string, string> = {
  violet: "bg-violet-500/12 text-violet-300 border-violet-500/25",
  fuchsia: "bg-fuchsia-500/12 text-fuchsia-300 border-fuchsia-500/25",
  amber: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  sky: "bg-sky-500/12 text-sky-300 border-sky-500/25",
  emerald: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  pink: "bg-pink-500/12 text-pink-300 border-pink-500/25",
  rose: "bg-rose-500/12 text-rose-300 border-rose-500/25",
  slate: "bg-slate-500/12 text-slate-300 border-slate-500/25",
};

export const NAV_VIEWS: { id: ViewId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "reading", label: "Reading" },
  { id: "listening", label: "Listening" },
  { id: "speaking", label: "Speaking" },
  { id: "writing", label: "Writing" },
  { id: "vocabulary", label: "Vocabulary Bank" },
  { id: "flashcards", label: "Flashcards" },
  { id: "all-notes", label: "All Notes" },
];

export const STORAGE_KEY = "fluentprep_toefl_smart_notebook_v1";
