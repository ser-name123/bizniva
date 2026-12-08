"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Plus,
  Download,
  Upload,
  Sparkles,
  Pencil,
  Trash2,
  ArrowRightLeft,
  History,
  FileSpreadsheet,
  Search,
  CheckCircle2,
  Ban,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Eye,
  IndianRupee,
  Send,
  QrCode,
  Power,
  Package,
  RotateCcw,
  X,
} from "lucide-react";
import {
  InvoiceItem,
  QuotationDoc,
  ProductItem,
  CustomerItem,
  ExpenseItem,
  BusinessProfile,
  StockMovement,
  SALES_TREND,
} from "@/data/mockData";
import { exportToExcelCsv } from "@/utils/excelCsv";
import { useCan } from "@/lib/permissions";
import { ImportExcelModal } from "./ImportExportBar";
import { CrudModal, type FieldValue } from "./CrudModal";
import { EmptyState } from "./EmptyState";
import { Barcode39 } from "./Barcode39";
import { CreateQuotationModal } from "./CreateQuotationModal";
import { QuotationPreviewModal } from "./QuotationPreviewModal";
import {
  mergeOptions,
  pluck,
  PRODUCT_CATEGORIES,
  PRODUCT_UNITS,
  WAREHOUSES,
} from "@/lib/lookups";

