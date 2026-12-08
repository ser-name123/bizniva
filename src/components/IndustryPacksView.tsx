"use client";

import React, { useState } from "react";
import {
  Store,
  Warehouse,
  Truck,
  Wrench,
  Factory,
  UtensilsCrossed,
  CheckCircle2,
  SlidersHorizontal,
  X,
  Layers,
} from "lucide-react";

interface IndustryPack {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  features: string;
  sampleModules: string[];
  previewTitle: string;
  previewItems: { label: string; value: string }[];
  enabled: boolean;
}

const INDUSTRY_PACKS: IndustryPack[] = [
  {
    id: "retail",
    name: "Retail Shop",
    icon: Store,
    features: "POS Counter Billing, Barcode Scanning, Quick Cash/UPI Checkout",
    sampleModules: ["Fast POS Screen", "Barcode Label Print", "Daily Counter Close"],
    previewTitle: "Retail POS Counter Preview",
    previewItems: [
      { label: "Counter #1 Shift", value: "₹48,920 (UPI + Cash)" },
      { label: "Barcode Scanner", value: "USB / Mobile Camera Ready" },
      { label: "Thermal Print", value: "80mm Receipt Template" },
    ],
    enabled: true,
  },
  {
    id: "wholesale",
    name: "Wholesaler",
    icon: Warehouse,
    features: "Bulk Tiered Pricing, Credit Sales Limits, Multi-Warehouse Stock",
    sampleModules: ["Wholesale Price Lists", "Credit Aging Alerts", "Bulk Challans"],
    previewTitle: "Wholesale Tiered Pricing Preview",
    previewItems: [
      { label: "Tier 1 (10+ pcs)", value: "10% Trade Discount" },
      { label: "Tier 2 (50+ pcs)", value: "18% Bulk Discount" },
      { label: "Credit Control", value: "Auto-block above limit" },
    ],
    enabled: true,
  },
  {
    id: "distributor",
    name: "Distributor",
    icon: Truck,
    features: "Purchase Orders, Dispatch Challans, Branch & Godown Stock Transfers",
    sampleModules: ["Route Dispatch", "GRN & Batch Tracking", "E-Way Bill Prep"],
    previewTitle: "Distributor Dispatch & Transfer",
    previewItems: [
      { label: "Active Godowns", value: "Pune Main, Chakan, Pimpri" },
      { label: "GRN Workflow", value: "PO → GRN → Stock Ledger" },
      { label: "E-Way Bill", value: "Ready for > ₹50,000 orders" },
    ],
    enabled: false,
  },
  {
    id: "service",
    name: "Service Business",
    icon: Wrench,
    features: "Service Quotations, Job Cards, AMC & Recurring Service Invoices",
    sampleModules: ["SAC Tax Codes", "Job Sheet Tracker", "Technician Assignment"],
    previewTitle: "Service Job Card Preview",
    previewItems: [
      { label: "JOB-2026-041", value: "Inverter AMC • Tech: Amit" },
      { label: "SAC Code", value: "9987 (18% GST)" },
      { label: "Recurring Billing", value: "Auto-invoice every quarter" },
    ],
    enabled: false,
  },
  {
    id: "manufacturing",
    name: "Manufacturing",
    icon: Factory,
    features: "Raw Materials, Bill of Materials (BOM), Finished Goods & Production",
    sampleModules: ["Raw Material Ledger", "Production Batch", "Wastage Tracking"],
    previewTitle: "Production & BOM Preview",
    previewItems: [
      { label: "BOM-LED-18W", value: "Driver + Housing + LED Strip" },
      { label: "Batch Output", value: "200 Finished Units" },
      { label: "Wastage Variance", value: "1.2% (Within Threshold)" },
    ],
    enabled: false,
  },
  {
    id: "restaurant",
    name: "Restaurant / Cafe",
    icon: UtensilsCrossed,
    features: "Digital Menu, Table Management, KOT Orders & Ingredient Stock",
    sampleModules: ["Table Floor Plan", "KOT Print", "Recipe Stock Deduction"],
    previewTitle: "Restaurant Table & KOT Preview",
    previewItems: [
      { label: "Table T-04 (Occupied)", value: "KOT #88 • ₹1,420" },
      { label: "Table T-02 (Available)", value: "Ready for seating" },
      { label: "Ingredient Auto-Deduct", value: "Enabled per recipe" },
    ],
    enabled: false,
  },
];

export function IndustryPacksView({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [packs, setPacks] = useState(INDUSTRY_PACKS);
  const [filter, setFilter] = useState<"All" | "Enabled" | "Optional">("All");
  const [configuring, setConfiguring] = useState<IndustryPack | null>(null);

  const togglePack = (id: string, name: string) => {
    setPacks((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
    onNotify(`Updated industry pack: ${name}`);
  };

  const filtered = packs.filter((p) =>
    filter === "All" ? true : filter === "Enabled" ? p.enabled : !p.enabled
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Multi-Business Industry Templates (Section 9)
          </h2>
          <p className="text-xs text-slate-500">
            Common core (Billing, Inventory, CRM, AI) + configurable industry packs without separate apps
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2 text-xs font-bold text-indigo-700">
          <Layers className="h-4 w-4" />
          {packs.filter((p) => p.enabled).length} of {packs.length} Packs Active
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(["All", "Enabled", "Optional"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              filter === tab
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab === "All" ? "All Industry Packs" : tab === "Enabled" ? "Enabled Packs" : "Optional Add-ons"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((pk) => {
          const Icon = pk.icon;
          return (
            <div
              key={pk.id}
              className={`rounded-2xl border p-5 shadow-2xs flex flex-col justify-between space-y-4 transition ${
                pk.enabled
                  ? "border-indigo-300 bg-indigo-50/30"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                        pk.enabled ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{pk.name}</h3>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {pk.enabled ? "Pack Enabled" : "Optional Add-on"}
                      </span>
                    </div>
                  </div>
                  {pk.enabled && <CheckCircle2 className="h-4 w-4 text-indigo-600" />}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{pk.features}</p>
                <div className="flex flex-wrap gap-1.5">
                  {pk.sampleModules.map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => togglePack(pk.id, pk.name)}
                  className={`flex-1 rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                    pk.enabled
                      ? "border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {pk.enabled ? "Enabled ✓" : "Enable Pack"}
                </button>
                <button
                  onClick={() => setConfiguring(pk)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" /> Preview
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pack Preview & Configuration Modal */}
      {configuring && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{configuring.previewTitle}</h3>
                <p className="text-xs text-slate-500">{configuring.name} • Specialized Workflow</p>
              </div>
              <button
                onClick={() => setConfiguring(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {configuring.previewItems.map((it) => (
                <div key={it.label} className="rounded-xl bg-slate-50 p-3 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{it.label}</span>
                  <span className="font-bold text-slate-900">{it.value}</span>
                </div>
              ))}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => setConfiguring(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    if (!configuring.enabled) togglePack(configuring.id, configuring.name);
                    setConfiguring(null);
                  }}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  {configuring.enabled ? "Keep Active ✓" : "Enable & Configure"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
