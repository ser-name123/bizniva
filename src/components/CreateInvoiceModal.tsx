"use client";

import React, { useState } from "react";
import { Plus, Trash2, ShieldAlert, CheckCircle2, ArrowLeft } from "lucide-react";
import { CustomerItem, ProductItem, InvoiceItem, InvoiceLine } from "@/data/mockData";

interface CreateInvoiceModalProps {
  customers: CustomerItem[];
  products: ProductItem[];
  editingInvoice?: InvoiceItem | null;
  onClose: () => void;
  onSave: (inv: InvoiceItem, isEdit: boolean) => void;
}

export function CreateInvoiceModal({
  customers,
  products,
  editingInvoice,
  onClose,
  onSave,
}: CreateInvoiceModalProps) {
  const [customerName, setCustomerName] = useState(
    editingInvoice?.customer || customers[0]?.name || "Rahul Enterprises"
  );
  const [gstType, setGstType] = useState<"CGST + SGST" | "IGST" | "Non-GST">(
    editingInvoice?.gstType || "CGST + SGST"
  );
  const [taxInclusive, setTaxInclusive] = useState<boolean>(
    editingInvoice?.taxInclusive ?? false
  );
  const [discount, setDiscount] = useState<number>(editingInvoice?.discount ?? 0);
  const [paymentMode, setPaymentMode] = useState<
    "UPI" | "Bank Transfer" | "Cash" | "Card" | "Pending"
  >(editingInvoice?.paymentMode || "UPI");
  const [paidAmount, setPaidAmount] = useState<number | "">(
    editingInvoice ? editingInvoice.paid : ""
  );

  const [selectedItems, setSelectedItems] = useState([
    { productId: products[0]?.id || "prd-1", qty: 5 },
    { productId: products[1]?.id || "prd-2", qty: 2 },
  ]);

  const rows = selectedItems.map((item) => {
    const product = products.find((p) => p.id === item.productId) || products[0];
    const rate = gstType === "Non-GST" ? 0 : product.gstRate / 100;
    const rawLine = product.sellingPrice * item.qty;

    let taxable = rawLine;
    let taxAmount = rawLine * rate;
    if (taxInclusive && rate > 0) {
      taxable = rawLine / (1 + rate);
      taxAmount = rawLine - taxable;
    }

    return { ...item, product, taxable, taxAmount, lineGross: taxable + taxAmount };
  });

  const rawSubtotal = rows.reduce((acc, r) => acc + r.taxable, 0);
  const subtotal = Math.max(0, rawSubtotal - discount);
  const tax = rows.reduce((acc, r) => acc + r.taxAmount, 0);
  const total = Math.max(0, subtotal + tax);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const roundedTotal = Math.round(total * 100) / 100;
    const actualPaid =
      paymentMode === "Pending"
        ? 0
        : paidAmount === ""
        ? roundedTotal
        : Math.min(roundedTotal, Number(paidAmount));

    const status: InvoiceItem["status"] =
      actualPaid >= roundedTotal
        ? "Paid"
        : actualPaid > 0
        ? "Partial"
        : "Overdue";

    const lineItems: InvoiceLine[] = rows.map((r) => ({
      productId: r.product.id,
      name: r.product.name,
      hsn: r.product.hsn,
      qty: r.qty,
      unit: r.product.unit,
      rate: r.product.sellingPrice,
      gstRate: gstType === "Non-GST" ? 0 : r.product.gstRate,
      taxable: Math.round(r.taxable * 100) / 100,
      taxAmount: Math.round(r.taxAmount * 100) / 100,
      image: r.product.image,
    }));

    const inv: InvoiceItem = {
      id: editingInvoice?.id || `inv-${Date.now()}`,
      invoiceNo:
        editingInvoice?.invoiceNo ||
        `BNV/26-27/0${Math.floor(419 + Math.random() * 80)}`,
      customer: customerName,
      gstType,
      taxInclusive,
      discount,
      date: editingInvoice?.date || "08 Dec 2026",
      dueDate: editingInvoice?.dueDate || "15 Dec 2026",
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: roundedTotal,
      paid: actualPaid,
      status,
      paymentMode,
      auditNote: editingInvoice
        ? "Edited via Billing • Audit trail preserved"
        : "Created via Smart Billing • Stock updated",
      items: lineItems,
    };
    onSave(inv, Boolean(editingInvoice));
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
            <h2 className="text-sm font-bold text-slate-900 truncate">
              {editingInvoice
                ? `Edit Invoice ${editingInvoice.invoiceNo}`
                : "Create Smart GST / Non-GST Invoice"}
            </h2>
            <p className="text-xs text-slate-500 truncate">
              Tax-inclusive/exclusive, discounts, partial payments & audit trail
            </p>
          </div>
        </div>
        <button
          type="submit"
          form="create-invoice-form"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" />
          {editingInvoice ? "Save" : "Generate"}
        </button>
      </div>

      <form
        id="create-invoice-form"
        onSubmit={handleSubmit}
        className="mx-auto max-w-3xl p-4 sm:p-6 space-y-4"
      >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Customer
              </label>
              <input
                list="inv-customer-list"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Pick a customer or type a new one…"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <datalist id="inv-customer-list">
                {customers.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tax Mode
              </label>
              <select
                value={gstType}
                onChange={(e) =>
                  setGstType(
                    e.target.value as "CGST + SGST" | "IGST" | "Non-GST"
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value="CGST + SGST">Intra-State (CGST + SGST)</option>
                <option value="IGST">Inter-State (IGST)</option>
                <option value="Non-GST">Non-GST Bill</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pricing Mode
              </label>
              <div className="grid grid-cols-2 rounded-xl border border-slate-200 p-0.5 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setTaxInclusive(false)}
                  className={`rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                    !taxInclusive
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-500"
                  }`}
                >
                  Tax Excl.
                </button>
                <button
                  type="button"
                  onClick={() => setTaxInclusive(true)}
                  className={`rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                    taxInclusive
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-500"
                  }`}
                >
                  Tax Incl.
                </button>
              </div>
            </div>
          </div>

          {/* Line items */}
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 flex items-center justify-between border-b border-slate-200">
              <span className="text-xs font-bold text-slate-700">
                Products / Services
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedItems((prev) => [
                    ...prev,
                    { productId: products[0]?.id || "prd-1", qty: 1 },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Line Item
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {rows.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center px-4 py-2.5 text-sm"
                >
                  <div className="col-span-6">
                    <select
                      value={row.productId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedItems((prev) =>
                          prev.map((it, i) =>
                            i === idx ? { ...it, productId: val } : it
                          )
                        );
                      }}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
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
                        setSelectedItems((prev) =>
                          prev.map((it, i) => (i === idx ? { ...it, qty } : it))
                        );
                      }}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-center"
                    />
                  </div>
                  <div className="col-span-3 text-right font-semibold text-xs text-slate-900">
                    ₹{row.lineGross.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                  </div>
                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedItems((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Discount */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Discount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) =>
                  setPaymentMode(
                    e.target.value as
                      | "UPI"
                      | "Bank Transfer"
                      | "Cash"
                      | "Card"
                      | "Pending"
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Pending">Credit / Pay Later</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Paid Amount (Partial/Full)
              </label>
              <input
                type="number"
                min={0}
                placeholder={`Full: ₹${Math.round(total)}`}
                disabled={paymentMode === "Pending"}
                value={paidAmount}
                onChange={(e) =>
                  setPaidAmount(e.target.value === "" ? "" : Number(e.target.value))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 disabled:bg-slate-100"
              />
            </div>
          </div>

          {/* Totals & Audit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-900 leading-relaxed">
                <strong>Controlled Lifecycle:</strong> Every edit, partial
                payment, or cancellation preserves an immutable audit log.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value</span>
                <span>₹{subtotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{gstType}</span>
                <span>₹{tax.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-200 pt-1.5">
                <span>Grand Total</span>
                <span className="text-indigo-600">
                  ₹{total.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              {editingInvoice ? "Save Changes" : "Generate & Save Invoice"}
            </button>
          </div>
      </form>
    </div>
  );
}
