"use client";

import { useRef } from "react";
import {
  Download,
  FileJson,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";

export function DataModal({
  open,
  onClose,
  onExport,
  onImportFile,
  onClearAll,
  onRestoreExamples,
}: {
  open: boolean;
  onClose: () => void;
  onExport: () => void;
  onImportFile: (file: File) => void;
  onClearAll: () => void;
  onRestoreExamples: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Data and backup"
        className="animate-modal-in w-full max-w-md rounded-3xl border border-line bg-sidebar shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-line-soft px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-violet-300">
              <FileJson size={18} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-ink">Data &amp; Backup</h2>
              <p className="text-[11px] text-muted">Your notebook lives in this browser</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-muted hover:bg-surface-3 hover:text-ink"
          >
            <X size={18} />
          </button>
        </header>

        <div className="space-y-2.5 p-6">
          <button
            type="button"
            onClick={() => {
              onExport();
              onClose();
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-3.5 text-left transition-colors hover:border-accent/40 hover:bg-surface-2"
          >
            <Download size={17} className="text-violet-300" />
            <span>
              <span className="block text-sm font-medium text-ink">Export as JSON</span>
              <span className="block text-xs text-subtle">
                Download a backup of all entries
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-3.5 text-left transition-colors hover:border-accent/40 hover:bg-surface-2"
          >
            <Upload size={17} className="text-violet-300" />
            <span>
              <span className="block text-sm font-medium text-ink">Import from JSON</span>
              <span className="block text-xs text-subtle">
                Merge or replace your current notebook
              </span>
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) {
                onImportFile(file);
                onClose();
              }
            }}
          />

          <button
            type="button"
            onClick={() => {
              onRestoreExamples();
              onClose();
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-3.5 text-left transition-colors hover:border-accent/40 hover:bg-surface-2"
          >
            <RotateCcw size={17} className="text-violet-300" />
            <span>
              <span className="block text-sm font-medium text-ink">
                Load starter examples
              </span>
              <span className="block text-xs text-subtle">
                Adds the sample words, tips &amp; templates
              </span>
            </span>
          </button>

          <div className="my-2 border-t border-line-soft" />

          <button
            type="button"
            onClick={() => {
              onClose();
              onClearAll();
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3.5 text-left transition-colors hover:border-rose-400/50 hover:bg-rose-500/10"
          >
            <Trash2 size={17} className="text-rose-300" />
            <span>
              <span className="block text-sm font-medium text-rose-200">
                Clear all entries
              </span>
              <span className="block text-xs text-rose-300/60">
                Remove everything from this browser
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
