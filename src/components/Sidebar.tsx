"use client";

import { Database, Lock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandIcon, ViewIcon } from "./Icons";
import type { ViewId } from "@/lib/types";

const SECTION_VIEW_IDS: ViewId[] = ["reading", "listening", "speaking", "writing"];
const LIBRARY_VIEW_IDS: ViewId[] = ["vocabulary", "flashcards", "all-notes"];

const LABELS: Record<ViewId, string> = {
  home: "Home",
  reading: "Reading",
  listening: "Listening",
  speaking: "Speaking",
  writing: "Writing",
  vocabulary: "Vocabulary Bank",
  flashcards: "Flashcards",
  "all-notes": "All Notes",
  search: "Search",
};

export function Sidebar({
  activeView,
  onNavigate,
  onOpenData,
  mobileOpen,
  onCloseMobile,
}: {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  onOpenData: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const navButton = (id: ViewId) => {
    const Icon = ViewIcon[id === "search" ? "home" : id];
    const active = activeView === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => {
          onNavigate(id);
          onCloseMobile();
        }}
        className={cn(
          "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
          active
            ? "bg-accent-soft text-violet-100"
            : "text-muted hover:bg-surface-2 hover:text-ink"
        )}
      >
        {active && (
          <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-violet-400" />
        )}
        <Icon
          size={17}
          className={cn(
            "shrink-0 transition-colors",
            active ? "text-violet-300" : "text-subtle group-hover:text-violet-300"
          )}
        />
        <span>{LABELS[id]}</span>
      </button>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line-soft bg-sidebar transition-transform duration-200 ease-out lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-5 pb-5 pt-6">
          <button
            type="button"
            onClick={() => {
              onNavigate("home");
              onCloseMobile();
            }}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 shadow-glow">
              <BrandIcon size={20} className="text-white" />
            </span>
            <span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                FluentPrep
              </span>
              <span className="block text-sm font-semibold tracking-tight text-ink">
                Smart Notebook
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-muted hover:bg-surface-3 hover:text-ink lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
          <div>{navButton("home")}</div>

          <div>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">
              TOEFL Sections
            </p>
            <div className="space-y-1">{SECTION_VIEW_IDS.map(navButton)}</div>
          </div>

          <div>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">
              Library
            </p>
            <div className="space-y-1">{LIBRARY_VIEW_IDS.map(navButton)}</div>
          </div>
        </nav>

        <div className="border-t border-line-soft p-3">
          <button
            type="button"
            onClick={() => {
              onOpenData();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <Database size={16} className="text-subtle" />
            Data &amp; Backup
          </button>
          <p className="flex items-center gap-1.5 px-3 pt-1 text-[11px] text-subtle">
            <Lock size={11} /> Saved locally on this device
          </p>
        </div>
      </aside>
    </>
  );
}
