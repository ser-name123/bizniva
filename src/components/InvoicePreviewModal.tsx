"use client";

import React, { useState } from "react";
import {
  X,
  Printer,
  Send,
  Mail,
  History,
  CheckCircle2,
  QrCode,
} from "lucide-react";
import { InvoiceItem, BusinessProfile } from "@/data/mockData";
import { BiznivaLogo } from "./BiznivaLogo";

export function InvoicePreviewModal({
  invoice,
  business,
  onClose,
  onNotify,
}: {
  invoice: InvoiceItem;
  business: BusinessProfile;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [template, setTemplate] = useState<"Modern" | "Classic" | "Thermal POS">("Modern");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-900">
              PDF Invoice & Audit Preview
            </span>
            <select
              value={template}
              onChange={(e) =>
                setTemplate(e.target.value as "Modern" | "Classic" | "Thermal POS")
              }
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold"
            >
              <option>Modern</option>
              <option>Classic</option>
              <option>Thermal POS</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onNotify(`Shared ${invoice.invoiceNo} on WhatsApp`);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> WhatsApp
            </button>
            <button
              onClick={() => {
                onNotify(`Emailed ${invoice.invoiceNo} PDF`);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" /> Email
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100/70 space-y-4">
          <div
            className={`mx-auto bg-white border border-slate-200 shadow-sm p-6 rounded-xl space-y-5 ${
              template === "Thermal POS" ? "max-w-sm font-mono" : "max-w-2xl"
            }`}
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                {business.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={business.logo}
                    alt={business.name}
                    className="h-10 max-w-[160px] object-contain"
                  />
                ) : (
                  <BiznivaLogo size="sm" />
                )}
                <h3 className="mt-2 text-sm font-extrabold text-slate-900">
                  {business.name}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {business.city} • GSTIN: {business.gstin}
                </p>
                <p className="text-[11px] text-slate-500">
                  {business.phone} • {business.email}
                </p>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 uppercase">
                  Tax Invoice ({template})
                </span>
                <p className="mt-1.5 font-mono text-sm font-bold text-slate-900">
                  {invoice.invoiceNo}
                </p>
                <p className="text-[11px] text-slate-500">
                  Date: {invoice.date} • Due: {invoice.dueDate}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Billed To
                </p>
                <p className="mt-0.5 font-bold text-slate-900">
                  {invoice.customer}
                </p>
                <p className="text-[11px] text-slate-500">
                  Tax Type: {invoice.gstType}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-right">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Payment Status
                </p>
                <p className="mt-0.5 font-bold text-slate-900">
                  {invoice.status} ({invoice.paymentMode})
                </p>
                <p className="text-[11px] text-emerald-600 font-semibold">
                  Paid: ₹{invoice.paid.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {invoice.items && invoice.items.length > 0 && (
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Item</th>
                      <th className="px-2 py-2 font-semibold">HSN</th>
                      <th className="px-2 py-2 text-center font-semibold">Qty</th>
                      <th className="px-2 py-2 text-right font-semibold">Rate</th>
                      <th className="px-2 py-2 text-right font-semibold">GST</th>
                      <th className="px-3 py-2 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoice.items.map((it, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            {it.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={it.image}
                                alt={it.name}
                                className="h-7 w-7 shrink-0 rounded border border-slate-200 object-cover"
                              />
                            )}
                            <span className="font-medium text-slate-800">{it.name}</span>
                          </div>
                        </td>
                        <td className="px-2 py-2 font-mono text-slate-500">{it.hsn}</td>
                        <td className="px-2 py-2 text-center text-slate-600">
                          {it.qty} {it.unit || ""}
                        </td>
                        <td className="px-2 py-2 text-right text-slate-600">
                          ₹{it.rate.toLocaleString("en-IN")}
                        </td>
                        <td className="px-2 py-2 text-right text-slate-600">
                          {it.gstRate}% · ₹{it.taxAmount.toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold text-slate-900">
                          ₹{(it.taxable + it.taxAmount).toLocaleString("en-IN", {
                            maximumFractionDigits: 2,
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-b border-slate-200 py-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Subtotal</span>
                <span>₹{invoice.subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{invoice.gstType}</span>
                <span>₹{invoice.tax.toLocaleString("en-IN")}</span>
              </div>
              {invoice.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Invoice Discount</span>
                  <span>-₹{invoice.discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-100">
                <span>Grand Total</span>
                <span className="text-indigo-700">
                  ₹{invoice.total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <QrCode className="h-9 w-9 text-slate-800" />
                <div>
                  <p className="font-bold text-slate-800">Scan & Pay via UPI</p>
                  <p>bizniva.sharma@okicici</p>
                </div>
              </div>
              <div className="text-right text-[11px] text-slate-400">
                <p>Authorized Signatory</p>
                <p className="font-semibold text-slate-700 mt-1">
                  {business.name}
                </p>
              </div>
            </div>
          </div>

          {/* Audit History Box */}
          <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 mb-2">
              <History className="h-4 w-4 text-indigo-600" />
              Controlled Lifecycle & Audit History
            </div>
            <div className="space-y-1.5 text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>{invoice.date}: Invoice {invoice.invoiceNo} generated & stock ledger updated.</span>
              </div>
              {invoice.auditNote && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Latest event: {invoice.auditNote}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