export function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Settled: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Converted: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Issued: "bg-sky-50 text-sky-700 border-sky-200",
    Open: "bg-amber-50 text-amber-700 border-amber-200",
    Partial: "bg-amber-50 text-amber-700 border-amber-200",
    "GRN Pending": "bg-amber-50 text-amber-700 border-amber-200",
    "Invoice Received": "bg-sky-50 text-sky-700 border-sky-200",
    Overdue: "bg-rose-50 text-rose-700 border-rose-200",
    Cancelled: "bg-slate-100 text-slate-500 border-slate-200 line-through",
    Draft: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
        }`}
    >
      {status}
    </span>
  );
}

/* ==================== 1. DASHBOARD VIEW ==================== */
export function DashboardView({
  invoices,
  products,
  expenses = [],
  onOpenNewInvoice,
  onOpenAi,
}: {
  invoices: InvoiceItem[];
  products: ProductItem[];
  expenses?: ExpenseItem[];
  onOpenNewInvoice: () => void;
  onOpenAi: () => void;
}) {
  const canInvoice = useCan("invoices").canWrite;
  const canAi = useCan("ai").canView;
  const [period, setPeriod] = useState<"Today" | "This Month" | "All Time">("This Month");

  const lowStockProducts = products.filter(
    (p) => p.itemType === "Product" && p.stock < p.minStock
  );
  // Real top-sellers: aggregate units & revenue from invoice line items.
  const soldMap = new Map<string, { qty: number; revenue: number }>();
  invoices
    .filter((i) => i.status !== "Cancelled")
    .forEach((i) =>
      i.items?.forEach((it) => {
        const cur = soldMap.get(it.productId) || { qty: 0, revenue: 0 };
        soldMap.set(it.productId, {
          qty: cur.qty + it.qty,
          revenue: cur.revenue + it.taxable + it.taxAmount,
        });
      })
    );
  const rankedSold = products
    .map((p) => ({ p, ...(soldMap.get(p.id) || { qty: 0, revenue: 0 }) }))
    .filter((x) => x.qty > 0)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);
  // Fallback for fresh/seed data with no itemized invoices yet.
  const topProducts =
    rankedSold.length > 0
      ? rankedSold
      : products
          .filter((p) => p.itemType === "Product")
          .slice(0, 5)
          .map((p) => ({ p, qty: 0, revenue: 0 }));

  // ---- Live KPIs computed from current data ----
  const activeInv = invoices.filter((i) => i.status !== "Cancelled");
  const periodInv = activeInv.filter((i) =>
    period === "Today"
      ? i.date.includes("08 Dec")
      : period === "This Month"
      ? i.date.includes("Dec 2026") || i.date.includes("Dec")
      : true
  );
  const periodSales = periodInv.reduce((a, i) => a + i.total, 0);
  // ---- Cashflow for the selected period (money in vs money out) ----
  const inPeriod = (d: string) =>
    period === "Today"
      ? d.includes("08 Dec")
      : period === "This Month"
      ? d.includes("Dec 2026") || d.includes("Dec")
      : true;
  const periodMoneyIn = periodInv.reduce((a, i) => a + i.paid, 0);
  const periodExpenses = expenses.filter((e) => inPeriod(e.date));
  const periodMoneyOut = periodExpenses.reduce((a, e) => a + e.amount, 0);
  const periodNet = periodMoneyIn - periodMoneyOut;
  const monthlySales = activeInv.reduce((a, i) => a + i.total, 0);
  const todaysSales = activeInv
    .filter((i) => i.date.includes("08 Dec"))
    .reduce((a, i) => a + i.total, 0);
  const collected = activeInv.reduce((a, i) => a + i.paid, 0);
  const receivables = Math.max(0, monthlySales - collected);
  const overdueDue = activeInv
    .filter((i) => i.status === "Overdue")
    .reduce((a, i) => a + Math.max(0, i.total - i.paid), 0);
  const taxable = activeInv.reduce((a, i) => a + i.subtotal, 0);
  const physicalForMargin = products.filter((p) => p.itemType === "Product");
  const avgMargin =
    physicalForMargin.length > 0
      ? physicalForMargin.reduce(
          (a, p) =>
            a +
            (p.sellingPrice > 0 && p.purchasePrice > 0
              ? (p.sellingPrice - p.purchasePrice) / p.sellingPrice
              : 0),
          0
        ) / physicalForMargin.length
      : 0;
  const grossProfit = Math.round(taxable * avgMargin);
  const inr0 = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
  const targetPct = Math.min(100, Math.round((monthlySales / 400000) * 100));

  const kpis = [
    { label: "Today's Sales", value: inr0(todaysSales), delta: "Live", up: true, sub: `${activeInv.filter((i) => i.date.includes("08 Dec")).length} invoices today`, accent: "border-l-indigo-500" },
    { label: "Monthly Sales", value: inr0(monthlySales), delta: `${targetPct}%`, up: true, sub: `${targetPct}% of ₹4L goal`, accent: "border-l-blue-500" },
    { label: "Est. Gross Profit", value: inr0(grossProfit), delta: `${Math.round(avgMargin * 100)}%`, up: true, sub: "AVCO margin", accent: "border-l-emerald-500" },
    { label: "Collected", value: inr0(collected), delta: "Live", up: true, sub: `${monthlySales > 0 ? Math.round((collected / monthlySales) * 100) : 0}% of billed`, accent: "border-l-violet-500" },
    { label: "Customer Due", value: inr0(receivables), delta: `${activeInv.filter((i) => i.total - i.paid > 0).length} due`, up: false, sub: `${inr0(overdueDue)} overdue`, accent: "border-l-amber-500" },
    { label: "Low-Stock SKUs", value: `${lowStockProducts.length}`, delta: lowStockProducts.length > 0 ? "Alert" : "OK", up: lowStockProducts.length === 0, sub: "Below minimum level", accent: "border-l-rose-500" },
  ];

  const maxChartVal = 75000;

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner with Target Progress */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 p-6 text-white shadow-md">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3 w-3" /> One Business. One Platform. One AI Assistant.
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Good Afternoon, Rajesh! Business is up 14.2% this month.
            </h2>
            <div className="pt-1 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-indigo-200">
                <span>December Revenue Target: {inr0(monthlySales)} / ₹4,00,000</span>
                <span className="font-bold text-emerald-300">{targetPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-emerald-400 transition-all"
                  style={{ width: `${targetPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {canAi && (
              <button
                onClick={onOpenAi}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-emerald-300" />
                Ask Bizniva AI
              </button>
            )}
            {canInvoice && (
              <button
                onClick={onOpenNewInvoice}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 hover:bg-indigo-50 shadow-sm transition cursor-pointer"
              >
                <Plus className="h-4 w-4 text-indigo-600" />
                New GST Invoice
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={`rounded-2xl border border-slate-200 border-l-4 ${k.accent} bg-white p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500">{k.label}</span>
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${k.up ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}
              >
                {k.up ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
                {k.delta}
              </span>
            </div>
            <p className="mt-2 text-xl font-extrabold text-slate-900 tabular-nums">{k.value}</p>
            <p className="mt-1 text-[11px] text-slate-400">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Embedded Quick AI Bar */}
      {canAi && (
      <div
        onClick={onOpenAi}
        className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-white to-emerald-50/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:border-indigo-300 transition"
      >
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              Bizniva AI Assistant — Type in English or Hinglish
            </p>
            <p className="text-[11px] text-slate-500">
              Try: &quot;Rahul ke naam se 25,000 ka invoice bana do&quot; or &quot;Kaunse products ka stock 10 se kam hai?&quot;
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white">
          Open AI Copilot →
        </span>
      </div>
      )}

      {/* Chart + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Weekly Sales vs Purchases</h3>
              <p className="text-xs text-slate-500">Operational cashflow across Pune Main & Pimpri branches</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" /> Sales
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Purchases
              </span>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-2">
            {SALES_TREND.map((d) => (
              <div key={d.day} className="group flex flex-col items-center gap-2 h-full justify-end">
                <div className="flex items-end gap-1.5 w-full justify-center h-36">
                  <div
                    title={`Sales: ${formatINR(d.sales)}`}
                    style={{ height: `${(d.sales / maxChartVal) * 100}%` }}
                    className="w-4 sm:w-5 rounded-t-md bg-gradient-to-t from-indigo-600 to-blue-500 group-hover:opacity-90 transition-all"
                  />
                  <div
                    title={`Purchases: ${formatINR(d.purchases)}`}
                    style={{ height: `${(d.purchases / maxChartVal) * 100}%` }}
                    className="w-4 sm:w-5 rounded-t-md bg-emerald-400 group-hover:opacity-90 transition-all"
                  />
                </div>
                <span className="text-[11px] font-semibold text-slate-500">{d.day}</span>
              </div>
            ))}
          </div>

          {/* Payment Mode Breakdown */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700">Collection Channels (Dec)</span>
              <span className="text-slate-500">UPI 52% • Bank Transfer 31% • Cash 17%</span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="w-[52%] bg-indigo-600" />
              <div className="w-[31%] bg-emerald-500" />
              <div className="w-[17%] bg-amber-400" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Low-Stock Alerts</h3>
              </div>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                {lowStockProducts.length} items
              </span>
            </div>
            <div className="space-y-2.5">
              {lowStockProducts.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {p.warehouse} • Min: {p.minStock} {p.unit}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-rose-600 border border-rose-200">
                    {p.stock} {p.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {canAi && (
            <button
              onClick={onOpenAi}
              className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" /> Prepare PO Draft with AI
            </button>
          )}
        </div>
      </div>

      {/* Top-Selling Products + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Top-Selling Products</h3>
          <div className="space-y-2.5">
            {topProducts.map(({ p: tp, qty, revenue }, idx) => (
              <div key={tp.id} className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2.5 text-xs">
                <span className="w-4 shrink-0 text-center text-[11px] font-bold text-slate-400">#{idx + 1}</span>
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white flex items-center justify-center">
                  {tp.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={tp.image} alt={tp.name} className="h-full w-full object-cover" />
                  ) : (
                    <Package className="h-4 w-4 text-slate-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1 pr-1">
                  <p className="font-bold text-slate-900 truncate">{tp.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {qty > 0 ? `${qty} ${tp.unit} sold` : tp.category}
                  </p>
                </div>
                <span className="shrink-0 text-right font-extrabold text-indigo-700">
                  {formatINR(qty > 0 ? Math.round(revenue) : tp.sellingPrice)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Transactions</h3>
              <p className="text-xs text-slate-500">
                {periodInv.length} {period} • {formatINR(periodSales)} billed
              </p>
            </div>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as "Today" | "This Month" | "All Time")}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"
            >
              <option>Today</option>
              <option>This Month</option>
              <option>All Time</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Invoice #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {periodInv.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-400">
                      No transactions in this period.
                    </td>
                  </tr>
                )}
                {periodInv.slice(0, 8).map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-600">{inv.invoiceNo}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{inv.customer}</td>
                    <td className="px-4 py-3 text-slate-600">{inv.paymentMode}</td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">{formatINR(inv.total)}</td>
                    <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Cashflow — money in vs money out for the selected period */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Cashflow</h3>
            <p className="text-xs text-slate-500">
              Money in vs money out • {period}
            </p>
          </div>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as "Today" | "This Month" | "All Time")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"
          >
            <option>Today</option>
            <option>This Month</option>
            <option>All Time</option>
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          <div className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50">
                <ArrowUpRight className="h-4 w-4" />
              </span>
              Money In
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">{inr0(periodMoneyIn)}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Collected from {periodInv.length} invoice{periodInv.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50">
                <ArrowDownRight className="h-4 w-4" />
              </span>
              Money Out
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">{inr0(periodMoneyOut)}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {periodExpenses.length} expense{periodExpenses.length === 1 ? "" : "s"} recorded
            </p>
          </div>
          <div className={`p-5 ${periodNet >= 0 ? "bg-emerald-50/40" : "bg-rose-50/40"}`}>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${periodNet >= 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                <Wallet className="h-4 w-4" />
              </span>
              Net Cashflow
            </div>
            <p className={`mt-2 text-2xl font-extrabold tabular-nums ${periodNet >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
              {periodNet < 0 ? `-${inr0(Math.abs(periodNet))}` : inr0(periodNet)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {periodNet >= 0 ? "Positive — inflow exceeds spend" : "Negative — spend exceeds inflow"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 2. SALES OVERVIEW & QUICK POS ==================== */
export function SalesOverviewView({
  invoices,
  products,
  customers = [],
  onOpenNewInvoice,
  onOpenPos,
  onQuickCreateSale,
  onNotify,
}: {
  invoices: InvoiceItem[];
  products?: ProductItem[];
  customers?: CustomerItem[];
  onOpenNewInvoice: () => void;
  onOpenPos?: () => void;
  onQuickCreateSale?: (inv: InvoiceItem) => void;
  onNotify?: (msg: string) => void;
}) {
  const [posCustomer, setPosCustomer] = useState("Walk-in Counter #43");
  const [posProductId, setPosProductId] = useState(products?.[0]?.id || "prd-1");
  const [posQty, setPosQty] = useState(1);
  const [posMode, setPosMode] = useState<"UPI" | "Cash" | "Card" | "Bank Transfer">("UPI");

  const canSell = useCan("sales").canWrite;
  const canInvoice = useCan("invoices").canWrite;

  const activeInvoices = invoices.filter((i) => i.status !== "Cancelled");
  const totalSales = activeInvoices.reduce((a, i) => a + i.total, 0);
  const totalCollected = activeInvoices.reduce((a, i) => a + i.paid, 0);
  const avgOrder = activeInvoices.length > 0 ? totalSales / activeInvoices.length : 0;
  const collectionPct = totalSales > 0 ? Math.round((totalCollected / totalSales) * 100) : 0;

  const selectedProd = products?.find((p) => p.id === posProductId);
  const posAmount = selectedProd ? Math.round(selectedProd.sellingPrice * posQty * 1.18) : 1500;

  const handleQuickPos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onQuickCreateSale) {
      onOpenNewInvoice();
      return;
    }
    const subtotal = Math.round((posAmount / 1.18) * 100) / 100;
    const tax = Math.round((posAmount - subtotal) * 100) / 100;
    const newSale: InvoiceItem = {
      id: `inv-pos-${Date.now()}`,
      invoiceNo: `POS/26-27/0${Math.floor(501 + Math.random() * 90)}`,
      customer: posCustomer || "Walk-in Counter",
      gstType: "CGST + SGST",
      taxInclusive: true,
      discount: 0,
      date: "08 Dec 2026",
      dueDate: "08 Dec 2026",
      subtotal,
      tax,
      total: posAmount,
      paid: posAmount,
      status: "Paid",
      paymentMode: posMode,
      auditNote: "Quick POS Counter Sale",
    };
    onQuickCreateSale(newSale);
    onNotify?.(`Quick Sale ${newSale.invoiceNo} completed (${formatINR(posAmount)})`);
  };

  const channels = [
    { name: "UPI & QR Payments", amount: 84200, pct: 50, color: "bg-indigo-600" },
    { name: "Bank Transfer (B2B Wholesale)", amount: 54900, pct: 33, color: "bg-emerald-500" },
    { name: "Cash & Counter POS", amount: 29750, pct: 17, color: "bg-amber-400" },
  ];

  const branches = [
    { name: "Pune Main (Head Office)", sales: 112400, target: 150000, invoices: 31 },
    { name: "Pimpri Branch & Store", sales: 56450, target: 80000, invoices: 17 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Sales Performance, Channels & Quick POS</h2>
          <p className="text-xs text-slate-500">
            Counter POS, Wholesale B2B, Branch Performance & Payment Mode Analytics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              exportToExcelCsv(
                "bizniva_sales_register.csv",
                ["Invoice No", "Customer", "Date", "Mode", "Total", "Paid", "Status"],
                activeInvoices.map((i) => [i.invoiceNo, i.customer, i.date, i.paymentMode, i.total, i.paid, i.status])
              );
              onNotify?.("Exported Sales Register to Excel/CSV");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" /> Export Sales Excel
          </button>
          {canInvoice && (
            <button
              onClick={onOpenNewInvoice}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Full GST Invoice
            </button>
          )}
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-xs text-slate-500">Total Billed Sales</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">{formatINR(totalSales)}</p>
          <p className="text-[11px] text-slate-400 mt-1">{activeInvoices.length} active bills</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-xs text-slate-500">Payments Collected</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600 tabular-nums">{formatINR(totalCollected)}</p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">{collectionPct}% collection rate</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-2xs">
          <p className="text-xs text-slate-500">Outstanding Receivables</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-600 tabular-nums">
            {formatINR(Math.max(0, totalSales - totalCollected))}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Follow-up reminders ready</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-4 shadow-2xs">
          <p className="text-xs text-slate-500">Avg. Order Value</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">{formatINR(avgOrder)}</p>
          <p className="text-[11px] text-slate-400 mt-1">Across Retail & B2B</p>
        </div>
      </div>

      {/* Quick Counter POS Bar */}
      {canSell && (
      <form
        onSubmit={handleQuickPos}
        className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/70 via-white to-emerald-50/50 p-5 shadow-2xs space-y-3"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Quick Counter POS (1-Click Sale)</h3>
            <p className="text-[11px] text-slate-500">Fast counter billing for Cashiers without opening full ERP</p>
          </div>
          <div className="flex items-center gap-2">
            {onOpenPos && (
              <button
                type="button"
                onClick={onOpenPos}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <ArrowUpRight className="h-3.5 w-3.5" /> Open Full POS
              </button>
            )}
            <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white">
              Total: {formatINR(posAmount)} (incl. GST)
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Customer / Counter</label>
            <input
              type="text"
              list="pos-customer-list"
              value={posCustomer}
              onChange={(e) => setPosCustomer(e.target.value)}
              placeholder="Pick a customer or type a walk-in…"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <datalist id="pos-customer-list">
              {customers.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Product / Service</label>
            <select
              value={posProductId}
              onChange={(e) => setPosProductId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              {(products || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (₹{p.sellingPrice})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Qty</label>
              <input
                type="number"
                min={1}
                value={posQty}
                onChange={(e) => setPosQty(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-center"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Mode</label>
              <select
                value={posMode}
                onChange={(e) => setPosMode(e.target.value as "UPI" | "Cash" | "Card" | "Bank Transfer")}
                className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs"
              >
                <option>UPI</option>
                <option>Cash</option>
                <option>Card</option>
                <option>Bank Transfer</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 px-4 text-xs font-bold text-white shadow-xs cursor-pointer"
          >
            Complete Sale ✓
          </button>
        </div>
      </form>
      )}

      {/* Channel Split & Branch Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Sales by Payment Channel</h3>
          <div className="space-y-3.5">
            {channels.map((c) => (
              <div key={c.name} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-800">{c.name}</span>
                  <span className="font-bold text-slate-900">
                    {formatINR(c.amount)} ({c.pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${c.color}`} style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Branch-wise Sales Performance</h3>
          <div className="space-y-3.5">
            {branches.map((b) => {
              const pct = Math.round((b.sales / b.target) * 100);
              return (
                <div key={b.name} className="rounded-xl bg-slate-50 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{b.name}</span>
                    <span className="font-bold text-indigo-700">
                      {formatINR(b.sales)} / {formatINR(b.target)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-500">{b.invoices} bills • {pct}% of branch target</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sales Register Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recent Sales Register</h3>
          <span className="text-[11px] text-slate-400">{activeInvoices.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Bill #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600">{inv.invoiceNo}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{inv.customer}</td>
                  <td className="px-4 py-3 text-slate-500">{inv.date}</td>
                  <td className="px-4 py-3 text-slate-600">{inv.paymentMode}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">{formatINR(inv.total)}</td>
                  <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. INVOICES VIEW (FULL CRUD + BULK + PAYMENT + EXPORT/IMPORT) ==================== */
export function InvoicesView({
  invoices,
  onOpenNewInvoice,
  onEditInvoice,
  onPreviewInvoice,
  onRecordPayment,
  onCancelInvoice,
  onReturnInvoice,
  onDeleteInvoice,
  onImportInvoices,
  onNotify,
}: {
  invoices: InvoiceItem[];
  onOpenNewInvoice: () => void;
  onEditInvoice: (inv: InvoiceItem) => void;
  onPreviewInvoice: (inv: InvoiceItem) => void;
  onRecordPayment?: (id: string, amount: number) => void;
  onCancelInvoice: (id: string) => void;
  onReturnInvoice?: (inv: InvoiceItem) => void;
  onDeleteInvoice: (id: string) => void;
  onImportInvoices: (rows: Record<string, string>[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [filter, setFilter] = useState("All");
  const [taxFilter, setTaxFilter] = useState("All Taxes");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [importOpen, setImportOpen] = useState(false);

  const canWrite = useCan("invoices").canWrite;

  const activeInvoices = invoices.filter((i) => i.status !== "Cancelled");
  const totalInvoiced = activeInvoices.reduce((a, i) => a + i.total, 0);
  const totalGst = activeInvoices.reduce((a, i) => a + i.tax, 0);
  const totalPaid = activeInvoices.reduce((a, i) => a + i.paid, 0);
  const totalDue = Math.max(0, totalInvoiced - totalPaid);
  const overdueList = activeInvoices.filter((i) => i.status === "Overdue");

  const filtered = invoices.filter((i) => {
    const matchTab = filter === "All" || i.status === filter;
    const matchTax = taxFilter === "All Taxes" || i.gstType === taxFilter;
    const matchSearch =
      i.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
      i.customer.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchTax && matchSearch;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Smart Billing & GST Invoices</h2>
          <p className="text-xs text-slate-500">
            GST/Non-GST invoicing, partial payments, controlled audit trail & Excel import/export
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canWrite && (
            <button
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-emerald-600" /> Import Excel
            </button>
          )}
          <button
            onClick={() => {
              const targetRows =
                selectedIds.length > 0
                  ? filtered.filter((i) => selectedIds.includes(i.id))
                  : filtered;
              exportToExcelCsv(
                "bizniva_invoices.csv",
                ["Invoice No", "Customer", "Date", "GST Type", "Subtotal", "Tax", "Total", "Paid", "Status", "Mode"],
                targetRows.map((i) => [
                  i.invoiceNo,
                  i.customer,
                  i.date,
                  i.gstType,
                  i.subtotal,
                  i.tax,
                  i.total,
                  i.paid,
                  i.status,
                  i.paymentMode,
                ])
              );
              onNotify(`Exported ${targetRows.length} invoices to Excel/CSV`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" />
            {selectedIds.length > 0 ? `Export (${selectedIds.length})` : "Export Excel"}
          </button>
          {canWrite && (
            <button
              onClick={onOpenNewInvoice}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Create Invoice
            </button>
          )}
        </div>
      </div>

      {/* 4 Billing KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total Invoiced</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{formatINR(totalInvoiced)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{activeInvoices.length} active GST/POS bills</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total GST Output</p>
          <p className="mt-1 text-xl font-extrabold text-indigo-700 tabular-nums">{formatINR(totalGst)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">CGST + SGST + IGST</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Collected vs Due</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">{formatINR(totalPaid)}</p>
          <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Balance Due: {formatINR(totalDue)}</p>
        </div>
        <div
          onClick={() => setFilter("Overdue")}
          className="rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-2xs cursor-pointer hover:border-rose-300 transition"
        >
          <p className="text-[11px] font-medium text-slate-500">Overdue Invoices</p>
          <p className="mt-1 text-xl font-extrabold text-rose-600 tabular-nums">
            {overdueList.length} {overdueList.length === 1 ? "Bill" : "Bills"}
          </p>
          <p className="text-[11px] text-rose-500 font-semibold mt-0.5">Click to filter overdue →</p>
        </div>
      </div>

      {/* Filters + Bulk Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", "Paid", "Partial", "Overdue", "Cancelled"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${filter === tab
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {tab}
            </button>
          ))}
          <select
            value={taxFilter}
            onChange={(e) => setTaxFilter(e.target.value)}
            className="ml-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option>All Taxes</option>
            <option>CGST + SGST</option>
            <option>IGST</option>
            <option>Non-GST</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && canWrite && (
            <button
              onClick={() => {
                onNotify(`Queued WhatsApp reminders for ${selectedIds.length} selected invoices`);
                setSelectedIds([]);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> Remind ({selectedIds.length})
            </button>
          )}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice # or customer..."
              className="w-full text-xs focus:outline-none"
            />
          </div>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5">
          <span className="text-xs font-bold text-indigo-800">
            {selectedIds.length} invoice{selectedIds.length === 1 ? "" : "s"} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                const targetRows = filtered.filter((i) => selectedIds.includes(i.id));
                exportToExcelCsv(
                  "bizniva_invoices_selected.csv",
                  ["Invoice No", "Customer", "Date", "GST Type", "Subtotal", "Tax", "Total", "Paid", "Status", "Mode"],
                  targetRows.map((i) => [
                    i.invoiceNo, i.customer, i.date, i.gstType,
                    i.subtotal, i.tax, i.total, i.paid, i.status, i.paymentMode,
                  ])
                );
                onNotify(`Exported ${targetRows.length} selected invoices`);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" /> Export selected
            </button>
            {canWrite && (
              <button
                onClick={() => {
                  const targets = filtered.filter(
                    (i) => selectedIds.includes(i.id) && i.status !== "Cancelled"
                  );
                  if (targets.length === 0) {
                    onNotify("No active invoices in selection to cancel");
                    return;
                  }
                  if (
                    window.confirm(
                      `Cancel ${targets.length} selected invoice(s)? Audit trail is preserved.`
                    )
                  ) {
                    targets.forEach((i) => onCancelInvoice(i.id));
                    setSelectedIds([]);
                    onNotify(`Cancelled ${targets.length} invoice(s)`);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 cursor-pointer"
              >
                <Ban className="h-3.5 w-3.5" /> Cancel selected
              </button>
            )}
            <button
              onClick={() => setSelectedIds([])}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-3 py-3 w-8">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? filtered.map((i) => i.id) : [])
                    }
                    className="h-3.5 w-3.5 accent-indigo-600 rounded"
                  />
                </th>
                <th className="px-4 py-3">Invoice No</th>
                <th className="px-4 py-3">Customer & Audit</th>
                <th className="px-4 py-3">Tax</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Paid / Balance</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((inv) => {
                const balance = Math.max(0, inv.total - inv.paid);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(inv.id)}
                        onChange={() => toggleSelect(inv.id)}
                        className="h-3.5 w-3.5 accent-indigo-600 rounded"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => onPreviewInvoice(inv)}
                        className="font-mono font-semibold text-indigo-600 hover:underline cursor-pointer"
                      >
                        {inv.invoiceNo}
                      </button>
                      <span className="block text-[10px] text-slate-400">
                        {inv.date} • Due {inv.dueDate}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {inv.customer}
                      {inv.auditNote && (
                        <span className="block text-[10px] font-normal text-slate-400">{inv.auditNote}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {inv.gstType}
                      <span className="block text-[10px] text-slate-400">
                        {inv.taxInclusive ? "Tax Incl." : "Tax Excl."} • {formatINR(inv.tax)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">
                      {formatINR(inv.total)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      <span className="text-emerald-700 font-semibold">{formatINR(inv.paid)}</span>
                      {balance > 0 && inv.status !== "Cancelled" && (
                        <span className="block text-[10px] font-bold text-rose-600">
                          Due: {formatINR(balance)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={inv.status} /></td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        {balance > 0 && inv.status !== "Cancelled" && onRecordPayment && canWrite && (
                          <button
                            onClick={() => onRecordPayment(inv.id, balance)}
                            className="inline-flex items-center gap-0.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            title="Record Remaining Payment"
                          >
                            <IndianRupee className="h-3 w-3" /> Pay
                          </button>
                        )}
                        <button
                          onClick={() => onPreviewInvoice(inv)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 cursor-pointer"
                          title="PDF & Audit Preview"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {canWrite && (
                          <>
                            <button
                              onClick={() => onEditInvoice(inv)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                              title="Edit Invoice"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            {inv.status !== "Cancelled" &&
                              onReturnInvoice &&
                              inv.items &&
                              inv.items.length > 0 && (
                                <button
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        `Issue a credit note for ${inv.invoiceNo} and restore stock?`
                                      )
                                    )
                                      onReturnInvoice(inv);
                                  }}
                                  className="rounded-lg p-1.5 text-slate-500 hover:bg-violet-50 hover:text-violet-600 cursor-pointer"
                                  title="Return / Credit Note (restock)"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                </button>
                              )}
                            {inv.status !== "Cancelled" && (
                              <button
                                onClick={() => onCancelInvoice(inv.id)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-50 hover:text-amber-600 cursor-pointer"
                                title="Cancel (Preserve Audit)"
                              >
                                <Ban className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => onDeleteInvoice(inv.id)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              title="Delete Record"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {importOpen && (
        <ImportExcelModal
          title="Import Invoices from Excel/CSV"
          sampleHeaders={["Invoice No", "Customer", "Total", "Paid", "Mode"]}
          sampleRows={[
            ["BNV/26-27/0420", "Rahul Enterprises", 14500, 14500, "UPI"],
            ["BNV/26-27/0421", "Mehta Electricals", 22000, 10000, "Bank Transfer"],
          ]}
          onClose={() => setImportOpen(false)}
          onImportRows={onImportInvoices}
        />
      )}
    </div>
  );
}

/* ==================== 4. QUOTATIONS, CHALLANS & CREDIT/DEBIT NOTES ==================== */
export function QuotationsView({
  docs,
  setDocs,
  customers = [],
  products = [],
  business,
  onConvertToInvoice,
  onNotify,
}: {
  docs: QuotationDoc[];
  setDocs: React.Dispatch<React.SetStateAction<QuotationDoc[]>>;
  customers?: CustomerItem[];
  products?: ProductItem[];
  business?: BusinessProfile;
  onConvertToInvoice: (q: QuotationDoc) => void;
  onNotify: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<QuotationDoc | null>(null);
  const [previewDoc, setPreviewDoc] = useState<QuotationDoc | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [importOpen, setImportOpen] = useState(false);

  const canWrite = useCan("quotations").canWrite;

  const openQuotes = docs.filter((d) => d.docType === "Quotation");
  const salesOrders = docs.filter((d) => d.docType === "Sales Order");
  const challans = docs.filter((d) => d.docType === "Delivery Challan");
  const notes = docs.filter((d) => d.docType === "Credit Note" || d.docType === "Debit Note");

  const filtered = docs.filter((d) => {
    const matchType = typeFilter === "All" || d.docType === typeFilter;
    const matchSearch =
      d.docNo.toLowerCase().includes(search.toLowerCase()) ||
      d.customer.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Quotations, Sales Orders, Challans & Credit/Debit Notes
          </h2>
          <p className="text-xs text-slate-500">
            Create estimates, sales orders, delivery challans, credit/debit notes & convert to GST invoice
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canWrite && (
            <button
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-emerald-600" /> Import Excel
            </button>
          )}
          <button
            onClick={() => {
              exportToExcelCsv(
                "bizniva_quotations_docs.csv",
                ["Doc No", "Type", "Customer", "Date", "Valid Until", "Amount", "Status"],
                filtered.map((d) => [d.docNo, d.docType, d.customer, d.date, d.validUntil, d.amount, d.status])
              );
              onNotify(`Exported ${filtered.length} documents to Excel`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" /> Export Excel
          </button>
          {canWrite && (
            <button
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> New Document
            </button>
          )}
        </div>
      </div>

      {/* 4 Document KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Quotations / Estimates</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
            {formatINR(openQuotes.reduce((a, d) => a + d.amount, 0))}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{openQuotes.length} quotes active</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Sales Orders</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-700 tabular-nums">
            {formatINR(salesOrders.reduce((a, d) => a + d.amount, 0))}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{salesOrders.length} approved orders</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-sky-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Delivery Challans</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
            {formatINR(challans.reduce((a, d) => a + d.amount, 0))}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{challans.length} dispatches issued</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Credit & Debit Notes</p>
          <p className="mt-1 text-xl font-extrabold text-amber-700 tabular-nums">
            {formatINR(notes.reduce((a, d) => a + d.amount, 0))}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{notes.length} adjustment notes</p>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["All", "Quotation", "Sales Order", "Delivery Challan", "Credit Note", "Debit Note"].map((tab) => (
            <button
              key={tab}
              onClick={() => setTypeFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${typeFilter === tab
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {tab === "All" ? "All Docs" : `${tab}s`}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doc # or customer..."
            className="w-full text-xs focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Doc #</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Valid Until</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5 font-mono font-semibold text-indigo-600">
                    {d.docNo}
                    <span className="block text-[10px] font-sans text-slate-400">{d.date}</span>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-700">{d.docType}</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">{d.customer}</td>
                  <td className="px-4 py-3.5 text-slate-500">{d.validUntil}</td>
                  <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">{formatINR(d.amount)}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={d.status} /></td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      {(d.docType === "Quotation" || d.docType === "Sales Order") && d.status !== "Converted" && canWrite && (
                        <button
                          onClick={() => onConvertToInvoice(d)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          title="Convert to GST Invoice"
                        >
                          <ArrowUpRight className="h-3 w-3" /> Convert
                        </button>
                      )}
                      <button
                        onClick={() => setPreviewDoc(d)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                        title="Preview PDF"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onNotify(`Shared ${d.docNo} on WhatsApp`)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 cursor-pointer"
                        title="Share via WhatsApp"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                      {canWrite && (
                        <button
                          onClick={() => {
                            setEditing(d);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canWrite && (
                      <button
                        onClick={() => {
                          setDocs((prev) => prev.filter((x) => x.id !== d.id));
                          onNotify(`Deleted ${d.docNo}`);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <CreateQuotationModal
          products={products}
          customers={customers}
          editingDoc={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSave={(doc, isEdit) => {
            if (isEdit) {
              setDocs((prev) => prev.map((x) => (x.id === doc.id ? doc : x)));
              onNotify(`Updated ${doc.docNo}`);
            } else {
              setDocs((prev) => [doc, ...prev]);
              onNotify(`Created ${doc.docNo}`);
            }
          }}
        />
      )}

      {importOpen && (
        <ImportExcelModal
          title="Import Quotations / Orders from Excel/CSV"
          sampleHeaders={["Doc No", "Type", "Customer", "Amount", "Valid Until"]}
          sampleRows={[["QTN/26-27/0115", "Quotation", "Rahul Enterprises", 35000, "30 Dec 2026"]]}
          onClose={() => setImportOpen(false)}
          onImportRows={(rows) => {
            const added: QuotationDoc[] = rows.map((r, i) => ({
              id: `qt-imp-${Date.now()}-${i}`,
              docNo: r["Doc No"] || `QTN/IMP/${i + 1}`,
              docType: (r["Type"] as QuotationDoc["docType"]) || "Quotation",
              customer: r["Customer"] || "Imported Customer",
              date: "08 Dec 2026",
              validUntil: r["Valid Until"] || "30 Dec 2026",
              amount: Number(r["Amount"] || 0),
              status: "Open",
            }));
            setDocs((prev) => [...added, ...prev]);
            onNotify(`Imported ${added.length} documents`);
          }}
        />
      )}

      {previewDoc && business && (
        <QuotationPreviewModal
          doc={previewDoc}
          business={business}
          onClose={() => setPreviewDoc(null)}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}

/* ==================== 5. PRODUCTS & SERVICES (FULL CRUD + IMPORT/EXPORT) ==================== */
export function ProductsView({
  products,
  setProducts,
  onNotify,
}: {
  products: ProductItem[];
  setProducts: React.Dispatch<React.SetStateAction<ProductItem[]>>;
  onNotify: (msg: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | "Product" | "Service" | "Bundle">("All");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [barcodeProduct, setBarcodeProduct] = useState<ProductItem | null>(null);
  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const canWrite = useCan("products").canWrite;

  const categories = ["All Categories", ...Array.from(new Set(products.map((p) => p.category)))];
  const physicalProducts = products.filter((p) => p.itemType === "Product");
  const lowStockCount = physicalProducts.filter((p) => p.stock < p.minStock).length;
  const totalStockValue = physicalProducts.reduce((a, p) => a + p.purchasePrice * p.stock, 0);
  const avgMargin =
    physicalProducts.length > 0
      ? Math.round(
        physicalProducts.reduce(
          (a, p) =>
            a +
            (p.sellingPrice > 0 && p.purchasePrice > 0
              ? ((p.sellingPrice - p.purchasePrice) / p.sellingPrice) * 100
              : 0),
          0
        ) / physicalProducts.length
      )
      : 0;

  const list = products.filter((p) => {
    const matchType = typeFilter === "All" || p.itemType === typeFilter;
    const matchCat = categoryFilter === "All Categories" || p.category === categoryFilter;
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    return matchType && matchCat && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Products, Services & Price Lists</h2>
          <p className="text-xs text-slate-500">
            SKU, HSN/SAC, Retail & Wholesale pricing, variants, profit margins & bulk Excel import
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canWrite && (
            <button
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-emerald-600" /> Import Excel
            </button>
          )}
          <button
            onClick={() => {
              exportToExcelCsv(
                "bizniva_products_catalog.csv",
                ["SKU", "Name", "Type", "Category", "HSN", "GST%", "Purchase Price", "Retail Price", "Wholesale Price", "Stock", "Unit", "Warehouse"],
                list.map((p) => [
                  p.sku,
                  p.name,
                  p.itemType,
                  p.category,
                  p.hsn,
                  p.gstRate,
                  p.purchasePrice,
                  p.sellingPrice,
                  p.wholesalePrice,
                  p.stock,
                  p.unit,
                  p.warehouse,
                ])
              );
              onNotify(`Exported ${list.length} products to Excel/CSV`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" /> Export Excel
          </button>
          {canWrite && (
            <button
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Product / Service
            </button>
          )}
        </div>
      </div>

      {/* 4 Catalog KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Catalog SKUs</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{products.length}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
            {products.filter((p) => p.active).length} Active • {products.filter((p) => !p.active).length} Inactive
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Catalog Stock Value</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{formatINR(totalStockValue)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">At purchase cost (AVCO)</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Avg. Retail Margin</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">{avgMargin}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Retail & Wholesale tiers</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Low-Stock Alerts</p>
          <p className="mt-1 text-xl font-extrabold text-rose-600 tabular-nums">{lowStockCount} SKUs</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Below minimum threshold</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", "Product", "Service", "Bundle"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${typeFilter === t
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {t === "Bundle" ? "Bundles & Kits" : t === "All" ? "All Items" : `${t}s`}
            </button>
          ))}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="ml-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, or category..."
            className="w-full text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">SKU / Type</th>
                <th className="px-4 py-3">Product / Service</th>
                <th className="px-4 py-3">HSN / GST</th>
                <th className="px-4 py-3 text-right">Cost</th>
                <th className="px-4 py-3 text-right">Retail / Wholesale</th>
                <th className="px-4 py-3 text-right">Margin</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-4">
                    <EmptyState
                      icon={Package}
                      title={products.length === 0 ? "No products yet" : "No matching products"}
                      message={
                        products.length === 0
                          ? "Add your first product/service — with image, gallery, HSN & GST — to start billing."
                          : "No product matches your search or filters. Try clearing them."
                      }
                      actionLabel={canWrite ? "Add Product" : undefined}
                      onAction={
                        canWrite
                          ? () => {
                              setEditing(null);
                              setModalOpen(true);
                            }
                          : undefined
                      }
                      onReset={
                        products.length > 0
                          ? () => {
                              setSearch("");
                              setTypeFilter("All");
                              setCategoryFilter("All Categories");
                            }
                          : undefined
                      }
                    />
                  </td>
                </tr>
              )}
              {list.map((p) => {
                const margin =
                  p.sellingPrice > 0 && p.purchasePrice > 0
                    ? Math.round(((p.sellingPrice - p.purchasePrice) / p.sellingPrice) * 100)
                    : 100;
                const isLow = p.itemType === "Product" && p.stock < p.minStock;
                return (
                  <tr key={p.id} className={`hover:bg-slate-50 ${!p.active ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3.5">
                      <span className="font-mono font-semibold text-slate-700">{p.sku}</span>
                      <span className="block text-[10px] text-indigo-600 font-semibold">{p.itemType}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center">
                          {p.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                          ) : (
                            <Package className="h-4 w-4 text-slate-300" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setDetailProduct(p)}
                            className="text-left font-semibold text-slate-900 hover:text-indigo-600 cursor-pointer"
                          >
                            {p.name}
                            {p.brand ? (
                              <span className="ml-1 text-[10px] font-medium text-slate-400">· {p.brand}</span>
                            ) : null}
                          </button>
                          <p className="text-[11px] text-slate-400">
                            {p.category} {p.variant ? `• ${p.variant}` : ""}
                            {p.gallery && p.gallery.length > 0 ? ` • +${p.gallery.length} photos` : ""}
                          </p>
                          {p.tags && p.tags.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {p.tags.slice(0, 3).map((t) => (
                                <span
                                  key={t}
                                  className="rounded-full bg-indigo-50 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-600"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{p.hsn} • {p.gstRate}%</td>
                    <td className="px-4 py-3.5 text-right text-slate-500">{formatINR(p.purchasePrice)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="font-bold text-slate-900">{formatINR(p.sellingPrice)}</span>
                      <span className="block text-[10px] text-slate-400">Whl: {formatINR(p.wholesalePrice)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-emerald-600">{margin}%</td>
                    <td className="px-4 py-3.5 text-right">
                      {p.itemType === "Service" ? (
                        <span className="text-[11px] text-slate-400">Service</span>
                      ) : (
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${isLow
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                        >
                          {p.stock} {p.unit}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setBarcodeProduct(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                          title="Barcode & QR Label"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                        </button>
                        {canWrite && (
                        <>
                        <button
                          onClick={() => {
                            setProducts((prev) =>
                              prev.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x))
                            );
                            onNotify(`${p.name} ${p.active ? "deactivated" : "activated"}`);
                          }}
                          className={`rounded-lg p-1.5 cursor-pointer ${p.active
                              ? "text-emerald-600 hover:bg-emerald-50"
                              : "text-slate-400 hover:bg-slate-100"
                            }`}
                          title={p.active ? "Active (Click to Deactivate)" : "Inactive (Click to Activate)"}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setEditing(p);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setProducts((prev) => prev.filter((x) => x.id !== p.id));
                            onNotify(`Deleted ${p.name}`);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <CrudModal
          title={editing ? `Edit ${editing.name}` : "Add New Product / Service"}
          fields={[
            {
              key: "image",
              label: "Main Product Image",
              type: "image",
              hint: "Shown as the cover on the catalog, invoices & POS.",
            },
            {
              key: "gallery",
              label: "Product Gallery",
              type: "gallery",
              hint: "Add multiple angles / variants. First image is the cover.",
            },
            { key: "name", label: "Product / Service Name", required: true },
            { key: "sku", label: "SKU Code", required: true, placeholder: "e.g., EL-BULB-9W" },
            { key: "brand", label: "Brand", placeholder: "e.g., Philips" },
            { key: "barcode", label: "Barcode / EAN", placeholder: "890123456789" },
            { key: "itemType", label: "Type", type: "select", options: ["Product", "Service", "Bundle"] },
            {
              key: "category",
              label: "Category",
              type: "combobox",
              required: true,
              options: mergeOptions(PRODUCT_CATEGORIES, pluck(products, "category")),
              placeholder: "Pick or type a new category…",
              hint: "Choose an existing category or type a brand-new one.",
            },
            { key: "hsn", label: "HSN / SAC Code", required: true, placeholder: "8539" },
            { key: "gstRate", label: "GST Rate (%)", type: "number" },
            { key: "purchasePrice", label: "Purchase Price (₹)", type: "number" },
            { key: "sellingPrice", label: "Retail Selling Price (₹)", type: "number", required: true },
            { key: "wholesalePrice", label: "Wholesale Price (₹)", type: "number" },
            { key: "stock", label: "Opening / Current Stock", type: "number" },
            { key: "minStock", label: "Minimum Stock Alert", type: "number" },
            {
              key: "unit",
              label: "Unit",
              type: "combobox",
              options: mergeOptions(PRODUCT_UNITS, pluck(products, "unit")),
              placeholder: "Pcs / Kg / Box…",
            },
            {
              key: "warehouse",
              label: "Warehouse",
              type: "combobox",
              options: mergeOptions(WAREHOUSES, pluck(products, "warehouse")),
              placeholder: "Pick or add a warehouse…",
            },
            {
              key: "tags",
              label: "Tags / Labels",
              type: "tags",
              placeholder: "Featured, Fast-moving…",
            },
            {
              key: "description",
              label: "Description",
              type: "textarea",
              placeholder: "Short selling description, specs, warranty…",
            },
            { key: "active", label: "Active in Catalog", type: "checkbox" },
          ]}
          initialValues={
            editing
              ? (editing as unknown as Record<string, FieldValue>)
              : { gstRate: 18, unit: "pcs", minStock: 10, active: true }
          }
          onClose={() => setModalOpen(false)}
          onSubmit={(vals) => {
            if (editing) {
              setProducts((prev) =>
                prev.map((x) => (x.id === editing.id ? { ...x, ...(vals as Partial<ProductItem>) } : x))
              );
              onNotify(`Updated ${vals.name}`);
            } else {
              const created: ProductItem = {
                id: `prd-${Date.now()}`,
                sku: String(vals.sku),
                name: String(vals.name),
                itemType: (vals.itemType as ProductItem["itemType"]) || "Product",
                category: String(vals.category || "General"),
                hsn: String(vals.hsn || "8539"),
                gstRate: Number(vals.gstRate ?? 18),
                purchasePrice: Number(vals.purchasePrice ?? 0),
                sellingPrice: Number(vals.sellingPrice ?? 0),
                wholesalePrice: Number(vals.wholesalePrice ?? vals.sellingPrice ?? 0),
                stock: Number(vals.stock ?? 0),
                minStock: Number(vals.minStock ?? 10),
                maxStock: 200,
                unit: String(vals.unit || "pcs"),
                warehouse: String(vals.warehouse || "Pune Main"),
                active: Boolean(vals.active ?? true),
                image: typeof vals.image === "string" ? vals.image : undefined,
                gallery: Array.isArray(vals.gallery) ? (vals.gallery as string[]) : [],
                brand: String(vals.brand || ""),
                barcode: String(vals.barcode || ""),
                description: String(vals.description || ""),
                tags: Array.isArray(vals.tags) ? (vals.tags as string[]) : [],
              };
              setProducts((prev) => [created, ...prev]);
              onNotify(`Added ${created.name}`);
            }
          }}
        />
      )}

      {importOpen && (
        <ImportExcelModal
          title="Import Products from Excel/CSV"
          sampleHeaders={["SKU", "Name", "Category", "HSN", "Purchase Price", "Selling Price", "Stock", "Unit"]}
          sampleRows={[
            ["EL-9W-LED", "Syska 9W LED Bulb", "Lighting", "8539", 55, 95, 50, "pcs"],
            ["SW-16A-SOC", "Legrand 16A Power Socket", "Switchgear", "8536", 110, 165, 30, "pcs"],
          ]}
          onClose={() => setImportOpen(false)}
          onImportRows={(rows) => {
            const added: ProductItem[] = rows.map((r, i) => ({
              id: `prd-imp-${Date.now()}-${i}`,
              sku: r["SKU"] || `IMP-${i + 1}`,
              name: r["Name"] || "Imported Product",
              itemType: "Product",
              category: r["Category"] || "General",
              hsn: r["HSN"] || "8539",
              gstRate: 18,
              purchasePrice: Number(r["Purchase Price"] || 0),
              sellingPrice: Number(r["Selling Price"] || 0),
              wholesalePrice: Number(r["Selling Price"] || 0),
              stock: Number(r["Stock"] || 0),
              minStock: 10,
              maxStock: 200,
              unit: r["Unit"] || "pcs",
              warehouse: "Pune Main",
              active: true,
            }));
            setProducts((prev) => [...added, ...prev]);
            onNotify(`Imported ${added.length} products from Excel/CSV`);
          }}
        />
      )}

      {/* Barcode & QR Label Modal */}
      {barcodeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 text-center">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-900">Barcode & QR Sticker</span>
              <button
                onClick={() => setBarcodeProduct(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-xl border-2 border-dashed border-slate-300 p-4 space-y-2">
              <p className="text-xs font-extrabold text-slate-900">{barcodeProduct.name}</p>
              <p className="font-mono text-xs text-slate-500">SKU: {barcodeProduct.sku} • HSN: {barcodeProduct.hsn}</p>
              <div className="py-2">
                <Barcode39 value={barcodeProduct.barcode || barcodeProduct.sku} height={60} />
                <p className="mt-1 text-center font-mono text-[11px] tracking-widest text-slate-700">
                  {(barcodeProduct.barcode || barcodeProduct.sku).toUpperCase()}
                </p>
              </div>
              <p className="text-sm font-extrabold text-indigo-700">
                MRP: {formatINR(barcodeProduct.sellingPrice)} <span className="text-[10px] font-normal text-slate-400">(incl. {barcodeProduct.gstRate}% GST)</span>
              </p>
            </div>
            <button
              onClick={() => {
                onNotify(`Sent ${barcodeProduct.sku} label to thermal printer`);
                setBarcodeProduct(null);
              }}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              Print Barcode Label
            </button>
          </div>
        </div>
      )}

      {detailProduct && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setDetailProduct(null)}
        >
          <div
            className="h-full w-full max-w-md overflow-y-auto bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{detailProduct.name}</h3>
                <p className="text-[11px] text-slate-500">
                  {detailProduct.sku} • {detailProduct.category}
                  {detailProduct.brand ? ` • ${detailProduct.brand}` : ""}
                </p>
              </div>
              <button
                onClick={() => setDetailProduct(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Cover image */}
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center">
                {detailProduct.image || detailProduct.gallery?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={detailProduct.image || detailProduct.gallery![0]}
                    alt={detailProduct.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package className="h-10 w-10 text-slate-300" />
                )}
              </div>

              {/* Gallery */}
              {detailProduct.gallery && detailProduct.gallery.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Gallery ({detailProduct.gallery.length})
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {detailProduct.gallery.map((g, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={g}
                        alt={`photo ${i + 1}`}
                        className="aspect-square w-full rounded-lg border border-slate-200 object-cover"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {detailProduct.tags && detailProduct.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {detailProduct.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {/* Key stats */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {[
                  ["Retail Price", formatINR(detailProduct.sellingPrice)],
                  ["Wholesale", formatINR(detailProduct.wholesalePrice)],
                  ["Purchase", formatINR(detailProduct.purchasePrice)],
                  ["GST / HSN", `${detailProduct.gstRate}% • ${detailProduct.hsn}`],
                  ["In Stock", `${detailProduct.stock} ${detailProduct.unit}`],
                  ["Warehouse", detailProduct.warehouse],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{k}</p>
                    <p className="mt-0.5 font-bold text-slate-900">{v}</p>
                  </div>
                ))}
              </div>

              {detailProduct.barcode && (
                <p className="text-[11px] text-slate-500">
                  Barcode / EAN: <span className="font-mono text-slate-700">{detailProduct.barcode}</span>
                </p>
              )}

              {detailProduct.description && (
                <div>
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">Description</p>
                  <p className="text-xs leading-relaxed text-slate-600">{detailProduct.description}</p>
                </div>
              )}

              {canWrite && (
                <button
                  onClick={() => {
                    setEditing(detailProduct);
                    setDetailProduct(null);
                    setModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit Product
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 6. DEDICATED INVENTORY & STOCK LEDGER ==================== */
export function InventoryView({
  products,
  movements,
  onAdjustStock,
  onCreateReorderPO,
  onNotify,
}: {
  products: ProductItem[];
  movements: StockMovement[];
  onAdjustStock: (
    productId: string,
    type: StockMovement["type"],
    qtyDelta: number,
    warehouse: string
  ) => void;
  onCreateReorderPO?: (draft: {
    supplier: string;
    itemsSummary: string;
    amount: number;
    items?: { productId: string; name: string; sku: string; qty: number; rate: number }[];
  }) => void;
  onNotify: (msg: string) => void;
}) {
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [invTab, setInvTab] = useState<"ledger" | "warehouses" | "verify" | "batch">("ledger");
  const [physicalCounts, setPhysicalCounts] = useState<Record<string, number>>({});
  const [whFilter, setWhFilter] = useState("All Warehouses");
  const [mvSearch, setMvSearch] = useState("");

  const canWrite = useCan("inventory").canWrite;

  const physicalProducts = products.filter((p) => p.itemType === "Product");
  const totalValuation = physicalProducts.reduce((acc, p) => acc + p.purchasePrice * p.stock, 0);
  const totalUnits = physicalProducts.reduce((acc, p) => acc + p.stock, 0);
  const lowCount = physicalProducts.filter((p) => p.stock < p.minStock).length;

  // Reorder suggestions: stock below min → top up to max (or 2× min as fallback).
  const reorderItems = physicalProducts
    .filter((p) => p.stock < p.minStock)
    .map((p) => {
      const target = p.maxStock && p.maxStock > p.minStock ? p.maxStock : p.minStock * 2;
      const suggestQty = Math.max(1, target - p.stock);
      return { p, suggestQty, cost: suggestQty * p.purchasePrice };
    })
    .sort((a, b) => a.p.stock - a.p.stock);
  const reorderTotal = reorderItems.reduce((a, r) => a + r.cost, 0);

  const filteredMovements = movements.filter((m) => {
    const matchWh = whFilter === "All Warehouses" || m.warehouse.includes(whFilter);
    const matchSearch =
      m.productName.toLowerCase().includes(mvSearch.toLowerCase()) ||
      m.sku.toLowerCase().includes(mvSearch.toLowerCase()) ||
      m.refNo.toLowerCase().includes(mvSearch.toLowerCase());
    return matchWh && matchSearch;
  });

  const warehouseNames = mergeOptions(WAREHOUSES, pluck(products, "warehouse"));
  const warehouseSummary = warehouseNames.map((wh) => {
    const items = physicalProducts.filter((p) => p.warehouse === wh);
    return {
      name: wh,
      skus: items.length,
      units: items.reduce((a, p) => a + p.stock, 0),
      value: items.reduce((a, p) => a + p.purchasePrice * p.stock, 0),
    };
  });

  const batches = [
    { sku: "EL-LED-18W", name: "Philips 18W LED Batten", batch: "BCH-2609-A", serial: "SN-9901..9920", expiry: "Dec 2028", qty: 6, status: "OK" },
    { sku: "WR-CU-25M", name: "Polycab 2.5 sqmm FR Wire", batch: "PLY-2611-C", serial: "LOT-4410", expiry: "N/A", qty: 42, status: "OK" },
    { sku: "MC-32A-DP", name: "Schneider 32A DP MCB", batch: "SCH-2601-X", serial: "SN-1102..1106", expiry: "Feb 2027 (60d)", qty: 5, status: "Expiring Soon" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Inventory, Stock Ledger & Warehouse Transfers
          </h2>
          <p className="text-xs text-slate-500">
            Traceable stock movements (AVCO valuation), damage adjustments & branch transfers
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              exportToExcelCsv(
                "bizniva_stock_ledger.csv",
                ["Date", "SKU", "Product", "Movement Type", "Qty Change", "Warehouse", "Unit Cost", "Ref No"],
                movements.map((m) => [
                  m.date,
                  m.sku,
                  m.productName,
                  m.type,
                  m.qtyChange,
                  m.warehouse,
                  m.unitCost,
                  m.refNo,
                ])
              );
              onNotify("Exported Stock Ledger to Excel/CSV");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" /> Export Stock Ledger
          </button>
          {canWrite && (
            <button
              onClick={() => setAdjustOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <ArrowRightLeft className="h-4 w-4" /> Stock Adjustment / Transfer
            </button>
          )}
        </div>
      </div>

      {/* 4 Inventory KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-emerald-200 border-l-4 border-l-emerald-600 bg-emerald-50/60 p-4">
          <p className="text-[11px] font-medium text-emerald-800">Total Stock Valuation (AVCO)</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-950 tabular-nums">{formatINR(totalValuation)}</p>
          <p className="text-[11px] text-emerald-700 mt-0.5">Weighted-average cost</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4">
          <p className="text-[11px] font-medium text-slate-500">Total Units in Stock</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">{totalUnits}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{physicalProducts.length} physical SKUs</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4">
          <p className="text-[11px] font-medium text-slate-500">Low-Stock Alerts</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-600 tabular-nums">{lowCount} SKUs</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Needs replenishment</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-4">
          <p className="text-[11px] font-medium text-slate-500">Tracked Movements</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">{movements.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Across 3 warehouses</p>
        </div>
      </div>

      {/* Smart Reorder Suggestions */}
      {reorderItems.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 shadow-2xs overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/70 px-5 py-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Smart Reorder Suggestions ({reorderItems.length})
                </h3>
                <p className="text-[11px] text-amber-700">
                  Below minimum level • est. reorder cost {formatINR(reorderTotal)}
                </p>
              </div>
            </div>
            {canWrite && onCreateReorderPO && (
              <button
                onClick={() => {
                  onCreateReorderPO({
                    supplier: "To be assigned",
                    itemsSummary: reorderItems
                      .map((r) => `${r.suggestQty} ${r.p.unit} ${r.p.name}`)
                      .join(", "),
                    amount: Math.round(reorderTotal),
                    items: reorderItems.map((r) => ({
                      productId: r.p.id,
                      name: r.p.name,
                      sku: r.p.sku,
                      qty: r.suggestQty,
                      rate: r.p.purchasePrice,
                    })),
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Draft PO for all
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-amber-100/40 text-amber-800 font-semibold">
                <tr>
                  <th className="px-5 py-2">Product</th>
                  <th className="px-3 py-2 text-right">In Stock</th>
                  <th className="px-3 py-2 text-right">Min</th>
                  <th className="px-3 py-2 text-right">Suggest Qty</th>
                  <th className="px-3 py-2 text-right">Est. Cost</th>
                  <th className="px-5 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {reorderItems.map(({ p, suggestQty, cost }) => (
                  <tr key={p.id} className="hover:bg-amber-50/60">
                    <td className="px-5 py-2 font-semibold text-slate-800">{p.name}</td>
                    <td className="px-3 py-2 text-right font-bold text-rose-600">{p.stock} {p.unit}</td>
                    <td className="px-3 py-2 text-right text-slate-500">{p.minStock}</td>
                    <td className="px-3 py-2 text-right font-bold text-slate-900">+{suggestQty}</td>
                    <td className="px-3 py-2 text-right text-slate-600">{formatINR(cost)}</td>
                    <td className="px-5 py-2 text-right">
                      {canWrite && onCreateReorderPO && (
                        <button
                          onClick={() =>
                            onCreateReorderPO({
                              supplier: "To be assigned",
                              itemsSummary: `${suggestQty} ${p.unit} ${p.name} (reorder)`,
                              amount: Math.round(cost),
                              items: [
                                {
                                  productId: p.id,
                                  name: p.name,
                                  sku: p.sku,
                                  qty: suggestQty,
                                  rate: p.purchasePrice,
                                },
                              ],
                            })
                          }
                          className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-100"
                        >
                          Draft PO
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inventory Sub-Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "ledger", label: "Stock Ledger & Movements" },
            { id: "warehouses", label: "Branch & Warehouse Stock" },
            { id: "verify", label: "Physical Stock Verification" },
            { id: "batch", label: "Batch, Serial & Expiry Tracking" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setInvTab(t.id as "ledger" | "warehouses" | "verify" | "batch")}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${invTab === t.id
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {invTab === "ledger" && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={whFilter}
              onChange={(e) => setWhFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              <option>All Warehouses</option>
              {warehouseNames.map((wh) => (
                <option key={wh}>{wh}</option>
              ))}
            </select>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-52">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={mvSearch}
                onChange={(e) => setMvSearch(e.target.value)}
                placeholder="Search SKU or Ref #..."
                className="w-full text-xs focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: LEDGER */}
      {invTab === "ledger" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Traceable Stock Movement Ledger</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Movement Type</th>
                  <th className="px-4 py-3">Warehouse / Route</th>
                  <th className="px-4 py-3 text-right">Qty Change</th>
                  <th className="px-4 py-3 text-right">Unit Cost</th>
                  <th className="px-4 py-3">Ref #</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-500">{m.date}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{m.productName}</p>
                      <p className="text-[10px] font-mono text-slate-400">{m.sku}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">{m.type}</td>
                    <td className="px-4 py-3 text-slate-600">{m.warehouse}</td>
                    <td
                      className={`px-4 py-3 text-right font-extrabold tabular-nums ${m.qtyChange >= 0 ? "text-emerald-600" : "text-rose-600"
                        }`}
                    >
                      {m.qtyChange >= 0 ? `+${m.qtyChange}` : m.qtyChange}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{formatINR(m.unitCost)}</td>
                    <td className="px-4 py-3 font-mono text-indigo-600">{m.refNo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: BRANCH & WAREHOUSE STOCK */}
      {invTab === "warehouses" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {warehouseSummary.map((wh) => (
            <div key={wh.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">{wh.name}</h3>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                  {wh.skus} SKUs
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400">Units</span>
                  <p className="font-extrabold text-slate-900 mt-0.5">{wh.units}</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3">
                  <span className="text-emerald-700">AVCO Value</span>
                  <p className="font-extrabold text-emerald-900 mt-0.5">{formatINR(wh.value)}</p>
                </div>
              </div>
              {canWrite && (
                <button
                  onClick={() => setAdjustOpen(true)}
                  className="w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Transfer / Adjust Stock
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: PHYSICAL VERIFICATION */}
      {invTab === "verify" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Physical Stock Audit & Reconciliation</h3>
            <span className="text-[11px] text-slate-400">Enter physical count to auto-adjust variance</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Warehouse</th>
                  <th className="px-4 py-3 text-right">System Stock</th>
                  <th className="px-4 py-3 text-center">Physical Count</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.filter((p) => p.itemType === "Product").map((p) => {
                  const counted = physicalCounts[p.id] ?? p.stock;
                  const diff = counted - p.stock;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{p.name}</td>
                      <td className="px-4 py-3 text-slate-500">{p.warehouse}</td>
                      <td className="px-4 py-3 text-right font-bold">{p.stock} {p.unit}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="number"
                          value={counted}
                          onChange={(e) =>
                            setPhysicalCounts((prev) => ({ ...prev, [p.id]: Number(e.target.value) }))
                          }
                          className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-center text-xs"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        {diff !== 0 && canWrite ? (
                          <button
                            onClick={() => onAdjustStock(p.id, "Damage Adjustment", diff, p.warehouse)}
                            className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                          >
                            Reconcile ({diff > 0 ? `+${diff}` : diff})
                          </button>
                        ) : diff !== 0 ? (
                          <span className="text-[11px] font-semibold text-amber-600">
                            Variance {diff > 0 ? `+${diff}` : diff}
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-emerald-600">Matched ✓</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BATCH & EXPIRY */}
      {invTab === "batch" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Batch #</th>
                  <th className="px-4 py-3">Serial / Lot</th>
                  <th className="px-4 py-3">Expiry</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((b) => (
                  <tr key={b.batch} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{b.name}</td>
                    <td className="px-4 py-3 font-mono text-indigo-600">{b.batch}</td>
                    <td className="px-4 py-3 font-mono text-slate-500">{b.serial}</td>
                    <td className="px-4 py-3 text-slate-700">{b.expiry}</td>
                    <td className="px-4 py-3 text-right font-bold">{b.qty}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${b.status === "OK" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                          }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adjustOpen && (
        <CrudModal
          title="Record Stock Adjustment / Transfer"
          subtitle="Updates stock balance & appends immutable stock ledger entry"
          fields={[
            {
              key: "productId",
              label: "Product",
              type: "select",
              options: products
                .filter((p) => p.itemType === "Product")
                .map((p) => `${p.id}::${p.name}`),
            },
            {
              key: "type",
              label: "Adjustment Type",
              type: "select",
              options: ["Purchase Inward", "Damage Adjustment", "Opening", "Transfer"],
            },
            { key: "qty", label: "Quantity (use negative for damage/out)", type: "number", required: true },
            {
              key: "warehouse",
              label: "Warehouse / Route",
              type: "combobox",
              options: mergeOptions(
                WAREHOUSES,
                pluck(products, "warehouse"),
                "Pune Main → Pimpri Branch"
              ),
              placeholder: "Pick a warehouse or type a transfer route…",
              hint: "For a transfer use 'From → To' (e.g. Pune Main → Pimpri Branch).",
            },
          ]}
          initialValues={{ qty: 5 }}
          onClose={() => setAdjustOpen(false)}
          onSubmit={(vals) => {
            const rawPid = String(vals.productId || "");
            const pid = rawPid.split("::")[0] || products[0].id;
            const qty = Number(vals.qty || 0);
            const type = vals.type as StockMovement["type"];
            const delta = type === "Damage Adjustment" && qty > 0 ? -qty : qty;
            onAdjustStock(pid, type, delta, String(vals.warehouse || "Pune Main"));
          }}
        />
      )}
    </div>
  );
}
