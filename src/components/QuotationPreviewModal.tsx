"use client";

import React, { useState } from "react";
import { X, Printer, Send, Mail, FileText } from "lucide-react";
import { QuotationDoc, BusinessProfile } from "@/data/mockData";
import { BiznivaLogo } from "./BiznivaLogo";

export function QuotationPreviewModal({
  doc,
  business,
  onClose,
  onNotify,
}: {
  doc: QuotationDoc;
  business: BusinessProfile;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [template, setTemplate] = useState<"Modern" | "Classic">("Modern");

  const items = doc.items || [];
  const taxable = items.reduce((a, it) => a + it.taxable, 0);
  const taxTotal = items.reduce((a, it) => a + it.taxAmount, 0);
  const computedTotal = taxable + taxTotal;
  const grandTotal = items.length > 0 ? computedTotal : doc.amount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-900">
              {doc.docType} PDF Preview
            </span>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value as "Modern" | "Classic")}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold"
            >
              <option>Modern</option>
              <option>Classic</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNotify(`Shared ${doc.docNo} on WhatsApp`)}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> WhatsApp
            </button>
            <button
              onClick={() => onNotify(`Emailed ${doc.docNo} PDF`)}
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

        {/* Printable Sheet */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100/70 space-y-4">
          <div className="mx-auto max-w-2xl bg-white border border-slate-200 shadow-sm p-6 rounded-xl space-y-5">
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
                  {doc.docType} ({template})
                </span>
                <p className="mt-1.5 font-mono text-sm font-bold text-slate-900">
                  {doc.docNo}
                </p>
                <p className="text-[11px] text-slate-500">
                  Date: {doc.date} • Valid until: {doc.validUntil}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Prepared For
                </p>
                <p className="mt-0.5 font-bold text-slate-900">{doc.customer}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-right">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Status
                </p>
                <p className="mt-0.5 font-bold text-slate-900">{doc.status}</p>
              </div>
            </div>

            {items.length > 0 ? (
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
                    {items.map((it, i) => (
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
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-[11px] text-slate-400">
                No itemized lines on this document — showing the quoted amount only.
              </div>
            )}

            <div className="border-t border-b border-slate-200 py-3 space-y-1.5 text-xs">
              {items.length > 0 && (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Taxable Subtotal</span>
                    <span>₹{taxable.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total GST</span>
                    <span>₹{taxTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-100">
                <span>Quoted Total</span>
                <span className="text-indigo-700">
                  ₹{grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-500">
              <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
              <p>
                This {doc.docType.toLowerCase()} is valid until {doc.validUntil}. Prices
                are subject to confirmation at the time of order. Generated by {business.name}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
