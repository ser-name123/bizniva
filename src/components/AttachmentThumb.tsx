"use client";

import React, { useState } from "react";
import { Paperclip, X } from "lucide-react";

/**
 * Self-contained attachment chip + fullscreen viewer.
 * Drop `{record.attachment && <AttachmentThumb src={record.attachment} />}`
 * into any list row — it manages its own open/close overlay.
 */
export function AttachmentThumb({
  src,
  label = "Bill",
  title,
}: {
  src: string;
  label?: string;
  title?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
        title="View attachment"
      >
        <Paperclip className="h-3 w-3" /> {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/80 p-6"
          onClick={() => setOpen(false)}
        >
          <button
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <div onClick={(e) => e.stopPropagation()} className="max-h-[85vh] max-w-3xl">
            {title && (
              <p className="mb-2 text-center text-xs font-semibold text-white/80">{title}</p>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={title || "attachment"}
              className="max-h-[80vh] w-auto rounded-xl border border-white/10 object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
