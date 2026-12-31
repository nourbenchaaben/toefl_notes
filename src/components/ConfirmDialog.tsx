"use client";

import { X } from "lucide-react";

export interface ConfirmAction {
  label: string;
  onClick: () => void;
  variant?: "primary" | "danger" | "secondary";
}

export function ConfirmDialog({
  title,
  description,
  actions,
  onClose,
}: {
  title: string;
  description: string;
  actions: ConfirmAction[];
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-modal-in w-full max-w-sm rounded-3xl border border-line bg-sidebar p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1 text-muted hover:bg-surface-3 hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          {actions.map((action) => {
            const cls =
              action.variant === "danger"
                ? "btn-secondary !border-rose-500/40 !text-rose-200 hover:!bg-rose-500/10"
                : action.variant === "secondary"
                  ? "btn-secondary"
                  : "btn-primary";
            return (
              <button
                key={action.label}
                type="button"
                onClick={() => {
                  onClose();
                  action.onClick();
                }}
                className={cls}
              >
                {action.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
