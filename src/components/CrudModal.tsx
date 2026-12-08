"use client";

import React, { useRef, useState } from "react";
import { X, CheckCircle2, ImagePlus, Trash2, Upload, Plus, ArrowLeft } from "lucide-react";
import { fileToDataUrl, filesToDataUrls } from "@/lib/imageUpload";

export type FieldValue = string | number | boolean | string[];

export interface FieldConfig {
  key: string;
  label: string;
  /**
   * - "combobox": pick an existing option from `options` OR type a new value inline.
   * - "select": strict choice from `options`.
   * - "image": single uploaded image (stored as a data-URL string).
   * - "gallery": multiple uploaded images (stored as string[]).
   * - "tags": free chip list (stored as string[]).
   * - "textarea": multi-line text.
   */
  type?:
    | "text"
    | "number"
    | "select"
    | "combobox"
    | "checkbox"
    | "image"
    | "gallery"
    | "tags"
    | "textarea";
  options?: string[];
  placeholder?: string;
  required?: boolean;
  /** Smaller helper line shown under the field. */
  hint?: string;
  /** Force this field onto its own full-width row. */
  fullWidth?: boolean;
}

interface CrudModalProps {
  title: string;
  subtitle?: string;
  fields: FieldConfig[];
  initialValues?: Record<string, FieldValue>;
  submitLabel?: string;
  onClose: () => void;
  onSubmit: (values: Record<string, FieldValue>) => void;
  /**
   * Force presentation. When omitted, big forms (many fields, or any
   * image/gallery/textarea field) auto-open as a full page with a Back button;
   * small forms stay as a centered popup.
   */
  fullPage?: boolean;
}

