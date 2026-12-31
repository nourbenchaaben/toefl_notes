"use client";

import { useRef, useState } from "react";
import {
  Bold,
  Eye,
  Italic,
  List,
  ListOrdered,
  Pencil,
  Quote,
  Heading2,
} from "lucide-react";
import { MarkdownContent } from "./MarkdownContent";
import { cn } from "@/lib/utils";

type Action = "bold" | "italic" | "heading" | "bullet" | "numbered" | "quote";

export function MarkdownEditor({
  value,
  onChange,
  placeholder = "Write your note…",
  rows = 8,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  const apply = (action: Action) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    let replacement = "";
    let cursorStart = start;
    let cursorEnd = end;

    if (action === "bold" || action === "italic") {
      const marker = action === "bold" ? "**" : "*";
      const text = selected || (action === "bold" ? "bold text" : "italic text");
      replacement = `${marker}${text}${marker}`;
      cursorStart = start + marker.length;
      cursorEnd = cursorStart + text.length;
    } else {
      const lines = (selected || "Line item").split("\n");
      const prefix = (index: number) => {
        switch (action) {
          case "heading":
            return "## ";
          case "bullet":
            return "- ";
          case "numbered":
            return `${index + 1}. `;
          case "quote":
            return "> ";
        }
      };
      replacement = lines.map((line, index) => `${prefix(index)}${line}`).join("\n");
      cursorStart = start;
      cursorEnd = start + replacement.length;
    }

    const next = value.slice(0, start) + replacement + value.slice(end);
    onChange(next);
    setPreview(false);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const tools: { action: Action; label: string; icon: typeof Bold }[] = [
    { action: "bold", label: "Bold", icon: Bold },
    { action: "italic", label: "Italic", icon: Italic },
    { action: "heading", label: "Heading", icon: Heading2 },
    { action: "bullet", label: "Bullet list", icon: List },
    { action: "numbered", label: "Numbered list", icon: ListOrdered },
    { action: "quote", label: "Quote", icon: Quote },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-canvas/70 focus-within:border-accent/60">
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-line bg-surface-2/60 px-2 py-1.5">
        <div className="flex items-center gap-0.5">
          {tools.map(({ action, label, icon: Icon }) => (
            <button
              key={action}
              type="button"
              title={label}
              aria-label={label}
              onClick={() => apply(action)}
              className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-3 hover:text-ink"
            >
              <Icon size={15} />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
            preview
              ? "bg-accent-soft text-violet-200"
              : "text-muted hover:bg-surface-3 hover:text-ink"
          )}
        >
          {preview ? <Pencil size={13} /> : <Eye size={13} />}
          {preview ? "Edit" : "Preview"}
        </button>
      </div>

      {preview ? (
        <div className="min-h-[180px] px-3.5 py-3">
          {value.trim() ? (
            <MarkdownContent content={value} />
          ) : (
            <p className="text-sm text-subtle">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="block w-full resize-y bg-transparent px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-subtle focus:outline-none focus:ring-0"
        />
      )}
      <div className="border-t border-line/70 px-3.5 py-1.5 text-[11px] text-subtle">
        Supports **bold**, *italic*, - bullet lists, 1. numbered lists &amp; `code`
      </div>
    </div>
  );
}
