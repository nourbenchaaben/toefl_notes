"use client";

import React from "react";
import { cn } from "@/lib/utils";

const INLINE_TOKEN =
  /(\*\*[^*]+\*\*|\*[^*\n]+\*|_[^_\n]+_|`[^`\n]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(INLINE_TOKEN);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (
      (part.startsWith("*") && part.endsWith("*") && part.length > 2) ||
      (part.startsWith("_") && part.endsWith("_") && part.length > 2)
    ) {
      return (
        <em key={key} className="italic text-ink/90">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded-md border border-line bg-canvas/70 px-1.5 py-0.5 font-mono text-[0.85em] text-violet-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (link) {
      return (
        <a
          key={key}
          href={link[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-300 underline decoration-violet-400/50 underline-offset-2 hover:text-violet-200"
        >
          {link[1]}
        </a>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function isBlockStart(line: string): boolean {
  return (
    /^\s*([-*+]|\d+[.)])\s+/.test(line) ||
    /^#{1,3}\s+/.test(line) ||
    /^>\s?/.test(line) ||
    /^```/.test(line)
  );
}

export function MarkdownContent({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        code.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={key++}
          className="my-2 overflow-x-auto rounded-xl border border-line bg-canvas/80 p-3 font-mono text-xs leading-relaxed text-violet-100"
        >
          <code>{code.join("\n")}</code>
        </pre>
      );
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const size =
        heading[1].length === 1
          ? "text-base font-semibold"
          : heading[1].length === 2
            ? "text-sm font-semibold"
            : "text-sm font-medium";
      blocks.push(
        <p key={key++} className={cn("mt-2 first:mt-0 text-ink", size)}>
          {renderInline(heading[2], `h${key}`)}
        </p>
      );
      i++;
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul
          key={key++}
          className="my-2 space-y-1.5 pl-5 list-disc marker:text-violet-400 first:mt-0"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-0.5 leading-relaxed">
              {renderInline(item, `ul${key}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push(
        <ol
          key={key++}
          className="my-2 space-y-1.5 pl-5 list-decimal marker:text-violet-400 first:mt-0"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-0.5 leading-relaxed">
              {renderInline(item, `ol${key}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="my-2 border-l-2 border-violet-500/60 pl-3 italic text-muted"
        >
          {quote.map((q, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <br />}
              {renderInline(q, `q${key}-${idx}`)}
            </React.Fragment>
          ))}
        </blockquote>
      );
      continue;
    }

    const paragraph: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !isBlockStart(lines[i])
    ) {
      paragraph.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={key++} className="my-2 leading-relaxed first:mt-0 last:mb-0">
        {paragraph.map((p, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <br />}
            {renderInline(p, `p${key}-${idx}`)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return (
    <div className={cn("text-sm text-muted", className)}>{blocks}</div>
  );
}