export function CrudModal({
  title,
  subtitle,
  fields,
  initialValues = {},
  submitLabel = "Save Record",
  onClose,
  onSubmit,
  fullPage,
}: CrudModalProps) {
  const [values, setValues] = useState<Record<string, FieldValue>>(() => {
    const init: Record<string, FieldValue> = {};
    fields.forEach((f) => {
      if (initialValues[f.key] !== undefined) {
        init[f.key] = initialValues[f.key];
      } else if (f.type === "checkbox") {
        init[f.key] = true;
      } else if (f.type === "gallery" || f.type === "tags") {
        init[f.key] = [];
      } else if (f.type === "select" && f.options?.length) {
        init[f.key] = f.options[0];
      } else if (f.type === "combobox" || f.type === "image" || f.type === "textarea") {
        init[f.key] = "";
      } else if (f.type === "number") {
        init[f.key] = 0;
      } else {
        init[f.key] = "";
      }
    });
    return init;
  });

  const [uploading, setUploading] = useState<string | null>(null);
  const [tagDraft, setTagDraft] = useState<Record<string, string>>({});

  const asArray = (v: FieldValue | undefined): string[] =>
    Array.isArray(v) ? v : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(values);
    onClose();
  };

  const addTag = (key: string) => {
    const draft = (tagDraft[key] || "").trim();
    if (!draft) return;
    setValues((p) => {
      const cur = asArray(p[key]);
      if (cur.includes(draft)) return p;
      return { ...p, [key]: [...cur, draft] };
    });
    setTagDraft((p) => ({ ...p, [key]: "" }));
  };

  const isBig =
    fullPage ??
    (fields.length > 5 ||
      fields.some((f) => ["image", "gallery", "textarea"].includes(f.type || "")));

  const fieldsGrid = (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {fields.map((f) => {
              if (f.type === "checkbox") {
                return (
                  <label
                    key={f.key}
                    className="sm:col-span-2 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(values[f.key])}
                      onChange={(e) =>
                        setValues((p) => ({ ...p, [f.key]: e.target.checked }))
                      }
                      className="h-4 w-4 rounded accent-indigo-600"
                    />
                    {f.label}
                  </label>
                );
              }

              const wide =
                f.fullWidth ||
                ["image", "gallery", "tags", "textarea"].includes(f.type || "") ||
                f.key === "name" ||
                f.key === "title" ||
                f.key === "notes";

              return (
                <div key={f.key} className={wide ? "sm:col-span-2" : ""}>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {f.label}
                  </label>

                  {/* ---- IMAGE (single) ---- */}
                  {f.type === "image" ? (
                    <ImageField
                      value={String(values[f.key] ?? "")}
                      busy={uploading === f.key}
                      onPick={async (file) => {
                        setUploading(f.key);
                        try {
                          const url = await fileToDataUrl(file);
                          setValues((p) => ({ ...p, [f.key]: url }));
                        } finally {
                          setUploading(null);
                        }
                      }}
                      onClear={() => setValues((p) => ({ ...p, [f.key]: "" }))}
                    />
                  ) : f.type === "gallery" ? (
                    /* ---- GALLERY (multiple) ---- */
                    <GalleryField
                      value={asArray(values[f.key])}
                      busy={uploading === f.key}
                      onAdd={async (files) => {
                        setUploading(f.key);
                        try {
                          const urls = await filesToDataUrls(files);
                          setValues((p) => ({
                            ...p,
                            [f.key]: [...asArray(p[f.key]), ...urls],
                          }));
                        } finally {
                          setUploading(null);
                        }
                      }}
                      onRemove={(idx) =>
                        setValues((p) => ({
                          ...p,
                          [f.key]: asArray(p[f.key]).filter((_, i) => i !== idx),
                        }))
                      }
                    />
                  ) : f.type === "tags" ? (
                    /* ---- TAGS ---- */
                    <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2">
                      <div className="flex flex-wrap gap-1.5">
                        {asArray(values[f.key]).map((tag, i) => (
                          <span
                            key={`${tag}-${i}`}
                            className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() =>
                                setValues((p) => ({
                                  ...p,
                                  [f.key]: asArray(p[f.key]).filter((_, j) => j !== i),
                                }))
                              }
                              className="text-indigo-400 hover:text-indigo-700"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                        <input
                          value={tagDraft[f.key] || ""}
                          onChange={(e) =>
                            setTagDraft((p) => ({ ...p, [f.key]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === ",") {
                              e.preventDefault();
                              addTag(f.key);
                            }
                          }}
                          onBlur={() => addTag(f.key)}
                          placeholder={f.placeholder || "Type & press Enter…"}
                          className="flex-1 min-w-[8rem] bg-transparent px-1 py-0.5 text-xs text-slate-900 focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      required={f.required}
                      placeholder={f.placeholder}
                      value={String(values[f.key] ?? "")}
                      onChange={(e) =>
                        setValues((p) => ({ ...p, [f.key]: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none resize-y"
                    />
                  ) : f.type === "select" ? (
                    <select
                      value={String(values[f.key] ?? "")}
                      onChange={(e) =>
                        setValues((p) => ({ ...p, [f.key]: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    >
                      {f.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "combobox" ? (
                    <>
                      <input
                        list={`cb-${f.key}`}
                        required={f.required}
                        placeholder={f.placeholder || "Pick existing or type new…"}
                        value={String(values[f.key] ?? "")}
                        onChange={(e) =>
                          setValues((p) => ({ ...p, [f.key]: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                      <datalist id={`cb-${f.key}`}>
                        {f.options?.map((opt) => (
                          <option key={opt} value={opt} />
                        ))}
                      </datalist>
                    </>
                  ) : (
                    <input
                      type={f.type || "text"}
                      required={f.required}
                      placeholder={f.placeholder}
                      value={String(values[f.key] ?? "")}
                      onChange={(e) =>
                        setValues((p) => ({
                          ...p,
                          [f.key]:
                            f.type === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  )}

                  {f.hint && (
                    <p className="mt-1 text-[10px] text-slate-400">{f.hint}</p>
                  )}
                </div>
              );
            })}
    </div>
  );

  const footer = (
    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
      <button
        type="button"
        onClick={onClose}
        className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs cursor-pointer"
      >
        <CheckCircle2 className="h-4 w-4" /> {submitLabel}
      </button>
    </div>
  );

  /* ---- Big form → full page with a Back button ---- */
  if (isBig) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-50 overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate">{title}</h3>
              {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
            </div>
          </div>
          <button
            type="submit"
            form="crud-fullpage-form"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" /> {submitLabel}
          </button>
        </div>
        <form
          id="crud-fullpage-form"
          onSubmit={handleSubmit}
          className="mx-auto max-w-3xl p-4 sm:p-6 space-y-4"
        >
          {fieldsGrid}
          {footer}
        </form>
      </div>
    );
  }

  /* ---- Small form → centered popup ---- */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[78vh] overflow-y-auto"
        >
          {fieldsGrid}
          {footer}
        </form>
      </div>
    </div>
  );
}

/* ---------- single image field ---------- */
function ImageField({
  value,
  busy,
  onPick,
  onClear,
}: {
  value: string;
  busy: boolean;
  onPick: (file: File) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="preview" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus className="h-6 w-6 text-slate-300" />
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" />
          {busy ? "Uploading…" : value ? "Replace Image" : "Upload Image"}
        </button>
        {value && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700"
          >
            <Trash2 className="h-3 w-3" /> Remove
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* ---------- multi-image gallery field ---------- */
function GalleryField({
  value,
  busy,
  onAdd,
  onRemove,
}: {
  value: string[];
  busy: boolean;
  onAdd: (files: FileList) => void;
  onRemove: (idx: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {value.map((src, i) => (
          <div
            key={i}
            className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`image ${i + 1}`} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="absolute right-0.5 top-0.5 rounded-md bg-white/90 p-0.5 text-rose-600 opacity-0 shadow-sm group-hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
            {i === 0 && (
              <span className="absolute bottom-0 left-0 right-0 bg-indigo-600/90 py-0.5 text-center text-[8px] font-bold uppercase tracking-wide text-white">
                Cover
              </span>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="aspect-square rounded-lg border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-indigo-400 hover:text-indigo-500 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span className="text-[9px] font-semibold">{busy ? "…" : "Add"}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onAdd(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
