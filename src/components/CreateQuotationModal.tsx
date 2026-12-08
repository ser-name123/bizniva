"use client";

import React, { useState } from "react";
import { Plus, Trash2, CheckCircle2, FileText, ArrowLeft } from "lucide-react";
import {
  CustomerItem,
  ProductItem,
  QuotationDoc,
  InvoiceLine,
} from "@/data/mockData";

const DOC_TYPES: QuotationDoc["docType"][] = [
  "Quotation",
  "Sales Order",
  "Delivery Challan",
  "Credit Note",
  "Debit Note",
];
const STATUSES: QuotationDoc["status"][] = ["Open", "Approved", "Issued", "Converted"];

export function CreateQuotationModal({
  products,
  customers,
  editingDoc,
  onClose,
  onSave,
}: {
  products: ProductItem[];
  customers: CustomerItem[];
  editingDoc?: QuotationDoc | null;
  onClose: () => void;
  onSave: (doc: QuotationDoc, isEdit: boolean) => void;
}) {
  const [docType, setDocType] = useState<QuotationDoc["docType"]>(
    editingDoc?.docType || "Quotation"
  );
  const [customer, setCustomer] = useState(
    editingDoc?.customer || customers[0]?.name || ""
  );
  const [validUntil, setValidUntil] = useState(editingDoc?.validUntil || "22 Dec 2026");
  const [status, setStatus] = useState<QuotationDoc["status"]>(editingDoc?.status || "Open");
  const [rows, setRows] = useState<{ productId: string; qty: number }[]>(
    editingDoc?.items && editingDoc.items.length > 0
      ? editingDoc.items.map((it) => ({ productId: it.productId, qty: it.qty }))
      : [{ productId: products[0]?.id || "prd-1", qty: 1 }]
  );

  const lines = rows.map((r) => {
    const product = products.find((p) => p.id === r.productId) || products[0];
    const taxable = product.sellingPrice * r.qty;
    const taxAmount = (taxable * product.gstRate) / 100;
    return { ...r, product, taxable, taxAmount, gross: taxable + taxAmount };
  });
  const amount = Math.round(lines.reduce((a, l) => a + l.gross, 0) * 100) / 100;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const items: InvoiceLine[] = lines.map((l) => ({
      productId: l.product.id,
      name: l.product.name,
      hsn: l.product.hsn,
      qty: l.qty,
      unit: l.product.unit,
      rate: l.product.sellingPrice,
      gstRate: l.product.gstRate,
      taxable: Math.round(l.taxable * 100) / 100,
      taxAmount: Math.round(l.taxAmount * 100) / 100,
      image: l.product.image,
    }));
    const doc: QuotationDoc = {
      id: editingDoc?.id || `qt-${Date.now()}`,
      docNo: editingDoc?.docNo || `QTN/26-27/0${Math.floor(110 + Math.random() * 80)}`,
      docType,
      customer: customer.trim() || "Walk-in",
      date: editingDoc?.date || "08 Dec 2026",
      validUntil,
      amount,
      status,
      items,
    };
    onSave(doc, Boolean(editingDoc));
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
              <FileText className="h-4 w-4 text-indigo-600 shrink-0" />
              {editingDoc ? `Edit ${editingDoc.docNo}` : "Create Itemized Quotation / Order"}
            </h2>
            <p className="text-xs text-slate-500 truncate">Line items feed the invoice on conversion</p>
          </div>
        </div>
        <button
          type="submit"
          form="create-quotation-form"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" />
          {editingDoc ? "Save" : "Create"}
        </button>
      </div>

      <form id="create-quotation-form" onSubmit={submit} className="mx-auto max-w-3xl p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as QuotationDoc["docType"])}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {DOC_TYPES.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Customer</label>
              <input
                list="qt-customers"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Pick or type a customer…"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <datalist id="qt-customers">
                {customers.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Valid Until</label>
              <input
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as QuotationDoc["status"])}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 flex items-center justify-between border-b border-slate-200">
              <span className="text-xs font-bold text-slate-700">Line Items</span>
              <button
                type="button"
                onClick={() =>
                  setRows((p) => [...p, { productId: products[0]?.id || "prd-1", qty: 1 }])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {lines.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center px-4 py-2.5">
                  <div className="col-span-6">
                    <select
                      value={row.productId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRows((p) => p.map((it, i) => (i === idx ? { ...it, productId: val } : it)));
                      }}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (₹{p.sellingPrice})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      min={1}
                      value={row.qty}
                      onChange={(e) => {
                        const qty = Math.max(1, Number(e.target.value));
                        setRows((p) => p.map((it, i) => (i === idx ? { ...it, qty } : it)));
                      }}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-center"
                    />
                  </div>
                  <div className="col-span-3 text-right text-xs font-semibold text-slate-900">
                    ₹{row.gross.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                  </div>
                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => setRows((p) => p.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <span className="text-xs font-semibold text-slate-600">Document Total (incl. GST)</span>
            <span className="text-sm font-extrabold text-indigo-700">
              ₹{amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              {editingDoc ? "Save Changes" : "Create Document"}
            </button>
          </div>
      </form>
    </div>
  );
}
