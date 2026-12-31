"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import {
  useNotebook,
} from "@/hooks/useNotebook";
import { createSeedData } from "@/lib/seed";
import { downloadNotebook, parseNotebookData } from "@/lib/storage";
import type {
  CategoryId,
  Entry,
  EntryDraft,
  SectionId,
  ViewId,
} from "@/lib/types";
import { entryToPlainText } from "@/lib/utils";
import { ConfirmDialog, type ConfirmAction } from "./ConfirmDialog";
import { DataModal } from "./DataModal";
import { EntryModal, type ModalRequest } from "./EntryModal";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { AllNotesView } from "./views/AllNotesView";
import { FlashcardsView } from "./views/FlashcardsView";
import { HomeView } from "./views/HomeView";
import { SearchResultsView } from "./views/SearchResultsView";
import { SectionView } from "./views/SectionView";
import { VocabularyBankView } from "./views/VocabularyBankView";

const SECTION_IDS: SectionId[] = ["reading", "listening", "speaking", "writing"];

async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
}

export function AppShell() {
  const {
    entries,
    hydrated,
    addEntry,
    updateEntry,
    deleteEntry,
    toggleFavorite,
    replaceAll,
    mergeEntries,
  } = useNotebook();

  const [view, setView] = useState<ViewId>("home");
  const [query, setQuery] = useState("");
  const [sectionCategory, setSectionCategory] = useState<CategoryId | "all">("all");
  const [sectionTopic, setSectionTopic] = useState("all");
  const [vocabSection, setVocabSection] = useState<SectionId | "all">("all");
  const [vocabFavorites, setVocabFavorites] = useState(false);
  const [flashcardSection, setFlashcardSection] = useState<SectionId | "all">("all");
  const [allSection, setAllSection] = useState<SectionId | "all">("all");
  const [allCategory, setAllCategory] = useState<CategoryId | "all">("all");
  const [allFavorites, setAllFavorites] = useState(false);
  const [searchSection, setSearchSection] = useState<SectionId | "all">("all");
  const [searchCategory, setSearchCategory] = useState<CategoryId | "all">("all");
  const [searchFavorites, setSearchFavorites] = useState(false);

  const [modalRequest, setModalRequest] = useState<ModalRequest | null>(null);
  const [dataOpen, setDataOpen] = useState(false);
  const [confirm, setConfirm] = useState<{
    title: string;
    description: string;
    actions: ConfirmAction[];
  } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const effectiveView: ViewId = query.trim() ? "search" : view;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string) => setToast(message), []);

  const navigate = useCallback((next: ViewId) => {
    setView(next);
    setQuery("");
    if (next !== "search" && SECTION_IDS.includes(next as SectionId)) {
      setSectionCategory("all");
      setSectionTopic("all");
    }
    if (next === "search") {
      setSearchSection("all");
      setSearchCategory("all");
      setSearchFavorites(false);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const defaultSection = useCallback((): SectionId => {
    if (SECTION_IDS.includes(view as SectionId)) return view as SectionId;
    if (view === "vocabulary" && vocabSection !== "all") return vocabSection;
    if (view === "flashcards" && flashcardSection !== "all") return flashcardSection;
    if (view === "all-notes" && allSection !== "all") return allSection;
    return "reading";
  }, [allSection, flashcardSection, view, vocabSection]);

  const openCreate = useCallback(
    (defaults?: Partial<EntryDraft>) => {
      setModalRequest({
        mode: "create",
        entry: null,
        defaults: { section: defaultSection(), ...defaults },
      });
    },
    [defaultSection]
  );

  const openEdit = useCallback((entry: Entry) => {
    setModalRequest({ mode: "edit", entry, defaults: null });
  }, []);

  const closeModal = useCallback(() => setModalRequest(null), []);

  const handleAdd = useCallback(
    (draft: EntryDraft) => {
      const created = addEntry(draft);
      if (created) {
        showToast(
          created.kind === "vocabulary"
            ? "Word saved — flashcard created automatically"
            : "Entry saved"
        );
      }
    },
    [addEntry, showToast]
  );

  const handleUpdate = useCallback(
    (id: string, draft: EntryDraft) => updateEntry(id, draft),
    [updateEntry]
  );

  const handleDelete = useCallback(
    (entry: Entry) => {
      const label = entry.kind === "vocabulary" ? `“${entry.word}”` : `“${entry.title}”`;
      setConfirm({
        title: "Delete this entry?",
        description: `${label} will be removed permanently${
          entry.kind === "vocabulary" ? ", along with its flashcard" : ""
        }.`,
        actions: [
          { label: "Cancel", variant: "secondary", onClick: () => {} },
          {
            label: "Delete",
            variant: "danger",
            onClick: () => {
              deleteEntry(entry.id);
              showToast("Entry deleted");
            },
          },
        ],
      });
    },
    [deleteEntry, showToast]
  );

  const handleCopy = useCallback(
    (entry: Entry) => {
      copyToClipboard(entryToPlainText(entry));
      showToast("Copied to clipboard");
    },
    [showToast]
  );

  const handleStudyFlashcards = useCallback((section: SectionId) => {
    setFlashcardSection(section);
    setQuery("");
    setView("flashcards");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleExport = useCallback(() => {
    downloadNotebook(entries);
    showToast("Notebook exported as JSON");
  }, [entries, showToast]);

  const handleImportFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const incoming = parseNotebookData(text);
        if (!incoming) {
          showToast("Could not read that JSON file");
          return;
        }
        setConfirm({
          title: "Import notebook",
          description: `Found ${incoming.length} ${incoming.length === 1 ? "entry" : "entries"}. Merge keeps your existing notes and adds new ones; replace overwrites your current notebook.`,
          actions: [
            { label: "Cancel", variant: "secondary", onClick: () => {} },
            {
              label: "Merge",
              variant: "primary",
              onClick: () => {
                mergeEntries(incoming);
                showToast(`Imported ${incoming.length} entries`);
              },
            },
            {
              label: "Replace",
              variant: "danger",
              onClick: () => {
                replaceAll(incoming);
                showToast("Notebook replaced");
              },
            },
          ],
        });
      } catch {
        showToast("Could not read that JSON file");
      }
    },
    [mergeEntries, replaceAll, showToast]
  );

  const handleClearAll = useCallback(() => {
    setConfirm({
      title: "Clear all entries?",
      description:
        "This removes every note, word, and flashcard from this browser. Export a backup first if you want to keep a copy.",
      actions: [
        { label: "Cancel", variant: "secondary", onClick: () => {} },
        {
          label: "Clear everything",
          variant: "danger",
          onClick: () => {
            replaceAll([]);
            showToast("Notebook cleared");
          },
        },
      ],
    });
  }, [replaceAll, showToast]);

  const handleRestoreExamples = useCallback(() => {
    mergeEntries(createSeedData().entries);
    showToast("Starter examples loaded");
  }, [mergeEntries, showToast]);

  const entryHandlers = {
    onEdit: openEdit,
    onDelete: handleDelete,
    onToggleFavorite: toggleFavorite,
    onCopy: handleCopy,
  };

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        activeView={effectiveView}
        onNavigate={navigate}
        onOpenData={() => setDataOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64">
        <TopBar
          query={query}
          onQueryChange={setQuery}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onQuickAdd={() => openCreate()}
        />

        <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
          {!hydrated ? (
            <div className="flex min-h-[50vh] items-center justify-center text-muted">
              <Loader2 size={22} className="animate-spin text-violet-400" />
            </div>
          ) : effectiveView === "search" ? (
            <SearchResultsView
              query={query}
              entries={entries}
              sectionFilter={searchSection}
              categoryFilter={searchCategory}
              favoritesOnly={searchFavorites}
              onSectionChange={setSearchSection}
              onCategoryChange={setSearchCategory}
              onFavoritesChange={setSearchFavorites}
              onClearSearch={() => setQuery("")}
              {...entryHandlers}
            />
          ) : effectiveView === "home" ? (
            <HomeView
              entries={entries}
              onNavigate={navigate}
              onQuickAdd={() => openCreate()}
              {...entryHandlers}
            />
          ) : SECTION_IDS.includes(effectiveView as SectionId) ? (
            <SectionView
              section={effectiveView as SectionId}
              entries={entries}
              categoryFilter={sectionCategory}
              topicFilter={sectionTopic}
              onCategoryChange={setSectionCategory}
              onTopicChange={setSectionTopic}
              onAddEntry={openCreate}
              onStudyFlashcards={handleStudyFlashcards}
              {...entryHandlers}
            />
          ) : effectiveView === "vocabulary" ? (
            <VocabularyBankView
              entries={entries}
              sectionFilter={vocabSection}
              favoritesOnly={vocabFavorites}
              onSectionChange={setVocabSection}
              onFavoritesChange={setVocabFavorites}
              onAddWord={openCreate}
              {...entryHandlers}
            />
          ) : effectiveView === "flashcards" ? (
            <FlashcardsView
              entries={entries}
              sectionFilter={flashcardSection}
              onSectionChange={setFlashcardSection}
              onAddWord={openCreate}
            />
          ) : (
            <AllNotesView
              entries={entries}
              sectionFilter={allSection}
              categoryFilter={allCategory}
              favoritesOnly={allFavorites}
              onSectionChange={setAllSection}
              onCategoryChange={setAllCategory}
              onFavoritesChange={setAllFavorites}
              onAddEntry={openCreate}
              {...entryHandlers}
            />
          )}
        </main>
      </div>

      <EntryModal
        key={modalRequest ? `${modalRequest.mode}-${modalRequest.entry?.id ?? "new"}` : "closed"}
        request={modalRequest}
        onClose={closeModal}
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
      />

      <DataModal
        open={dataOpen}
        onClose={() => setDataOpen(false)}
        onExport={handleExport}
        onImportFile={handleImportFile}
        onClearAll={handleClearAll}
        onRestoreExamples={handleRestoreExamples}
      />

      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          description={confirm.description}
          actions={confirm.actions}
          onClose={() => setConfirm(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          className="animate-modal-in fixed bottom-5 right-5 z-[70] flex items-center gap-2 rounded-xl border border-violet-500/40 bg-surface-2 px-4 py-2.5 text-sm text-ink shadow-glow"
        >
          <Check size={15} className="text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
