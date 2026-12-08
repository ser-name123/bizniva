"use client";

import React, { useState } from "react";
import {
  X,
  FilePlus2,
  Wallet,
  PackagePlus,
  ScanBarcode,
  Boxes,
  IndianRupee,
  Sparkles,
  TrendingUp,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { BiznivaLogo } from "./BiznivaLogo";

type MobileScreen = "home" | "quick-invoice" | "barcode" | "stock";

export function MobilePreviewModal({ onClose }: { onClose: () => void }) {
  const [os, setOs] = useState<"Android" | "iOS">("Android");
  const [screen, setScreen] = useState<MobileScreen>("home");
  const [posCustomer, setPosCustomer] = useState("Walk-in Customer");
  const [posAmount, setPosAmount] = useState("1250");
  const [posDone, setPosDone] = useState(false);

  const quickActions = [
    { label: "Quick Create Invoice", icon: FilePlus2, color: "bg-indigo-600 text-white", target: "quick-invoice" as MobileScreen },
    { label: "Record Payment", icon: IndianRupee, color: "bg-emerald-600 text-white", target: "home" as MobileScreen },
    { label: "Scan Barcode", icon: ScanBarcode, color: "bg-slate-900 text-white", target: "barcode" as MobileScreen },
    { label: "Check Stock", icon: Boxes, color: "bg-amber-50 text-amber-700 border border-amber-200", target: "stock" as MobileScreen },
    { label: "Add Expense", icon: Wallet, color: "bg-rose-50 text-rose-700 border border-rose-200", target: "home" as MobileScreen },
    { label: "Add Product", icon: PackagePlus, color: "bg-sky-50 text-sky-700 border border-sky-200", target: "home" as MobileScreen },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="relative flex flex-col items-center">
        {/* Controls above phone */}
        <div className="mb-3 flex items-center gap-2">
          <div className="flex rounded-full bg-white p-0.5 shadow text-xs font-bold">
            <button
              onClick={() => setOs("Android")}
              className={`rounded-full px-3 py-1 cursor-pointer ${
                os === "Android" ? "bg-emerald-600 text-white" : "text-slate-600"
              }`}
            >
              Android App
            </button>
            <button
              onClick={() => setOs("iOS")}
              className={`rounded-full px-3 py-1 cursor-pointer ${
                os === "iOS" ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >
              iOS App
            </button>
          </div>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" /> Close
          </button>
        </div>

        {/* Phone Frame */}
        <div
          className={`w-[340px] border-[10px] border-slate-900 bg-slate-50 shadow-2xl overflow-hidden ${
            os === "iOS" ? "rounded-[44px]" : "rounded-[28px]"
          }`}
        >
          <div className="bg-slate-900 pt-2 pb-2.5 flex justify-center">
            <div className={`${os === "iOS" ? "h-4 w-28" : "h-3 w-3"} rounded-full bg-slate-800`} />
          </div>

          <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            {screen === "home" ? (
              <BiznivaLogo size="sm" />
            ) : (
              <button
                onClick={() => {
                  setScreen("home");
                  setPosDone(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            )}
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
              {os} • Pune Main
            </span>
          </div>

          <div className="p-4 space-y-4 h-[490px] overflow-y-auto">
            {screen === "home" && (
              <>
                <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 p-4 text-white shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-indigo-100">Today&apos;s Sales</span>
                    <TrendingUp className="h-4 w-4 text-emerald-300" />
                  </div>
                  <p className="mt-1 text-2xl font-extrabold">₹48,920</p>
                  <p className="mt-0.5 text-[11px] text-indigo-100">14 invoices • ₹39,500 collected</p>
                </div>

                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3 flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">Ask Bizniva AI</p>
                    <p className="text-[11px] text-slate-500 truncate">&quot;Rahul ka 25k invoice bana do...&quot;</p>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Tap Any Action (Interactive)
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {quickActions.map((act) => {
                      const Icon = act.icon;
                      return (
                        <button
                          key={act.label}
                          onClick={() => setScreen(act.target)}
                          className={`rounded-2xl p-3 flex flex-col gap-2 text-left shadow-xs cursor-pointer hover:opacity-90 transition ${act.color}`}
                        >
                          <Icon className="h-5 w-5" />
                          <span className="text-xs font-bold leading-tight">{act.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {screen === "quick-invoice" && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900">Cashier Quick Invoice</h4>
                <input
                  type="text"
                  value={posCustomer}
                  onChange={(e) => setPosCustomer(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  placeholder="Customer Name"
                />
                <input
                  type="number"
                  value={posAmount}
                  onChange={(e) => setPosAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  placeholder="Amount (₹)"
                />
                {posDone ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-4 w-4" /> Quick Invoice Created!
                  </div>
                ) : (
                  <button
                    onClick={() => setPosDone(true)}
                    className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Create & Collect ₹{posAmount}
                  </button>
                )}
              </div>
            )}

            {screen === "barcode" && (
              <div className="space-y-3 text-center">
                <div className="h-44 rounded-2xl bg-slate-900 flex flex-col items-center justify-center text-white p-4">
                  <ScanBarcode className="h-14 w-14 text-emerald-400 animate-pulse" />
                  <p className="mt-2 text-xs font-semibold">Camera Scanner Active</p>
                  <p className="text-[10px] text-slate-400">Detected: EL-LED-18W (₹260)</p>
                </div>
                <button
                  onClick={() => setScreen("quick-invoice")}
                  className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Add Scanned Item to Bill
                </button>
              </div>
            )}

            {screen === "stock" && (
              <div className="space-y-2.5">
                <h4 className="text-sm font-bold text-slate-900">Live Warehouse Stock</h4>
                {[
                  { name: "Philips 18W LED Batten", qty: "6 pcs (Low)", low: true },
                  { name: "Polycab 2.5 sqmm Wire", qty: "42 coils", low: false },
                  { name: "Anchor Roma 6A Switch", qty: "8 pcs (Low)", low: true },
                ].map((s) => (
                  <div key={s.name} className="rounded-xl border border-slate-200 bg-white p-3 flex justify-between text-xs">
                    <span className="font-semibold text-slate-800">{s.name}</span>
                    <span className={`font-bold ${s.low ? "text-rose-600" : "text-emerald-600"}`}>{s.qty}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border-t border-slate-200 py-2.5 flex justify-center">
            <div className="h-1 w-28 rounded-full bg-slate-300" />
          </div>
        </div>
      </div>
    </div>
  );
}
