"use client";

import React from "react";
import { Inbox, Plus, RotateCcw } from "lucide-react";

/**
 * Friendly placeholder shown when a list/table has no rows (either nothing
 * exists yet, or a search/filter matched nothing). Keeps screens from looking
 * broken or "unfinished".
 */
export function EmptyState({
  title,
  message,
  icon: Icon = Inbox,
  actionLabel,
  onAction,
  resetLabel,
  onReset,
}: {
  title: string;
  message?: string;
  icon?: React.ComponentType<{ className?: string }>;
  actionLabel?: string;
  onAction?: () => void;
  resetLabel?: string;
  onReset?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-300 shadow-2xs ring-1 ring-slate-200">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-sm font-bold text-slate-900">{title}</h3>
      {message && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{message}</p>
      )}
      {(onAction || onReset) && (
        <div className="mt-4 flex items-center gap-2">
          {onAction && actionLabel && (
            <button
              onClick={onAction}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> {actionLabel}
            </button>
          )}
          {onReset && (
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> {resetLabel || "Clear filters"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
