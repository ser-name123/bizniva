"use client";

import React, { useRef, useState } from "react";
import {
  FileSpreadsheet,
  Upload,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { exportToExcelCsv, parseCsvText } from "@/utils/excelCsv";

interface ImportExcelModalProps {
  title: string;
  sampleHeaders: string[];
  sampleRows: (string | number)[][];
  onClose: () => void;
  onImportRows: (rows: Record<string, string>[]) => void;
}

export function ImportExcelModal({
  title,
  sampleHeaders,
  sampleRows,
  onClose,
  onImportRows,
}: ImportExcelModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [parsedHeaders, setParsedHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<string[][]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleFile = (file: File) => {
    setError("");
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = String(e.target?.result || "");
      const { headers, rows } = parseCsvText(text);
      if (headers.length === 0 || rows.length === 0) {
        setError("File empty hai ya valid CSV/Excel format mein nahi hai.");
        return;
      }
      setParsedHeaders(headers);
      setParsedRows(rows);
    };
    reader.readAsText(file);
  };

  const loadSamplePreview = () => {
    setError("");
    setFileName("sample_import_data.csv");
    setParsedHeaders(sampleHeaders);
    setParsedRows(sampleRows.map((r) => r.map(String)));
  };

  const confirmImport = () => {
    const mapped = parsedRows.map((r) => {
      const obj: Record<string, string> = {};
      parsedHeaders.forEach((h, idx) => {
        obj[h] = r[idx] ?? "";
      });
      return obj;
    });
    onImportRows(mapped);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="text-xs text-slate-500">
                Upload Excel (.csv) file or download sample template
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-5">
            <div>
              <p className="text-xs font-bold text-slate-800">
                {fileName ? `Selected: ${fileName}` : "Choose CSV / Excel Export File"}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Columns: {sampleHeaders.join(", ")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  exportToExcelCsv(
                    `${title.toLowerCase().replace(/\s+/g, "_")}_template.csv`,
                    sampleHeaders,
                    sampleRows
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Sample Template
              </button>
              <button
                type="button"
                onClick={loadSamplePreview}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                Try Sample Data
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" /> Upload File
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {parsedRows.length > 0 && (
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-emerald-50 px-4 py-2 border-b border-emerald-100 flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  {parsedRows.length} rows ready to import
                </span>
              </div>
              <div className="max-h-48 overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                      {parsedHeaders.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedRows.slice(0, 5).map((r, i) => (
                      <tr key={i}>
                        {r.map((cell, j) => (
                          <td key={j} className="px-3 py-2 text-slate-700">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsedRows.length === 0}
            onClick={confirmImport}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 cursor-pointer"
          >
            Import {parsedRows.length > 0 ? `(${parsedRows.length} Rows)` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}
