"use client";

import React, { useState } from "react";
import { Plus, Trash2, CheckCircle2, ArrowLeft, Truck } from "lucide-react";
import { ProductItem, SupplierItem, PurchaseOrder, POLine } from "@/data/mockData";
import { mergeOptions, pluck } from "@/lib/lookups";
import { fileToDataUrl } from "@/lib/imageUpload";

type Row = { productId: string; qty: number; rate: number };

export function CreatePurchaseOrderModal({
  products,
  suppliers,
  orders,
  editingPO,
  onClose,
  onSave,
}: {
  products: ProductItem[];
  suppliers: SupplierItem[];
  orders: PurchaseOrder[];
  editingPO?: PurchaseOrder | null;
  onClose: () => void;
  onSave: (po: PurchaseOrder, isEdit: boolean) => void;
}) {
  const purchasable = products.filter((p) => p.itemType === "Product");

  const [supplier, setSupplier] = useState(editingPO?.supplier || "");
  const [attachment, setAttachment] = useState(editingPO?.attachment || "");
  const [uploading, setUploading] = useState(false);
  const [rows, setRows] = useState<Row[]>(
    editingPO?.items && editingPO.items.length > 0
      ? editingPO.items.map((it) => ({ productId: it.productId, qty: it.qty, rate: it.rate }))
      : [{ productId: purchasable[0]?.id || "", qty: 1, rate: purchasable[0]?.purchasePrice || 0 }]
  );

  const supplierOptions = mergeOptions([], pluck(suppliers, "name"), pluck(orders, "supplier"));

  const updateRow = (i: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const addRow = () =>
    setRows((prev) => [
      ...prev,
      { productId: purchasable[0]?.id || "", qty: 1, rate: purchasable[0]?.purchasePrice || 0 },
    ]);
  const removeRow = (i: number) => setRows((prev) => prev.filter((_, idx) => idx !== i));

  const lines: POLine[] = rows
    .map((r) => {
      const p = products.find((x) => x.id === r.productId);
      if (!p) return null;
      return { productId: p.id, name: p.name, sku: p.sku, qty: Number(r.qty) || 0, rate: Number(r.rate) || 0 };
    })
    .filter((x): x is POLine => x !== null && x.qty > 0);

  const amount = lines.reduce((a, l) => a + l.qty * l.rate, 0);
  const itemsSummary = lines.map((l) => `${l.name} x${l.qty}`).join(", ");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplier.trim() || lines.length === 0) return;
    if (editingPO) {
      onSave(
        { ...editingPO, supplier, itemsSummary, amount, items: lines, attachment: attachment || undefined },
        true
      );
    } else {
      const po: PurchaseOrder = {
        id: `po-${Date.now()}`,
        poNo: `PO-2026-0${Math.floor(90 + Math.random() * 9)}`,
        supplier,
        date: "08 Dec 2026",
        itemsSummary,
        amount,
        stage: "PO Created",
        items: lines,
        attachment: attachment || undefined,
      };
      onSave(po, false);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 overflow-y-auto">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 px-4 sm:px-6 py-3.5 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 truncate">
              <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
              {editingPO ? `Edit ${editingPO.poNo}` : "Create Purchase Order"}
            </h2>
            <p className="text-xs text-slate-500 truncate">
              Line items drive goods-receipt stock inward
            </p>
          </div>
        </div>
        <button
          type="submit"
          form="create-po-form"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" />
          {editingPO ? "Save" : "Create PO"}
        </button>
      </div>

      <form id="create-po-form" onSubmit={submit} className="mx-auto max-w-3xl p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier</label>
            <input
              list="po-suppliers"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              required
              placeholder="Pick or type a supplier…"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <datalist id="po-suppliers">
              {supplierOptions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">Line Items</span>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {rows.map((r, i) => {
              const p = products.find((x) => x.id === r.productId);
              return (
                <div key={i} className="grid grid-cols-12 gap-2 items-center px-4 py-2.5">
                  <div className="col-span-5">
                    <select
                      value={r.productId}
                      onChange={(e) => {
                        const np = products.find((x) => x.id === e.target.value);
                        updateRow(i, { productId: e.target.value, rate: np?.purchasePrice ?? r.rate });
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                    >
                      {purchasable.map((pp) => (
                        <option key={pp.id} value={pp.id}>
                          {pp.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      min={1}
                      value={r.qty}
                      onChange={(e) => updateRow(i, { qty: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                      placeholder="Qty"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      min={0}
                      value={r.rate}
                      onChange={(e) => updateRow(i, { rate: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                      placeholder="Rate"
                    />
                  </div>
                  <div className="col-span-2 text-right text-xs font-semibold text-slate-900 tabular-nums">
                    ₹{((Number(r.qty) || 0) * (Number(r.rate) || 0)).toLocaleString("en-IN")}
                  </div>
                  <div className="col-span-1 text-right">
                    {rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRow(i)}
                        className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="col-span-12 -mt-1">
                    <span className="text-[10px] text-slate-400">
                      {p ? `SKU ${p.sku} • in stock ${p.stock}` : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between bg-slate-50">
            <span className="text-xs font-semibold text-slate-600">PO Total (excl. GST)</span>
            <span className="text-sm font-extrabold text-indigo-700">₹{amount.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Supplier Bill / GRN Document (optional)
          </label>
          <div className="flex items-center gap-3">
            {attachment ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={attachment} alt="bill" className="h-16 w-16 rounded-lg border border-slate-200 object-cover" />
            ) : (
              <div className="h-16 w-16 rounded-lg border border-dashed border-slate-300 bg-slate-50" />
            )}
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
              {uploading ? "Uploading…" : attachment ? "Replace" : "Upload"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setUploading(true);
                  try {
                    setAttachment(await fileToDataUrl(f));
                  } finally {
                    setUploading(false);
                  }
                  e.target.value = "";
                }}
              />
            </label>
            {attachment && (
              <button
                type="button"
                onClick={() => setAttachment("")}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
