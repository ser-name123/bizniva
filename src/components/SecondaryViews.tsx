"use client";

import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  FileSpreadsheet,
  Upload,
  Send,
  CheckCircle2,
  Zap,
  Building2,
  Download,
  ShieldCheck,
  RotateCcw,
  Lock,
  Globe2,
  ArrowRight,
  X,
  Clock,
  Search,
  IndianRupee,
} from "lucide-react";
import {
  PurchaseOrder,
  SupplierItem,
  CustomerItem,
  ExpenseItem,
  PaymentEntry,
  AutomationRule,
  AutomationTrigger,
  StaffMember,
  BusinessProfile,
  BranchItem,
  InvoiceItem,
  ProductItem,
  INDIA_INTEGRATIONS,
} from "@/data/mockData";
import { exportToExcelCsv } from "@/utils/excelCsv";
import {
  useCan,
  ALL_ROLES,
  ROLE_SUMMARY,
  LOCKED_ROLES,
  type Role,
  type Access,
  type AccessMatrix,
} from "@/lib/permissions";
import type { NavSection } from "@/data/mockData";
import { ImportExcelModal } from "./ImportExportBar";
import { CrudModal, type FieldValue } from "./CrudModal";
import { CreatePurchaseOrderModal } from "./CreatePurchaseOrderModal";
import { AttachmentThumb } from "./AttachmentThumb";
import { EmptyState } from "./EmptyState";
import { BiznivaLogo } from "./BiznivaLogo";
import { formatINR, StatusBadge } from "./ModuleViews";
import {
  mergeOptions,
  pluck,
  CUSTOMER_GROUPS,
  EXPENSE_CATEGORIES,
  PAYMENT_MODES,
  BANK_ACCOUNTS,
  WAREHOUSES,
  SUPPLIER_CATEGORIES,
  INDUSTRIES,
} from "@/lib/lookups";

/* ==================== 7. PURCHASES, RETURNS & PRICE HISTORY ==================== */
export function PurchasesView({
  orders,
  setOrders,
  suppliers,
  products = [],
  onReceiveStock,
  onNotify,
}: {
  orders: PurchaseOrder[];
  setOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  suppliers: SupplierItem[];
  products?: ProductItem[];
  onReceiveStock?: (po: PurchaseOrder) => void;
  onNotify: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPO, setEditingPO] = useState<PurchaseOrder | null>(null);
  const canWrite = useCan("purchases").canWrite;
  const [importOpen, setImportOpen] = useState(false);
  const [stageFilter, setStageFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [poTab, setPoTab] = useState<"orders" | "invoices" | "returns" | "price-history">("orders");

  const purchaseInvoices = [
    { billNo: "PINV-9921", poRef: "PO-2026-088", supplier: "Schneider Electric Partner", gstItc: 2822, total: 18500, status: "Unpaid" },
    { billNo: "PINV-9884", poRef: "PO-2026-086", supplier: "Polycab Regional Depot", gstItc: 4942, total: 32400, status: "Paid" },
  ];

  const purchaseReturns = [
    {
      id: "PR-2026-011",
      supplier: "Schneider Electric Partner",
      item: "32A DP MCB (2 pcs damaged)",
      date: "05 Dec 2026",
      amount: 620,
      status: "Settled",
    },
  ];
  const priceHistory = [
    {
      sku: "EL-LED-18W",
      product: "Philips 18W LED Batten",
      supplier: "Signify India",
      lastPrice: 185,
      prevPrice: 192,
      date: "07 Dec 2026",
    },
    {
      sku: "WR-CU-25M",
      product: "Polycab 2.5 sqmm FR Wire",
      supplier: "Polycab Depot",
      lastPrice: 1620,
      prevPrice: 1580,
      date: "02 Dec 2026",
    },
  ];

  const totalPOValue = orders.reduce((a, o) => a + o.amount, 0);
  const pendingGrnCount = orders.filter((o) => o.stage === "PO Created").length;
  const totalPayable = suppliers.reduce((a, s) => a + s.pendingPayable, 0);

  const filteredOrders = orders.filter((o) => {
    const matchStage = stageFilter === "All" || o.stage === stageFilter;
    const matchSearch =
      o.poNo.toLowerCase().includes(search.toLowerCase()) ||
      o.supplier.toLowerCase().includes(search.toLowerCase()) ||
      o.itemsSummary.toLowerCase().includes(search.toLowerCase());
    return matchStage && matchSearch;
  });

  const advanceStage = (po: PurchaseOrder) => {
    const next: Record<PurchaseOrder["stage"], PurchaseOrder["stage"]> = {
      "PO Created": "GRN Received",
      "GRN Received": "Stock Updated",
      "Stock Updated": "Paid",
      Paid: "Paid",
    };
    const nextStage = next[po.stage];
    // Goods received → post real stock inward to inventory (once).
    if (nextStage === "Stock Updated" && !po.stockPosted) {
      if (po.items && po.items.length > 0) {
        onReceiveStock?.(po);
        setOrders((prev) =>
          prev.map((x) => (x.id === po.id ? { ...x, stage: nextStage, stockPosted: true } : x))
        );
        const units = po.items.reduce((a, l) => a + l.qty, 0);
        onNotify(`${po.poNo}: received ${units} units → stock updated`);
        return;
      }
      onNotify(`${po.poNo}: no line items — add items to post stock inward`);
    }
    setOrders((prev) =>
      prev.map((x) => (x.id === po.id ? { ...x, stage: nextStage } : x))
    );
    onNotify(`${po.poNo} moved to ${nextStage}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Purchase Orders, GRN & Returns</h2>
          <p className="text-xs text-slate-500">
            Workflow: Purchase Order → Goods Received (GRN) → Stock Update → Supplier Payment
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
                "bizniva_purchase_orders.csv",
                ["PO No", "Supplier", "Date", "Items", "Amount", "Stage"],
                filteredOrders.map((o) => [o.poNo, o.supplier, o.date, o.itemsSummary, o.amount, o.stage])
              );
              onNotify(`Exported ${filteredOrders.length} POs to Excel`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" /> Export Excel
          </button>
          {canWrite && (
            <button
              onClick={() => {
                setEditingPO(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Create PO
            </button>
          )}
        </div>
      </div>

      {/* 4 Purchase KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total Purchase Value</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{formatINR(totalPOValue)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{orders.length} purchase orders</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Pending GRNs</p>
          <p className="mt-1 text-xl font-extrabold text-amber-600 tabular-nums">{pendingGrnCount} Orders</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Awaiting goods receipt</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Supplier Payables</p>
          <p className="mt-1 text-xl font-extrabold text-rose-600 tabular-nums">{formatINR(totalPayable)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Across {suppliers.length} suppliers</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Input GST Credit (ITC)</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">₹7,764</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Eligible from supplier bills</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "orders", label: "Purchase Orders & GRN" },
            { id: "invoices", label: "Purchase Invoices" },
            { id: "returns", label: "Purchase Returns" },
            { id: "price-history", label: "Product Purchase Price History" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setPoTab(t.id as "orders" | "invoices" | "returns" | "price-history")}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${poTab === t.id
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {poTab === "orders" && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              <option>All</option>
              <option>PO Created</option>
              <option>GRN Received</option>
              <option>Stock Updated</option>
              <option>Paid</option>
            </select>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-52">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search PO # or supplier..."
                className="w-full text-xs focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {poTab === "orders" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">PO #</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Workflow Stage</th>
                  <th className="px-4 py-3 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3.5 font-mono font-semibold text-indigo-600">
                      <div className="flex items-center gap-1.5">
                        {po.poNo}
                        {po.attachment && (
                          <AttachmentThumb src={po.attachment} label="Doc" title={po.poNo} />
                        )}
                      </div>
                      <span className="block text-[10px] text-slate-400 font-sans">{po.date}</span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{po.supplier}</td>
                    <td className="px-4 py-3.5 text-slate-600">{po.itemsSummary}</td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">{formatINR(po.amount)}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={po.stage} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {canWrite ? (
                      <div className="inline-flex items-center gap-1">
                        {po.stage !== "Paid" && (
                          <button
                            onClick={() => advanceStage(po)}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                          >
                            Next Stage <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setEditingPO(po);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setOrders((prev) => prev.filter((x) => x.id !== po.id));
                            onNotify(`Deleted ${po.poNo}`);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {poTab === "invoices" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Bill #</th>
                <th className="px-4 py-3">PO Ref</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3 text-right">GST ITC</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchaseInvoices.map((pi) => (
                <tr key={pi.billNo} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-bold text-indigo-600">{pi.billNo}</td>
                  <td className="px-4 py-3 font-mono text-slate-500">{pi.poRef}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{pi.supplier}</td>
                  <td className="px-4 py-3 text-right text-emerald-700 font-semibold">{formatINR(pi.gstItc)}</td>
                  <td className="px-4 py-3 text-right font-bold">{formatINR(pi.total)}</td>
                  <td className="px-4 py-3"><StatusBadge status={pi.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {poTab === "returns" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Return #</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Item & Reason</th>
                <th className="px-4 py-3 text-right">Credit</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchaseReturns.map((pr) => (
                <tr key={pr.id}>
                  <td className="px-4 py-3 font-mono font-bold text-indigo-600">{pr.id}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{pr.supplier}</td>
                  <td className="px-4 py-3 text-slate-600">{pr.item} ({pr.date})</td>
                  <td className="px-4 py-3 text-right font-bold">{formatINR(pr.amount)}</td>
                  <td className="px-4 py-3"><StatusBadge status={pr.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {poTab === "price-history" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3 text-right">Previous Price</th>
                <th className="px-4 py-3 text-right">Latest Price</th>
                <th className="px-4 py-3">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {priceHistory.map((ph) => (
                <tr key={ph.sku}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{ph.product}</td>
                  <td className="px-4 py-3 text-slate-600">{ph.supplier}</td>
                  <td className="px-4 py-3 text-right text-slate-400">{formatINR(ph.prevPrice)}</td>
                  <td className="px-4 py-3 text-right font-bold text-indigo-700">{formatINR(ph.lastPrice)}</td>
                  <td className="px-4 py-3 text-slate-500">{ph.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <CreatePurchaseOrderModal
          products={products}
          suppliers={suppliers}
          orders={orders}
          editingPO={editingPO}
          onClose={() => {
            setModalOpen(false);
            setEditingPO(null);
          }}
          onSave={(po, isEdit) => {
            if (isEdit) {
              setOrders((prev) => prev.map((x) => (x.id === po.id ? po : x)));
              onNotify(`Updated ${po.poNo}`);
            } else {
              setOrders((prev) => [po, ...prev]);
              onNotify(`Created ${po.poNo}`);
            }
          }}
        />
      )}

      {importOpen && (
        <ImportExcelModal
          title="Import Purchase Orders from Excel/CSV"
          sampleHeaders={["PO No", "Supplier", "Items", "Amount"]}
          sampleRows={[["PO-2026-091", "Signify India Distributors", "50 pcs 18W LED", 9250]]}
          onClose={() => setImportOpen(false)}
          onImportRows={(rows) => {
            const added: PurchaseOrder[] = rows.map((r, i) => ({
              id: `po-imp-${Date.now()}-${i}`,
              poNo: r["PO No"] || `PO-IMP-${i + 1}`,
              supplier: r["Supplier"] || suppliers[0]?.name || "Supplier",
              date: "08 Dec 2026",
              itemsSummary: r["Items"] || "Imported PO items",
              amount: Number(r["Amount"] || 0),
              stage: "PO Created",
            }));
            setOrders((prev) => [...added, ...prev]);
            onNotify(`Imported ${added.length} Purchase Orders`);
          }}
        />
      )}

    </div>
  );
}

/* ==================== 8. SUPPLIERS VIEW ==================== */
export function SuppliersView({
  suppliers,
  setSuppliers,
  orders = [],
  payments = [],
  onNotify,
}: {
  suppliers: SupplierItem[];
  setSuppliers: React.Dispatch<React.SetStateAction<SupplierItem[]>>;
  orders?: PurchaseOrder[];
  payments?: PaymentEntry[];
  onNotify: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierItem | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierItem | null>(null);
  const canWrite = useCan("suppliers").canWrite;
  const [importOpen, setImportOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  const totalPayable = suppliers.reduce((a, s) => a + s.pendingPayable, 0);
  const grnPendingCount = suppliers.filter((s) => s.status === "GRN Pending").length;
  const settledCount = suppliers.filter((s) => s.status === "Settled").length;

  const filtered = suppliers.filter((s) => {
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.gstin.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Suppliers & Payables</h2>
          <p className="text-xs text-slate-500">Add, edit, delete suppliers & track GSTIN / pending balances</p>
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
                "bizniva_suppliers.csv",
                ["Name", "Phone", "GSTIN", "Category", "Pending Payable", "Status"],
                suppliers.map((s) => [s.name, s.phone, s.gstin, s.category, s.pendingPayable, s.status])
              );
              onNotify("Exported Suppliers to Excel/CSV");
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
              <Plus className="h-4 w-4" /> Add Supplier
            </button>
          )}
        </div>
      </div>

      {/* 4 Supplier KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Registered Suppliers</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{suppliers.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Verified GSTIN vendors</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total Pending Payables</p>
          <p className="mt-1 text-xl font-extrabold text-rose-600 tabular-nums">{formatINR(totalPayable)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Outstanding vendor dues</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">GRN Pending</p>
          <p className="mt-1 text-xl font-extrabold text-amber-600 tabular-nums">{grnPendingCount} Vendors</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Goods in transit</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Settled Accounts</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">{settledCount} Vendors</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Zero balance due</p>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["All", "GRN Pending", "Invoice Received", "Settled"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${statusFilter === st
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search supplier, GSTIN or category..."
            className="w-full text-xs focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 && (
        <EmptyState
          title={suppliers.length === 0 ? "No suppliers yet" : "No matching suppliers"}
          message={
            suppliers.length === 0
              ? "Add suppliers to raise purchase orders & track payables."
              : "No supplier matches your search or status filter."
          }
          actionLabel="Add Supplier"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          onReset={
            suppliers.length > 0
              ? () => {
                  setSearch("");
                  setStatusFilter("All");
                }
              : undefined
          }
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3 hover:border-indigo-200 transition">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-xs font-bold text-slate-400">
                  {s.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.image} alt={s.name} className="h-full w-full object-cover" />
                  ) : (
                    s.name.charAt(0)
                  )}
                </div>
                <div className="min-w-0">
                  <button
                    onClick={() => setSelectedSupplier(s)}
                    className="text-left text-sm font-bold text-slate-900 truncate hover:text-indigo-600 cursor-pointer"
                  >
                    {s.name}
                  </button>
                  <p className="text-[11px] text-slate-400">{s.phone}</p>
                  <p className="text-[11px] font-mono text-slate-500">GSTIN: {s.gstin}</p>
                </div>
              </div>
              <StatusBadge status={s.status} />
            </div>
            <div className="rounded-xl bg-slate-50 p-3 flex items-center justify-between text-xs">
              <span className="text-slate-500">Pending Payable</span>
              <span className={`font-extrabold tabular-nums ${s.pendingPayable > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                {formatINR(s.pendingPayable)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
              <span className="text-[11px] text-slate-500">{s.category} • {s.lastPO}</span>
              {canWrite ? (
              <div className="inline-flex items-center gap-1">
                {s.pendingPayable > 0 && (
                  <button
                    onClick={() => {
                      setSuppliers((prev) =>
                        prev.map((x) =>
                          x.id === s.id ? { ...x, pendingPayable: 0, status: "Settled" } : x
                        )
                      );
                      onNotify(`Settled ${formatINR(s.pendingPayable)} for ${s.name}`);
                    }}
                    className="inline-flex items-center gap-0.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    title="Pay & Settle"
                  >
                    <IndianRupee className="h-3 w-3" /> Pay
                  </button>
                )}
                <button
                  onClick={() => {
                    setEditing(s);
                    setModalOpen(true);
                  }}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => {
                    setSuppliers((prev) => prev.filter((x) => x.id !== s.id));
                    onNotify(`Deleted supplier ${s.name}`);
                  }}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              ) : (
                <span className="text-[11px] font-semibold text-slate-400">View only</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Suppliers Payable Ledger Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Supplier Ledger & Balances</h3>
          <span className="text-[11px] text-slate-400">{filtered.length} suppliers</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">GSTIN</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Last PO</th>
                <th className="px-4 py-3 text-right">Pending Payable</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{s.name}</td>
                  <td className="px-4 py-3 font-mono text-slate-500">{s.gstin}</td>
                  <td className="px-4 py-3 text-slate-600">{s.category}</td>
                  <td className="px-4 py-3 font-mono text-indigo-600">{s.lastPO}</td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums">{formatINR(s.pendingPayable)}</td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <CrudModal
          title={editing ? `Edit ${editing.name}` : "Add New Supplier"}
          fields={[
            { key: "name", label: "Supplier Name", required: true },
            { key: "phone", label: "Phone", required: true, placeholder: "+91 98..." },
            { key: "gstin", label: "GSTIN", placeholder: "27AAA..." },
            {
              key: "category",
              label: "Category",
              type: "combobox",
              required: true,
              options: mergeOptions(SUPPLIER_CATEGORIES, pluck(suppliers, "category")),
              placeholder: "Pick or add a category…",
              hint: "Choose an existing supplier category or type a new one.",
            },
            { key: "pendingPayable", label: "Pending Payable (₹)", type: "number" },
            { key: "status", label: "Status", type: "select", options: ["Settled", "GRN Pending", "Invoice Received"] },
            { key: "image", label: "Supplier Logo", type: "image" },
          ]}
          initialValues={editing ? (editing as unknown as Record<string, FieldValue>) : {}}
          onClose={() => setModalOpen(false)}
          onSubmit={(vals) => {
            if (editing) {
              setSuppliers((prev) =>
                prev.map((x) => (x.id === editing.id ? { ...x, ...(vals as Partial<SupplierItem>) } : x))
              );
              onNotify(`Updated ${vals.name}`);
            } else {
              const created: SupplierItem = {
                id: `sup-${Date.now()}`,
                name: String(vals.name),
                phone: String(vals.phone),
                gstin: String(vals.gstin || "Unregistered"),
                category: String(vals.category || "General"),
                pendingPayable: Number(vals.pendingPayable || 0),
                lastPO: "—",
                status: (vals.status as SupplierItem["status"]) || "Settled",
                image: typeof vals.image === "string" ? vals.image : undefined,
              };
              setSuppliers((prev) => [created, ...prev]);
              onNotify(`Added supplier ${created.name}`);
            }
          }}
        />
      )}

      {importOpen && (
        <ImportExcelModal
          title="Import Suppliers from Excel/CSV"
          sampleHeaders={["Name", "Phone", "GSTIN", "Category", "Pending Payable"]}
          sampleRows={[["Havells Regional Hub", "+91 98111 22334", "27AAACH1102K1Z1", "Switchgear", 0]]}
          onClose={() => setImportOpen(false)}
          onImportRows={(rows) => {
            const added: SupplierItem[] = rows.map((r, i) => ({
              id: `sup-imp-${Date.now()}-${i}`,
              name: r["Name"] || "Imported Supplier",
              phone: r["Phone"] || "",
              gstin: r["GSTIN"] || "",
              category: r["Category"] || "General",
              pendingPayable: Number(r["Pending Payable"] || 0),
              lastPO: "—",
              status: "Settled",
            }));
            setSuppliers((prev) => [...added, ...prev]);
            onNotify(`Imported ${added.length} suppliers`);
          }}
        />
      )}

      {selectedSupplier && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md h-full bg-white shadow-2xl p-6 flex flex-col overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-slate-100 text-slate-500 text-base font-bold flex items-center justify-center">
                  {selectedSupplier.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={selectedSupplier.image} alt={selectedSupplier.name} className="h-full w-full object-cover" />
                  ) : (
                    selectedSupplier.name.charAt(0)
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 truncate">{selectedSupplier.name}</h3>
                  <p className="text-xs text-slate-500">
                    {selectedSupplier.phone} • {selectedSupplier.category}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">GSTIN: {selectedSupplier.gstin}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSupplier(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {(() => {
              const supOrders = orders.filter((o) => o.supplier === selectedSupplier.name);
              const supPayments = payments.filter(
                (p) => p.party === selectedSupplier.name && p.type === "Payment (Out)"
              );
              const purchased = supOrders.reduce((a, o) => a + o.amount, 0);
              const paidOut = supPayments.reduce((a, p) => a + p.amount, 0);
              return (
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-rose-50 p-3">
                      <span className="text-rose-600">Pending Payable</span>
                      <p className="font-extrabold text-rose-700 mt-0.5">{formatINR(selectedSupplier.pendingPayable)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <span className="text-slate-400">Total Purchased</span>
                      <p className="font-extrabold text-slate-900 mt-0.5">{formatINR(purchased)}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2 text-[11px] font-bold text-slate-600">
                      <span>Purchase Orders ({supOrders.length})</span>
                      <span>{formatINR(purchased)}</span>
                    </div>
                    <div className="max-h-48 divide-y divide-slate-100 overflow-y-auto">
                      {supOrders.length === 0 ? (
                        <p className="px-3.5 py-3 text-[11px] text-slate-400">No purchase orders yet.</p>
                      ) : (
                        supOrders.map((o) => (
                          <div key={o.id} className="flex items-center justify-between px-3.5 py-2 text-[11px]">
                            <div className="min-w-0 pr-2">
                              <p className="font-semibold text-slate-800">{o.poNo}</p>
                              <p className="truncate text-slate-400">{o.date} • {o.itemsSummary}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-bold text-slate-900">{formatINR(o.amount)}</p>
                              <StatusBadge status={o.stage} />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2 text-[11px] font-bold text-slate-600">
                      <span>Payments Made ({supPayments.length})</span>
                      <span>{formatINR(paidOut)}</span>
                    </div>
                    <div className="max-h-32 divide-y divide-slate-100 overflow-y-auto">
                      {supPayments.length === 0 ? (
                        <p className="px-3.5 py-3 text-[11px] text-slate-400">No payments recorded.</p>
                      ) : (
                        supPayments.map((p) => (
                          <div key={p.id} className="flex items-center justify-between px-3.5 py-2 text-[11px]">
                            <div>
                              <p className="font-semibold text-slate-800">{p.refNo}</p>
                              <p className="text-slate-400">{p.date} • {p.mode}</p>
                            </div>
                            <p className="font-bold text-rose-600">{formatINR(p.amount)}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            <button
              onClick={() => setSelectedSupplier(null)}
              className="mt-auto w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Close Supplier Profile
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

/* ==================== 9. CUSTOMERS CRM VIEW + DETAIL DRAWER ==================== */
export function CustomersView({
  customers,
  setCustomers,
  invoices = [],
  payments = [],
  onNotify,
}: {
  customers: CustomerItem[];
  setCustomers: React.Dispatch<React.SetStateAction<CustomerItem[]>>;
  invoices?: InvoiceItem[];
  payments?: PaymentEntry[];
  onNotify: (msg: string) => void;
}) {
  const [reminded, setReminded] = useState<string[]>([]);
  const [groupFilter, setGroupFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerItem | null>(null);
  const canWrite = useCan("customers").canWrite;
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const totalSales = customers.reduce((a, c) => a + c.totalSales, 0);
  const totalDue = customers.reduce((a, c) => a + c.outstanding, 0);
  const dueCount = customers.filter((c) => c.outstanding > 0).length;

  const filtered = customers.filter((c) => {
    const matchGroup =
      groupFilter === "All"
        ? true
        : groupFilter === "With Due"
          ? c.outstanding > 0
          : c.group === groupFilter;
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase()) ||
      c.gstin.toLowerCase().includes(search.toLowerCase());
    return matchGroup && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Customers & CRM Ledger</h2>
          <p className="text-xs text-slate-500">
            Click any customer for CRM history, credit utilization & notes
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
                "bizniva_customers.csv",
                ["Name", "Phone", "Email", "GSTIN", "Group", "City", "Credit Limit", "Outstanding"],
                customers.map((c) => [c.name, c.phone, c.email, c.gstin, c.group, c.city, c.creditLimit, c.outstanding])
              );
              onNotify(`Exported ${customers.length} customers to Excel`);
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
              <Plus className="h-4 w-4" /> Add Customer
            </button>
          )}
        </div>
      </div>

      {/* 4 CRM KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total Customers</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{customers.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Wholesale, Retail & VIP</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Lifetime Customer Sales</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-700 tabular-nums">{formatINR(totalSales)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Cumulative B2B + Retail</p>
        </div>
        <div
          onClick={() => setGroupFilter("With Due")}
          className="rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-2xs cursor-pointer hover:border-rose-300 transition"
        >
          <p className="text-[11px] font-medium text-slate-500">Total Receivables Due</p>
          <p className="mt-1 text-xl font-extrabold text-rose-600 tabular-nums">{formatINR(totalDue)}</p>
          <p className="text-[11px] text-rose-500 font-semibold mt-0.5">{dueCount} parties pending →</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Follow-Up Reminders</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{reminded.length} Sent</p>
          <p className="text-[11px] text-slate-400 mt-0.5">WhatsApp & Email active</p>
        </div>
      </div>

      {/* Group Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["All", "Wholesale", "Retail", "VIP", "With Due"].map((grp) => (
            <button
              key={grp}
              onClick={() => setGroupFilter(grp)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${groupFilter === grp
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {grp}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone or GSTIN..."
            className="w-full text-xs focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">GSTIN & Group</th>
                <th className="px-4 py-3 text-right">Lifetime Sales</th>
                <th className="px-4 py-3 text-right">Credit Limit</th>
                <th className="px-4 py-3 text-right">Outstanding</th>
                <th className="px-4 py-3 text-right">Reminder & Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4">
                    <EmptyState
                      title={customers.length === 0 ? "No customers yet" : "No matching customers"}
                      message={
                        customers.length === 0
                          ? "Add your first customer to start billing, track dues & send reminders."
                          : "No customer matches your search or group filter."
                      }
                      actionLabel="Add Customer"
                      onAction={() => {
                        setEditing(null);
                        setModalOpen(true);
                      }}
                      onReset={
                        customers.length > 0
                          ? () => {
                              setSearch("");
                              setGroupFilter("All");
                            }
                          : undefined
                      }
                    />
                  </td>
                </tr>
              )}
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => setSelectedCustomer(c)}
                      className="flex items-center gap-2.5 text-left group cursor-pointer"
                    >
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold flex items-center justify-center">
                        {c.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                        ) : (
                          c.name.charAt(0)
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 group-hover:text-indigo-600 underline decoration-dotted">
                          {c.name}
                        </p>
                        <p className="text-[11px] text-slate-400">{c.phone} • {c.city}</p>
                      </div>
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-slate-600">{c.gstin}</p>
                    <span className="inline-block rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                      {c.group}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-800 tabular-nums">
                    {formatINR(c.totalSales)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-500 tabular-nums">{formatINR(c.creditLimit)}</td>
                  <td className="px-4 py-3.5 text-right font-extrabold text-rose-600">
                    {c.outstanding > 0 ? formatINR(c.outstanding) : "—"}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {canWrite ? (
                    <div className="inline-flex items-center gap-1.5">
                      {c.outstanding > 0 &&
                        (reminded.includes(c.id) ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 mr-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Sent
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setReminded((p) => [...p, c.id]);
                              onNotify(`WhatsApp reminder queued for ${c.name}`);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            <Send className="h-3 w-3" /> Remind
                          </button>
                        ))}
                      <button
                        onClick={() => {
                          setEditing(c);
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setCustomers((prev) => prev.filter((x) => x.id !== c.id));
                          onNotify(`Deleted customer ${c.name}`);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <CrudModal
          title={editing ? `Edit ${editing.name}` : "Add New Customer"}
          fields={[
            { key: "name", label: "Customer / Business Name", required: true },
            { key: "phone", label: "Mobile Number", required: true },
            { key: "email", label: "Email" },
            { key: "gstin", label: "GSTIN (optional)" },
            {
              key: "group",
              label: "Customer Group",
              type: "combobox",
              options: mergeOptions(CUSTOMER_GROUPS, pluck(customers, "group")),
              placeholder: "Pick or add a group…",
              hint: "Pick an existing group or type a new one (e.g. Corporate).",
            },
            {
              key: "city",
              label: "City",
              type: "combobox",
              required: true,
              options: mergeOptions([], pluck(customers, "city")),
              placeholder: "Pick or type a city…",
            },
            { key: "creditLimit", label: "Credit Limit (₹)", type: "number" },
            { key: "outstanding", label: "Opening / Outstanding (₹)", type: "number" },
            { key: "image", label: "Photo / Company Logo", type: "image" },
            {
              key: "tags",
              label: "CRM Tags",
              type: "tags",
              placeholder: "VIP, Follow-up, Credit-risk…",
            },
            { key: "notes", label: "CRM Notes", type: "textarea" },
          ]}
          initialValues={
            editing
              ? (editing as unknown as Record<string, FieldValue>)
              : { creditLimit: 50000 }
          }
          onClose={() => setModalOpen(false)}
          onSubmit={(vals) => {
            if (editing) {
              setCustomers((prev) =>
                prev.map((x) => (x.id === editing.id ? { ...x, ...(vals as Partial<CustomerItem>) } : x))
              );
              onNotify(`Updated ${vals.name}`);
            } else {
              const created: CustomerItem = {
                id: `cus-${Date.now()}`,
                name: String(vals.name),
                phone: String(vals.phone),
                email: String(vals.email || ""),
                gstin: String(vals.gstin || "Unregistered"),
                group: (vals.group as CustomerItem["group"]) || "Retail",
                city: String(vals.city || "Pune"),
                totalSales: 0,
                outstanding: Number(vals.outstanding || 0),
                creditLimit: Number(vals.creditLimit || 50000),
                notes: String(vals.notes || ""),
                image: typeof vals.image === "string" ? vals.image : undefined,
                tags: Array.isArray(vals.tags) ? (vals.tags as string[]) : [],
              };
              setCustomers((prev) => [created, ...prev]);
              onNotify(`Added customer ${created.name}`);
            }
          }}
        />
      )}

      {importOpen && (
        <ImportExcelModal
          title="Import Customers from Excel/CSV"
          sampleHeaders={["Name", "Phone", "City", "GSTIN", "Group", "Credit Limit"]}
          sampleRows={[["Vikas Traders", "+91 98234 55667", "Pune", "27AABCV1122K1Z3", "Wholesale", 75000]]}
          onClose={() => setImportOpen(false)}
          onImportRows={(rows) => {
            const added: CustomerItem[] = rows.map((r, i) => ({
              id: `cus-imp-${Date.now()}-${i}`,
              name: r["Name"] || "Imported Customer",
              phone: r["Phone"] || "",
              email: "",
              gstin: r["GSTIN"] || "Unregistered",
              group: (r["Group"] as CustomerItem["group"]) || "Retail",
              city: r["City"] || "India",
              totalSales: 0,
              outstanding: 0,
              creditLimit: Number(r["Credit Limit"] || 50000),
              notes: "Imported via Excel",
            }));
            setCustomers((prev) => [...added, ...prev]);
            onNotify(`Imported ${added.length} customers`);
          }}
        />
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md h-full bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-indigo-50 text-indigo-600 text-base font-bold flex items-center justify-center">
                    {selectedCustomer.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={selectedCustomer.image} alt={selectedCustomer.name} className="h-full w-full object-cover" />
                    ) : (
                      selectedCustomer.name.charAt(0)
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 truncate">{selectedCustomer.name}</h3>
                    <p className="text-xs text-slate-500">
                      {selectedCustomer.phone} • {selectedCustomer.city} • {selectedCustomer.group}
                    </p>
                    {selectedCustomer.tags && selectedCustomer.tags.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {selectedCustomer.tags.map((t) => (
                          <span key={t} className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400">Lifetime Sales</span>
                  <p className="font-extrabold text-slate-900 mt-0.5">{formatINR(selectedCustomer.totalSales)}</p>
                </div>
                <div className="rounded-xl bg-rose-50 p-3">
                  <span className="text-rose-600">Outstanding</span>
                  <p className="font-extrabold text-rose-700 mt-0.5">{formatINR(selectedCustomer.outstanding)}</p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Credit Limit Utilization</span>
                  <span className="font-bold">
                    {Math.round((selectedCustomer.outstanding / Math.max(1, selectedCustomer.creditLimit)) * 100)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((selectedCustomer.outstanding / Math.max(1, selectedCustomer.creditLimit)) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>
              {/* Transaction history */}
              {(() => {
                const custInvoices = invoices.filter((i) => i.customer === selectedCustomer.name);
                const custPayments = payments.filter((p) => p.party === selectedCustomer.name);
                return (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2 text-[11px] font-bold text-slate-600">
                        <span>Invoices ({custInvoices.length})</span>
                        <span>{formatINR(custInvoices.reduce((a, i) => a + i.total, 0))}</span>
                      </div>
                      <div className="max-h-40 divide-y divide-slate-100 overflow-y-auto">
                        {custInvoices.length === 0 ? (
                          <p className="px-3.5 py-3 text-[11px] text-slate-400">No invoices yet.</p>
                        ) : (
                          custInvoices.slice(0, 20).map((i) => (
                            <div key={i.id} className="flex items-center justify-between px-3.5 py-2 text-[11px]">
                              <div>
                                <p className="font-semibold text-slate-800">{i.invoiceNo}</p>
                                <p className="text-slate-400">{i.date}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-slate-900">{formatINR(i.total)}</p>
                                <StatusBadge status={i.status} />
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2 text-[11px] font-bold text-slate-600">
                        <span>Payments ({custPayments.length})</span>
                        <span>{formatINR(custPayments.reduce((a, p) => a + p.amount, 0))}</span>
                      </div>
                      <div className="max-h-32 divide-y divide-slate-100 overflow-y-auto">
                        {custPayments.length === 0 ? (
                          <p className="px-3.5 py-3 text-[11px] text-slate-400">No payments recorded.</p>
                        ) : (
                          custPayments.slice(0, 20).map((p) => (
                            <div key={p.id} className="flex items-center justify-between px-3.5 py-2 text-[11px]">
                              <div>
                                <p className="font-semibold text-slate-800">{p.refNo}</p>
                                <p className="text-slate-400">{p.date} • {p.mode}</p>
                              </div>
                              <p className="font-bold text-emerald-700">{formatINR(p.amount)}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs">
                <p className="font-bold text-amber-900">CRM Notes & Follow-up</p>
                <p className="text-amber-800 mt-1">{selectedCustomer.notes || "No notes added yet."}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedCustomer(null)}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Close Customer Profile
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

/* ==================== 10. EXPENSES & BASIC P&L VIEW ==================== */
export function ExpensesView({
  expenses,
  setExpenses,
  onNotify,
}: {
  expenses: ExpenseItem[];
  setExpenses: React.Dispatch<React.SetStateAction<ExpenseItem[]>>;
  onNotify: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseItem | null>(null);
  const canWrite = useCan("expenses").canWrite;
  const [importOpen, setImportOpen] = useState(false);
  const [catFilter, setCatFilter] = useState("All");
  const [search, setSearch] = useState("");
  const totalExp = expenses.reduce((a, e) => a + e.amount, 0);

  const filtered = expenses.filter((e) => {
    const matchCat =
      catFilter === "All"
        ? true
        : catFilter === "Recurring"
          ? e.recurring
          : e.category === catFilter;
    const matchSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const categoryTotals = ["Rent & Utilities", "Logistics", "Office & Misc", "Salaries"].map((cat) => {
    const amt = expenses.filter((e) => e.category === cat).reduce((a, e) => a + e.amount, 0);
    const pct = totalExp > 0 ? Math.round((amt / totalExp) * 100) : 0;
    return { cat, amt, pct };
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Expenses & Operational P&L</h2>
          <p className="text-xs text-slate-500">
            Total This Month: <strong className="text-rose-600">{formatINR(totalExp)}</strong>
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
                "bizniva_expenses.csv",
                ["Title", "Category", "Date", "Mode", "Amount", "Recurring"],
                filtered.map((e) => [e.title, e.category, e.date, e.mode, e.amount, e.recurring])
              );
              onNotify(`Exported ${filtered.length} expenses to Excel`);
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
              <Plus className="h-4 w-4" /> Add Expense
            </button>
          )}
        </div>
      </div>

      {/* Basic P&L Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] text-slate-500">Monthly Sales (MTD)</p>
          <p className="text-lg font-extrabold text-slate-900 mt-0.5">₹3,21,600</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] text-slate-500">Est. Gross Profit</p>
          <p className="text-lg font-extrabold text-emerald-600 mt-0.5">₹68,420</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] text-slate-500">Operating Expenses</p>
          <p className="text-lg font-extrabold text-rose-600 mt-0.5">{formatINR(totalExp)}</p>
        </div>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
          <p className="text-[11px] font-semibold text-indigo-700">Est. Net Profit (P&L)</p>
          <p className="text-lg font-extrabold text-indigo-900 mt-0.5">{formatINR(68420 - totalExp)}</p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Expense Breakdown by Category</h3>
          <span className="text-xs font-semibold text-slate-500">Total: {formatINR(totalExp)}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categoryTotals.map((ct) => (
            <div key={ct.cat} className="rounded-xl bg-slate-50 p-3 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">{ct.cat}</span>
                <span className="font-bold text-slate-900">{ct.pct}%</span>
              </div>
              <p className="text-sm font-extrabold text-slate-900 tabular-nums">{formatINR(ct.amt)}</p>
              <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-indigo-600" style={{ width: `${ct.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["All", "Rent & Utilities", "Logistics", "Office & Misc", "Salaries", "Recurring"].map((c) => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${catFilter === c
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expense title..."
            className="w-full text-xs focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 && (
        <EmptyState
          title={expenses.length === 0 ? "No expenses logged" : "No matching expenses"}
          message={
            expenses.length === 0
              ? "Record daily & recurring expenses (with bill photos) to track your P&L."
              : "No expense matches your search or category filter."
          }
          actionLabel="Add Expense"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          onReset={
            expenses.length > 0
              ? () => {
                  setSearch("");
                  setCatFilter("All");
                }
              : undefined
          }
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((e) => (
          <div
            key={e.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between shadow-2xs hover:border-indigo-200 transition"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-slate-900">{e.title}</p>
                {e.recurring && (
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                    Recurring
                  </span>
                )}
                {e.attachment ? (
                  <AttachmentThumb src={e.attachment} label="Bill" title={e.title} />
                ) : (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                    No bill
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {e.category} • {e.date} • {e.mode}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-extrabold text-slate-900">{formatINR(e.amount)}</span>
              {canWrite && (
                <div className="inline-flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditing(e);
                      setModalOpen(true);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setExpenses((prev) => prev.filter((x) => x.id !== e.id));
                      onNotify(`Deleted expense ${e.title}`);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <CrudModal
          title={editing ? "Edit Expense" : "Add Daily / Recurring Expense"}
          fields={[
            { key: "title", label: "Expense Title", required: true },
            {
              key: "category",
              label: "Category",
              type: "combobox",
              options: mergeOptions(EXPENSE_CATEGORIES, pluck(expenses, "category")),
              placeholder: "Pick or add a category…",
              hint: "Pick an existing head or type a new expense category.",
            },
            {
              key: "mode",
              label: "Payment Mode",
              type: "combobox",
              options: mergeOptions(PAYMENT_MODES, pluck(expenses, "mode")),
              placeholder: "Pick or add a mode…",
            },
            { key: "amount", label: "Amount (₹)", type: "number", required: true },
            {
              key: "attachment",
              label: "Bill / Receipt Photo",
              type: "image",
              hint: "Attach the scanned bill for your records & audit.",
            },
            { key: "recurring", label: "Monthly Recurring Expense", type: "checkbox" },
          ]}
          initialValues={
            editing
              ? (editing as unknown as Record<string, FieldValue>)
              : { recurring: false }
          }
          onClose={() => setModalOpen(false)}
          onSubmit={(vals) => {
            if (editing) {
              setExpenses((prev) =>
                prev.map((x) => (x.id === editing.id ? { ...x, ...(vals as Partial<ExpenseItem>) } : x))
              );
              onNotify("Expense updated");
            } else {
              const created: ExpenseItem = {
                id: `exp-${Date.now()}`,
                title: String(vals.title),
                category: vals.category as ExpenseItem["category"],
                date: "08 Dec 2026",
                mode: vals.mode as ExpenseItem["mode"],
                amount: Number(vals.amount),
                recurring: Boolean(vals.recurring),
                attachment: typeof vals.attachment === "string" ? vals.attachment : undefined,
              };
              setExpenses((prev) => [created, ...prev]);
              onNotify(`Added expense ${created.title}`);
            }
          }}
        />
      )}

      {importOpen && (
        <ImportExcelModal
          title="Import Expenses from Excel/CSV"
          sampleHeaders={["Title", "Category", "Mode", "Amount"]}
          sampleRows={[["Courier & Freight", "Logistics", "UPI", 890]]}
          onClose={() => setImportOpen(false)}
          onImportRows={(rows) => {
            const added: ExpenseItem[] = rows.map((r, i) => ({
              id: `exp-imp-${Date.now()}-${i}`,
              title: r["Title"] || "Imported Expense",
              category: (r["Category"] as ExpenseItem["category"]) || "Office & Misc",
              date: "08 Dec 2026",
              mode: (r["Mode"] as ExpenseItem["mode"]) || "UPI",
              amount: Number(r["Amount"] || 0),
              recurring: false,
            }));
            setExpenses((prev) => [...added, ...prev]);
            onNotify(`Imported ${added.length} expenses`);
          }}
        />
      )}

    </div>
  );
}

/* ==================== 11. PAYMENTS & CASHBOOK VIEW ==================== */
export function PaymentsView({
  payments,
  setPayments,
  customers = [],
  suppliers = [],
  onNotify,
}: {
  payments: PaymentEntry[];
  setPayments: React.Dispatch<React.SetStateAction<PaymentEntry[]>>;
  customers?: CustomerItem[];
  suppliers?: SupplierItem[];
  onNotify: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PaymentEntry | null>(null);
  const canWrite = useCan("payments").canWrite;
  const [typeFilter, setTypeFilter] = useState("All");
  const [modeFilter, setModeFilter] = useState("All Modes");
  const [search, setSearch] = useState("");

  const totalIn = payments
    .filter((p) => p.type === "Receipt (In)")
    .reduce((a, p) => a + p.amount, 0);
  const totalOut = payments
    .filter((p) => p.type === "Payment (Out)")
    .reduce((a, p) => a + p.amount, 0);
  const netFlow = totalIn - totalOut;

  const filtered = payments.filter((p) => {
    const matchType = typeFilter === "All" || p.type === typeFilter;
    const matchMode = modeFilter === "All Modes" || p.mode === modeFilter;
    const matchSearch =
      p.party.toLowerCase().includes(search.toLowerCase()) ||
      p.refNo.toLowerCase().includes(search.toLowerCase()) ||
      p.linkedDoc.toLowerCase().includes(search.toLowerCase());
    return matchType && matchMode && matchSearch;
  });

  const accounts = [
    { name: "HDFC Current A/c (•••• 4821)", type: "Bank Account", balance: 412800 },
    { name: "Pune Main Cash Counter", type: "Cash-in-Hand", balance: 48200 },
    { name: "Bizniva UPI Merchant Wallet", type: "UPI Settlement", balance: 24200 },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Payments, Receipts & Cashbook</h2>
          <p className="text-xs text-slate-500">
            Track UPI, Bank Transfer & Cash receipts/payouts across linked accounts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              exportToExcelCsv(
                "bizniva_cashbook_payments.csv",
                ["Ref No", "Party", "Type", "Mode", "Account", "Date", "Amount", "Linked Doc"],
                filtered.map((p) => [p.refNo, p.party, p.type, p.mode, p.account, p.date, p.amount, p.linkedDoc])
              );
              onNotify(`Exported ${filtered.length} cashbook entries to Excel`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" /> Export Cashbook
          </button>
          {canWrite && (
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Record Payment / Receipt
          </button>
          )}
        </div>
      </div>

      {/* 4 Cashbook KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total Receipts (In)</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">{formatINR(totalIn)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Customer collections</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total Payouts (Out)</p>
          <p className="mt-1 text-xl font-extrabold text-rose-600 tabular-nums">{formatINR(totalOut)}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Supplier & vendor payouts</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Net Cashflow</p>
          <p className={`mt-1 text-xl font-extrabold tabular-nums ${netFlow >= 0 ? "text-indigo-700" : "text-rose-600"}`}>
            {formatINR(netFlow)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Receipts minus payouts</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total Cash & Bank</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">₹4,85,200</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Across 3 active accounts</p>
        </div>
      </div>

      {/* Cash & Bank Accounts Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {accounts.map((acc) => (
          <div key={acc.name} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">{acc.name}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{acc.type}</p>
            </div>
            <span className="text-sm font-extrabold text-indigo-700 tabular-nums">{formatINR(acc.balance)}</span>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", "Receipt (In)", "Payment (Out)"].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${typeFilter === t
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              {t}
            </button>
          ))}
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="ml-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            {mergeOptions(["All Modes"], PAYMENT_MODES, pluck(payments, "mode")).map(
              (m) => (
                <option key={m}>{m}</option>
              )
            )}
          </select>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search party, ref # or doc..."
            className="w-full text-xs focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Ref #</th>
                <th className="px-4 py-3">Party</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Mode / Account</th>
                <th className="px-4 py-3">Linked Doc</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-4">
                    <EmptyState
                      title={payments.length === 0 ? "No payments recorded" : "No matching entries"}
                      message={
                        payments.length === 0
                          ? "Record receipts & payments (with proof) to maintain your cashbook."
                          : "No entry matches your search or filters."
                      }
                      actionLabel="Record Entry"
                      onAction={() => {
                        setEditing(null);
                        setModalOpen(true);
                      }}
                      onReset={
                        payments.length > 0
                          ? () => {
                              setSearch("");
                              setTypeFilter("All");
                              setModeFilter("All Modes");
                            }
                          : undefined
                      }
                    />
                  </td>
                </tr>
              )}
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5 font-mono font-semibold text-indigo-600">
                    {p.refNo}
                    <span className="block text-[10px] text-slate-400 font-sans">{p.date}</span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">{p.party}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${p.type === "Receipt (In)"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                        }`}
                    >
                      {p.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{p.mode} • {p.account}</td>
                  <td className="px-4 py-3.5 font-mono text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span>{p.linkedDoc}</span>
                      {p.attachment && (
                        <AttachmentThumb src={p.attachment} label="Proof" title={p.refNo} />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-extrabold text-slate-900 tabular-nums">{formatINR(p.amount)}</td>
                  <td className="px-4 py-3.5 text-right">
                    {canWrite ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditing(p);
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setPayments((prev) => prev.filter((x) => x.id !== p.id));
                          onNotify(`Deleted ${p.refNo}`);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <CrudModal
          title={editing ? `Edit ${editing.refNo}` : "Record Payment / Receipt Entry"}
          fields={[
            {
              key: "party",
              label: "Customer / Supplier Name",
              type: "combobox",
              required: true,
              options: mergeOptions(
                [],
                pluck(customers, "name"),
                pluck(suppliers, "name"),
                pluck(payments, "party")
              ),
              placeholder: "Pick a party or type a new one…",
              hint: "Lists all customers & suppliers — or type a brand-new party.",
            },
            { key: "type", label: "Entry Type", type: "select", options: ["Receipt (In)", "Payment (Out)"] },
            {
              key: "mode",
              label: "Mode",
              type: "combobox",
              options: mergeOptions(PAYMENT_MODES, pluck(payments, "mode")),
              placeholder: "Pick or add a mode…",
            },
            {
              key: "account",
              label: "Account",
              type: "combobox",
              options: mergeOptions(BANK_ACCOUNTS, pluck(payments, "account")),
              placeholder: "Pick or add an account…",
            },
            { key: "amount", label: "Amount (₹)", type: "number", required: true },
            { key: "linkedDoc", label: "Linked Invoice / PO #", placeholder: "BNV/26-27/0417" },
            {
              key: "attachment",
              label: "Payment Proof",
              type: "image",
              hint: "UPI screenshot / cheque / receipt.",
            },
          ]}
          initialValues={editing ? (editing as unknown as Record<string, FieldValue>) : {}}
          onClose={() => setModalOpen(false)}
          onSubmit={(vals) => {
            if (editing) {
              setPayments((prev) =>
                prev.map((x) => (x.id === editing.id ? { ...x, ...(vals as Partial<PaymentEntry>) } : x))
              );
              onNotify(`Updated ${editing.refNo}`);
            } else {
              const entry: PaymentEntry = {
                id: `pay-${Date.now()}`,
                refNo: `${vals.type === "Receipt (In)" ? "RCPT" : "PAY"}-2026-${Math.floor(302 + Math.random() * 90)}`,
                party: String(vals.party),
                type: vals.type as PaymentEntry["type"],
                mode: vals.mode as PaymentEntry["mode"],
                account: String(vals.account),
                date: "08 Dec 2026",
                amount: Number(vals.amount),
                linkedDoc: String(vals.linkedDoc || "On-Account"),
                attachment: typeof vals.attachment === "string" ? vals.attachment : undefined,
              };
              setPayments((prev) => [entry, ...prev]);
              onNotify(`Recorded ${entry.refNo}`);
            }
          }}
        />
      )}

    </div>
  );
}

/* ==================== 12. REPORTS VIEW (INTERACTIVE PREVIEW + EXCEL/PDF EXPORT) ==================== */
export function ReportsView({
  invoices = [],
  products = [],
  customers = [],
  expenses = [],
  purchaseOrders = [],
  onNotify,
}: {
  invoices?: InvoiceItem[];
  products?: ProductItem[];
  customers?: CustomerItem[];
  expenses?: ExpenseItem[];
  purchaseOrders?: PurchaseOrder[];
  onNotify: (msg: string) => void;
}) {
  const [period, setPeriod] = useState("This Month (Dec 2026)");
  const [branchFilter, setBranchFilter] = useState("All Branches");
  const [catFilter, setCatFilter] = useState("All");
  const [previewReport, setPreviewReport] = useState<{
    title: string;
    tag: string;
    metric: string;
  } | null>(null);

  // ---- Live analytics computed from the current (persisted) data ----
  const activeInvoices = invoices.filter((i) => i.status !== "Cancelled");
  const totalSales = activeInvoices.reduce((a, i) => a + i.total, 0);
  const taxableSales = activeInvoices.reduce((a, i) => a + i.subtotal, 0);
  const outputGst = activeInvoices.reduce((a, i) => a + i.tax, 0);
  const collected = activeInvoices.reduce((a, i) => a + i.paid, 0);
  const receivables = Math.max(0, totalSales - collected);
  const overdueDue = activeInvoices
    .filter((i) => i.status === "Overdue")
    .reduce((a, i) => a + Math.max(0, i.total - i.paid), 0);
  const currentDue = Math.max(0, receivables - overdueDue);

  const physical = products.filter((p) => p.itemType === "Product");
  const inventoryValuation = physical.reduce((a, p) => a + p.purchasePrice * p.stock, 0);
  const totalUnits = physical.reduce((a, p) => a + p.stock, 0);

  // ---- Product-wise sales (from invoice line items) ----
  const productSales = (() => {
    const map = new Map<string, { name: string; qty: number; revenue: number; tax: number }>();
    activeInvoices.forEach((i) =>
      i.items?.forEach((it) => {
        const cur = map.get(it.productId) || { name: it.name, qty: 0, revenue: 0, tax: 0 };
        map.set(it.productId, {
          name: it.name,
          qty: cur.qty + it.qty,
          revenue: cur.revenue + it.taxable,
          tax: cur.tax + it.taxAmount,
        });
      })
    );
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  })();

  // ---- Customer-wise sales ----
  const customerSales = (() => {
    const map = new Map<string, { name: string; count: number; total: number; paid: number }>();
    activeInvoices.forEach((i) => {
      const cur = map.get(i.customer) || { name: i.customer, count: 0, total: 0, paid: 0 };
      map.set(i.customer, {
        name: i.customer,
        count: cur.count + 1,
        total: cur.total + i.total,
        paid: cur.paid + i.paid,
      });
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total).slice(0, 10);
  })();

  // ---- GSTR-1 style HSN-wise outward supply summary ----
  const hsnSummary = (() => {
    const map = new Map<
      string,
      { hsn: string; rate: number; qty: number; taxable: number; tax: number }
    >();
    activeInvoices.forEach((i) =>
      i.items?.forEach((it) => {
        const key = `${it.hsn}-${it.gstRate}`;
        const cur = map.get(key) || {
          hsn: it.hsn,
          rate: it.gstRate,
          qty: 0,
          taxable: 0,
          tax: 0,
        };
        map.set(key, {
          hsn: it.hsn,
          rate: it.gstRate,
          qty: cur.qty + it.qty,
          taxable: cur.taxable + it.taxable,
          tax: cur.tax + it.taxAmount,
        });
      })
    );
    return Array.from(map.values()).sort((a, b) => b.taxable - a.taxable);
  })();
  const hsnTotals = hsnSummary.reduce(
    (a, h) => ({ taxable: a.taxable + h.taxable, tax: a.tax + h.tax }),
    { taxable: 0, tax: 0 }
  );

  const avgMarginPct =
    physical.length > 0
      ? physical.reduce(
          (a, p) =>
            a +
            (p.sellingPrice > 0 && p.purchasePrice > 0
              ? (p.sellingPrice - p.purchasePrice) / p.sellingPrice
              : 0),
          0
        ) / physical.length
      : 0;

  const expensesTotal = expenses.reduce((a, e) => a + e.amount, 0);
  const purchasesTotal = purchaseOrders.reduce((a, o) => a + o.amount, 0);
  const inputGstItc = Math.round((purchasesTotal - purchasesTotal / 1.18) * 100) / 100;
  const netGstPayable = Math.max(0, outputGst - inputGstItc);

  const grossProfit = Math.round(taxableSales * avgMarginPct);
  const netProfit = grossProfit - expensesTotal;

  const topCustomers = [...customers]
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5);
  const maxCustomerSales = topCustomers[0]?.totalSales || 1;

  const categoryValue = Array.from(
    physical.reduce((map, p) => {
      map.set(p.category, (map.get(p.category) || 0) + p.purchasePrice * p.stock);
      return map;
    }, new Map<string, number>())
  )
    .map(([category, value]) => ({ category, value }))
    .sort((a, b) => b.value - a.value);
  const maxCategoryValue = categoryValue[0]?.value || 1;

  const inr0 = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

  const reports = [
    { title: "Daily, Weekly & Monthly Sales", desc: "Invoice totals, discounts & payment modes", tag: "Sales", group: "Sales & CRM", metric: inr0(totalSales) },
    { title: "Product-wise Sales & Margin", desc: "Top-selling SKUs & profit contribution", tag: "Products", group: "Sales & CRM", metric: `${Math.round(avgMarginPct * 100)}% Avg Margin` },
    { title: "Customer-wise Sales & Receivables", desc: "Aging & outstanding balances", tag: "CRM", group: "Sales & CRM", metric: `${inr0(receivables)} Due` },
    { title: "Purchase Reports", desc: "Supplier-wise POs, GRNs & price history", tag: "Purchases", group: "Inventory & Purchase", metric: inr0(purchasesTotal) },
    { title: "Inventory Valuation (AVCO)", desc: "Warehouse-wise quantity & traceable cost", tag: "Inventory", group: "Inventory & Purchase", metric: inr0(inventoryValuation) },
    { title: "Stock Movement Audit", desc: "Inward, outward, damage & transfers", tag: "Ledger", group: "Inventory & Purchase", metric: `${totalUnits} Units` },
    { title: "Expense Reports", desc: "Category-wise operational spend", tag: "Finance", group: "Tax & P&L", metric: inr0(expensesTotal) },
    { title: "GST Tax Summaries", desc: "CGST, SGST, IGST & HSN summary", tag: "Tax", group: "Tax & P&L", metric: `${inr0(netGstPayable)} Net` },
    { title: "Basic Profit & Loss", desc: "Operational gross & net profit estimate", tag: "P&L", group: "Tax & P&L", metric: `${inr0(netProfit)} Net` },
    { title: "Branch-wise Performance", desc: "Compare Pune Main vs Pimpri Branch", tag: "Branches", group: "Tax & P&L", metric: "2 Branches" },
  ];

  const kpis = [
    { label: "Total Sales", value: inr0(totalSales), sub: `${activeInvoices.length} active bills`, accent: "border-l-indigo-600", tone: "text-slate-900" },
    { label: "GST Output", value: inr0(outputGst), sub: "CGST + SGST + IGST", accent: "border-l-violet-500", tone: "text-indigo-700" },
    { label: "Receivables", value: inr0(receivables), sub: `${inr0(overdueDue)} overdue`, accent: "border-l-rose-500", tone: "text-rose-600" },
    { label: "Inventory (AVCO)", value: inr0(inventoryValuation), sub: `${totalUnits} units in stock`, accent: "border-l-emerald-500", tone: "text-emerald-600" },
    { label: "Expenses", value: inr0(expensesTotal), sub: `${expenses.length} entries`, accent: "border-l-amber-500", tone: "text-slate-900" },
    { label: "Est. Net Profit", value: inr0(netProfit), sub: `Gross ${inr0(grossProfit)}`, accent: "border-l-sky-500", tone: netProfit >= 0 ? "text-emerald-600" : "text-rose-600" },
  ];

  const filtered = reports.filter((r) => catFilter === "All" || r.group === catFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Business Reports & Excel/PDF Exports</h2>
          <p className="text-xs text-slate-500">Module H • Date & branch-filtered operational & GST reports</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option>Today (08 Dec 2026)</option>
            <option>This Week</option>
            <option>This Month (Dec 2026)</option>
            <option>FY 2026-27</option>
          </select>
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option>All Branches</option>
            <option>Pune Main</option>
            <option>Pimpri Branch</option>
          </select>
          <button
            onClick={() => {
              exportToExcelCsv(
                "bizniva_all_reports_summary.csv",
                ["Report", "Category", "Period", "Branch", "Key Metric"],
                filtered.map((r) => [r.title, r.tag, period, branchFilter, r.metric])
              );
              onNotify(`Exported ${filtered.length} report summaries to Excel`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> Export All Summary
          </button>
        </div>
      </div>

      {/* Live KPI Row — computed from current data */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={`rounded-2xl border border-slate-200 border-l-4 ${k.accent} bg-white p-3.5 shadow-2xs`}
          >
            <p className="text-[11px] font-medium text-slate-500">{k.label}</p>
            <p className={`mt-1 text-lg font-extrabold tabular-nums ${k.tone}`}>{k.value}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Computed analytics panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* GST summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">GST Summary (Live)</h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Output GST (on sales)</span>
              <span className="font-bold text-slate-900 tabular-nums">{inr0(outputGst)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Input GST / ITC (on purchases)</span>
              <span className="font-bold text-emerald-600 tabular-nums">− {inr0(inputGstItc)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-2">
              <span className="font-semibold text-slate-700">Net GST Payable</span>
              <span className="font-extrabold text-indigo-700 tabular-nums">{inr0(netGstPayable)}</span>
            </div>
          </div>
          <p className="text-[10px] leading-snug text-slate-400">
            Indicative, computed from invoices &amp; purchase orders. A qualified review is required before statutory filing.
          </p>
        </div>

        {/* Receivables aging */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Receivables Aging</h3>
          {receivables > 0 ? (
            <>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="bg-emerald-500" style={{ width: `${(currentDue / receivables) * 100}%` }} />
                <div className="bg-rose-500" style={{ width: `${(overdueDue / receivables) * 100}%` }} />
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Current (not overdue)
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">{inr0(currentDue)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Overdue
                  </span>
                  <span className="font-bold text-rose-600 tabular-nums">{inr0(overdueDue)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                  <span className="font-semibold text-slate-700">Total Receivable</span>
                  <span className="font-extrabold text-slate-900 tabular-nums">{inr0(receivables)}</span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-emerald-600 font-semibold">All invoices collected — nothing outstanding ✓</p>
          )}
        </div>

        {/* Top customers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Top Customers by Sales</h3>
          <div className="space-y-2.5">
            {topCustomers.map((c) => (
              <div key={c.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 truncate pr-2">{c.name}</span>
                  <span className="font-bold text-slate-900 tabular-nums shrink-0">{inr0(c.totalSales)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-indigo-600" style={{ width: `${(c.totalSales / maxCustomerSales) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock value by category */}
      {categoryValue.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Stock Value by Category (AVCO)</h3>
            <button
              onClick={() => {
                exportToExcelCsv(
                  "bizniva_stock_value_by_category.csv",
                  ["Category", "Stock Value (AVCO)"],
                  categoryValue.map((c) => [c.category, Math.round(c.value)])
                );
                onNotify("Exported category stock valuation to Excel");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-indigo-600" /> Excel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
            {categoryValue.map((c) => (
              <div key={c.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{c.category}</span>
                  <span className="font-bold text-slate-900 tabular-nums">{inr0(c.value)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(c.value / maxCategoryValue) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product-wise & Customer-wise sales (from invoice line items) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <h3 className="text-sm font-bold text-slate-900">Product-wise Sales</h3>
            <button
              onClick={() =>
                exportToExcelCsv(
                  "product-wise-sales",
                  ["Product", "Qty Sold", "Taxable", "GST"],
                  productSales.map((p) => [
                    p.name,
                    p.qty,
                    Math.round(p.revenue),
                    Math.round(p.tax),
                  ])
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-3 w-3" /> Export
            </button>
          </div>
          {productSales.length === 0 ? (
            <p className="px-5 py-6 text-center text-xs text-slate-400">
              No itemized sales yet. Create an invoice or make a POS sale.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold">
                  <tr>
                    <th className="px-4 py-2">Product</th>
                    <th className="px-3 py-2 text-right">Qty</th>
                    <th className="px-3 py-2 text-right">Revenue</th>
                    <th className="px-4 py-2 text-right">GST</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productSales.map((p) => (
                    <tr key={p.name} className="hover:bg-slate-50">
                      <td className="px-4 py-2 font-semibold text-slate-800">{p.name}</td>
                      <td className="px-3 py-2 text-right text-slate-600">{p.qty}</td>
                      <td className="px-3 py-2 text-right font-bold text-slate-900">{inr0(p.revenue)}</td>
                      <td className="px-4 py-2 text-right text-slate-500">{inr0(p.tax)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <h3 className="text-sm font-bold text-slate-900">Customer-wise Sales</h3>
            <button
              onClick={() =>
                exportToExcelCsv(
                  "customer-wise-sales",
                  ["Customer", "Invoices", "Total", "Paid", "Outstanding"],
                  customerSales.map((c) => [
                    c.name,
                    c.count,
                    Math.round(c.total),
                    Math.round(c.paid),
                    Math.round(c.total - c.paid),
                  ])
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-3 w-3" /> Export
            </button>
          </div>
          {customerSales.length === 0 ? (
            <p className="px-5 py-6 text-center text-xs text-slate-400">No sales recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold">
                  <tr>
                    <th className="px-4 py-2">Customer</th>
                    <th className="px-3 py-2 text-right">Inv</th>
                    <th className="px-3 py-2 text-right">Total</th>
                    <th className="px-4 py-2 text-right">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customerSales.map((c) => (
                    <tr key={c.name} className="hover:bg-slate-50">
                      <td className="px-4 py-2 font-semibold text-slate-800">{c.name}</td>
                      <td className="px-3 py-2 text-right text-slate-600">{c.count}</td>
                      <td className="px-3 py-2 text-right font-bold text-slate-900">{inr0(c.total)}</td>
                      <td className="px-4 py-2 text-right font-semibold text-rose-600">
                        {inr0(Math.max(0, c.total - c.paid))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* GSTR-1 HSN-wise outward supply summary */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">GSTR-1 • HSN-wise Summary</h3>
            <p className="text-[11px] text-slate-500">Outward supplies, ready for GST filing</p>
          </div>
          <button
            onClick={() =>
              exportToExcelCsv(
                "gstr1-hsn-summary",
                ["HSN", "Rate%", "Qty", "Taxable", "CGST", "SGST", "Total Tax"],
                hsnSummary.map((h) => [
                  h.hsn,
                  h.rate,
                  h.qty,
                  Math.round(h.taxable),
                  Math.round(h.tax / 2),
                  Math.round(h.tax / 2),
                  Math.round(h.tax),
                ])
              )
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Download className="h-3 w-3" /> Export GSTR-1
          </button>
        </div>
        {hsnSummary.length === 0 ? (
          <p className="px-5 py-6 text-center text-xs text-slate-400">
            No itemized outward supplies yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-2">HSN / SAC</th>
                  <th className="px-3 py-2 text-right">Rate</th>
                  <th className="px-3 py-2 text-right">Qty</th>
                  <th className="px-3 py-2 text-right">Taxable</th>
                  <th className="px-3 py-2 text-right">CGST</th>
                  <th className="px-3 py-2 text-right">SGST</th>
                  <th className="px-4 py-2 text-right">Total Tax</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hsnSummary.map((h) => (
                  <tr key={`${h.hsn}-${h.rate}`} className="hover:bg-slate-50">
                    <td className="px-4 py-2 font-mono font-semibold text-slate-800">{h.hsn}</td>
                    <td className="px-3 py-2 text-right text-slate-600">{h.rate}%</td>
                    <td className="px-3 py-2 text-right text-slate-600">{h.qty}</td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-900">{inr0(h.taxable)}</td>
                    <td className="px-3 py-2 text-right text-slate-500">{inr0(h.tax / 2)}</td>
                    <td className="px-3 py-2 text-right text-slate-500">{inr0(h.tax / 2)}</td>
                    <td className="px-4 py-2 text-right font-bold text-indigo-700">{inr0(h.tax)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 font-bold text-slate-900">
                <tr>
                  <td className="px-4 py-2" colSpan={3}>Total</td>
                  <td className="px-3 py-2 text-right">{inr0(hsnTotals.taxable)}</td>
                  <td className="px-3 py-2 text-right">{inr0(hsnTotals.tax / 2)}</td>
                  <td className="px-3 py-2 text-right">{inr0(hsnTotals.tax / 2)}</td>
                  <td className="px-4 py-2 text-right text-indigo-700">{inr0(hsnTotals.tax)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {["All", "Sales & CRM", "Inventory & Purchase", "Tax & P&L"].map((grp) => (
          <button
            key={grp}
            onClick={() => setCatFilter(grp)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${catFilter === grp
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
          >
            {grp}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((r) => (
          <div
            key={r.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs flex items-start justify-between gap-4 hover:border-indigo-200 transition"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                  {r.tag}
                </span>
                <span className="text-[11px] font-bold text-emerald-700">{r.metric}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{r.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{r.desc}</p>
            </div>
            <div className="flex flex-col gap-1.5 shrink-0">
              <button
                onClick={() => setPreviewReport(r)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                Preview
              </button>
              <button
                onClick={() => {
                  exportToExcelCsv(
                    `${r.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.csv`,
                    ["Report", "Period", "Branch", "Summary Metric"],
                    [
                      [r.title, period, "Pune Main", r.metric],
                      [r.title, period, "Pimpri Branch", r.metric],
                    ]
                  );
                  onNotify(`Exported "${r.title}" to Excel/CSV`);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-900 hover:text-white transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Excel
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Report Live Preview Modal */}
      {previewReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{previewReport.title}</h3>
                <p className="text-xs text-slate-500">
                  {period} • {branchFilter}
                </p>
              </div>
              <button
                onClick={() => setPreviewReport(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5">Branch</th>
                      <th className="px-4 py-2.5">Period</th>
                      <th className="px-4 py-2.5 text-right">Taxable</th>
                      <th className="px-4 py-2.5 text-right">GST (18%)</th>
                      <th className="px-4 py-2.5 text-right">Net Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="px-4 py-3 font-semibold">Pune Main</td>
                      <td className="px-4 py-3 text-slate-500">{period}</td>
                      <td className="px-4 py-3 text-right">₹1,82,542</td>
                      <td className="px-4 py-3 text-right">₹32,858</td>
                      <td className="px-4 py-3 text-right font-bold">₹2,15,400</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold">Pimpri Branch</td>
                      <td className="px-4 py-3 text-slate-500">{period}</td>
                      <td className="px-4 py-3 text-right">₹90,000</td>
                      <td className="px-4 py-3 text-right">₹16,200</td>
                      <td className="px-4 py-3 text-right font-bold">₹1,06,200</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => window.print()}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Print / Save PDF
                </button>
                <button
                  onClick={() => {
                    exportToExcelCsv(
                      `${previewReport.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.csv`,
                      ["Branch", "Period", "Taxable", "GST", "Net Total"],
                      [
                        ["Pune Main", period, 182542, 32858, 215400],
                        ["Pimpri Branch", period, 90000, 16200, 106200],
                      ]
                    );
                    onNotify(`Exported ${previewReport.title} to Excel`);
                  }}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Download Excel (.csv)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

/* ==================== 13. AUTOMATIONS VIEW + APPROVAL QUEUE + EXECUTION HISTORY ==================== */
const TRIGGER_LABELS: Record<AutomationTrigger, string> = {
  low_stock: "Low stock below minimum",
  overdue_invoice: "Invoice overdue / unpaid",
  new_sale: "New sale recorded",
  payment_received: "Customer payment received",
  daily_close: "Daily closing summary",
  monthly_close: "Monthly closing report",
  expiry: "Product expiry approaching",
};

type ReorderDraft = {
  supplier: string;
  itemsSummary: string;
  amount: number;
  items?: { productId: string; name: string; sku: string; qty: number; rate: number }[];
};
type AutoApproval = {
  id: string;
  rule: string;
  summary: string;
  time: string;
  status: string;
  trigger?: AutomationTrigger;
  draft?: ReorderDraft;
};
type AutoHistory = { time: string; rule: string; status: string; detail: string; retries: number };

export function AutomationsView({
  rules,
  setRules,
  products = [],
  invoices = [],
  onCreateReorderPO,
  onNavigate,
  onNotify,
}: {
  rules: AutomationRule[];
  setRules: React.Dispatch<React.SetStateAction<AutomationRule[]>>;
  products?: ProductItem[];
  invoices?: InvoiceItem[];
  onCreateReorderPO?: (draft: ReorderDraft) => void;
  onNavigate?: (nav: string) => void;
  onNotify: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AutomationRule | null>(null);
  const canWrite = useCan("automations").canWrite;
  const [autoTab, setAutoTab] = useState<"rules" | "approvals" | "history">("rules");

  const [approvals, setApprovals] = useState<AutoApproval[]>([]);
  const [executionHistory, setExecutionHistory] = useState<AutoHistory[]>([]);

  const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
  const activeInv = invoices.filter((i) => i.status !== "Cancelled");
  const lowStock = products.filter((p) => p.itemType === "Product" && p.stock < p.minStock);
  const overdue = activeInv.filter((i) => i.total - i.paid > 0);
  const suggestQty = (p: ProductItem) =>
    Math.max(p.maxStock - p.stock, p.minStock * 2 - p.stock, 1);

  /** Evaluate a rule's trigger against live data. */
  const evaluate = (
    trigger?: AutomationTrigger
  ): { count: number; summary: string; detail: string; actionable: boolean; draft?: ReorderDraft } => {
    switch (trigger) {
      case "low_stock": {
        const amount = Math.round(lowStock.reduce((a, p) => a + suggestQty(p) * p.purchasePrice, 0));
        return {
          count: lowStock.length,
          summary:
            lowStock.length > 0
              ? `Reorder PO draft (${inr(amount)}) for ${lowStock.length} low-stock SKU(s)`
              : "No products below minimum stock",
          detail: lowStock.slice(0, 3).map((p) => `${p.name} (${p.stock}/${p.minStock})`).join(", "),
          actionable: lowStock.length > 0,
          draft: {
            supplier: "Assorted Suppliers",
            itemsSummary: lowStock.map((p) => `${p.name} x${suggestQty(p)}`).join(", "),
            amount,
            items: lowStock.map((p) => ({
              productId: p.id,
              name: p.name,
              sku: p.sku,
              qty: suggestQty(p),
              rate: p.purchasePrice,
            })),
          },
        };
      }
      case "overdue_invoice": {
        const totalDue = overdue.reduce((a, i) => a + (i.total - i.paid), 0);
        return {
          count: overdue.length,
          summary:
            overdue.length > 0
              ? `WhatsApp + Email reminder for ${overdue.length} unpaid invoice(s) • ${inr(totalDue)}`
              : "No pending payments",
          detail: overdue.slice(0, 3).map((i) => `${i.customer} ${inr(i.total - i.paid)}`).join(", "),
          actionable: overdue.length > 0,
        };
      }
      case "daily_close":
      case "monthly_close": {
        const sales = activeInv.reduce((a, i) => a + i.total, 0);
        const collected = activeInv.reduce((a, i) => a + i.paid, 0);
        return {
          count: activeInv.length,
          summary: `Digest: ${inr(sales)} sales across ${activeInv.length} invoices • ${inr(collected)} collected`,
          detail: `Auto-sent read-only summary to Business Owner`,
          actionable: false,
        };
      }
      case "new_sale":
        return {
          count: activeInv.length,
          summary: `${activeInv.length} sales recorded; stock & reports kept in sync`,
          detail: "Inventory + sales reports updated on each sale",
          actionable: false,
        };
      default:
        return { count: 0, summary: "No live trigger mapped for this rule", detail: "—", actionable: false };
    }
  };

  const totalRuns = rules.reduce((a, r) => a + r.runsThisMonth, 0);
  const pendingCount = approvals.filter((a) => a.status === "Pending").length;

  const runNow = (r: AutomationRule) => {
    const ev = evaluate(r.trigger);
    setRules((prev) =>
      prev.map((x) => (x.id === r.id ? { ...x, runsThisMonth: x.runsThisMonth + 1 } : x))
    );
    const status = ev.count === 0 ? "No matches" : ev.actionable ? "Awaiting Approval" : "Executed ✓";
    setExecutionHistory((prev) => [
      { time: "Just now", rule: r.name, status, detail: ev.detail || ev.summary, retries: 0 },
      ...prev,
    ]);
    if (ev.count > 0 && ev.actionable) {
      setApprovals((prev) => [
        {
          id: `apr-${Date.now()}`,
          rule: r.name,
          summary: ev.summary,
          time: "Just now",
          status: "Pending",
          trigger: r.trigger,
          draft: ev.draft,
        },
        ...prev,
      ]);
      onNotify(`"${r.name}" ran — ${ev.count} match(es), queued for approval`);
    } else if (ev.count > 0) {
      onNotify(`"${r.name}" executed — ${ev.summary}`);
    } else {
      onNotify(`"${r.name}" ran — nothing to do (0 matches)`);
    }
  };

  const runAllActive = () => {
    rules.filter((r) => r.active).forEach((r) => runNow(r));
    setAutoTab("approvals");
  };

  const executeApproval = (ap: AutoApproval) => {
    setApprovals((prev) => prev.map((x) => (x.id === ap.id ? { ...x, status: "Approved ✓" } : x)));
    setExecutionHistory((prev) => [
      { time: "Just now", rule: ap.rule, status: "Executed ✓", detail: ap.summary, retries: 0 },
      ...prev,
    ]);
    if (ap.trigger === "low_stock" && ap.draft) {
      onCreateReorderPO?.(ap.draft);
    } else if (ap.trigger === "overdue_invoice") {
      onNotify(`Reminders queued via WhatsApp + Email: ${ap.summary}`);
    } else {
      onNotify(`Approved & executed: ${ap.rule}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Smart Automation Engine</h2>
          <p className="text-xs text-slate-500">
            Event-triggered workflows (WHEN → CHECK → ACTION → APPROVAL) with retry & approval queue
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={runAllActive}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
          >
            <Zap className="h-4 w-4" /> Run All Active Rules
          </button>
          {canWrite && (
            <button
              onClick={() => {
                setEditingRule(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> New Automation Rule
            </button>
          )}
        </div>
      </div>

      {/* 4 Automation KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Active Workflows</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
            {rules.filter((r) => r.active).length} / {rules.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Event & scheduled triggers</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Total Runs (MTD)</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">{totalRuns}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">99.2% success with auto-retry</p>
        </div>
        <div
          onClick={() => setAutoTab("approvals")}
          className="rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs cursor-pointer hover:border-amber-300 transition"
        >
          <p className="text-[11px] font-medium text-slate-500">Pending Approvals</p>
          <p className="mt-1 text-xl font-extrabold text-amber-600 tabular-nums">{pendingCount} Items</p>
          <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Click to review queue →</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Time Saved (Est.)</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">14.5 hrs</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Automated daily ops</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setAutoTab("rules")}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${autoTab === "rules" ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600"
            }`}
        >
          Workflow Rules ({rules.length})
        </button>
        <button
          onClick={() => setAutoTab("approvals")}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${autoTab === "approvals" ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600"
            }`}
        >
          Pending Approvals ({pendingCount})
        </button>
        <button
          onClick={() => setAutoTab("history")}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${autoTab === "history" ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600"
            }`}
        >
          Execution History & Retry Logs
        </button>
      </div>

      {autoTab === "rules" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {rules.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between space-y-4 hover:border-indigo-200 transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-900">{r.name}</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={!canWrite}
                      onClick={() =>
                        setRules((prev) =>
                          prev.map((x) => (x.id === r.id ? { ...x, active: !x.active } : x))
                        )
                      }
                      className={`h-5 w-9 rounded-full transition-colors p-0.5 ${canWrite ? "cursor-pointer" : "cursor-not-allowed opacity-50"} ${r.active ? "bg-indigo-600" : "bg-slate-300"
                        }`}
                    >
                      <div
                        className={`h-4 w-4 rounded-full bg-white transition-transform ${r.active ? "translate-x-4" : "translate-x-0"
                          }`}
                      />
                    </button>
                    {canWrite && (
                      <>
                        <button
                          onClick={() => {
                            setEditingRule(r);
                            setModalOpen(true);
                          }}
                          className="rounded p-1 text-slate-400 hover:text-indigo-600 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setRules((prev) => prev.filter((x) => x.id !== r.id));
                            onNotify(`Deleted rule "${r.name}"`);
                          }}
                          className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <span className="font-bold text-indigo-600">WHEN: </span>
                    <span className="text-slate-700">{r.when}</span>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <span className="font-bold text-amber-600">CHECK: </span>
                    <span className="text-slate-700">{r.check}</span>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <span className="font-bold text-emerald-600">ACTION: </span>
                    <span className="text-slate-700">{r.action}</span>
                  </div>
                  <div className="rounded-lg bg-indigo-50/70 p-2.5 border border-indigo-100">
                    <span className="font-bold text-slate-800">APPROVAL: </span>
                    <span className="text-slate-700">{r.approval}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Ran {r.runsThisMonth}×</span>
                  {(() => {
                    const ev = evaluate(r.trigger);
                    return (
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          ev.count > 0
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                        title={ev.summary}
                      >
                        {ev.count > 0 ? `${ev.count} match${ev.count === 1 ? "" : "es"} now` : "0 matches"}
                      </span>
                    );
                  })()}
                </div>
                <button
                  onClick={() => runNow(r)}
                  className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-600 transition cursor-pointer"
                >
                  Run Now →
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : autoTab === "approvals" ? (
        <div className="space-y-3">
          {approvals.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-600">No approvals queued</p>
              <p className="text-xs text-slate-400 mt-1">
                Run a rule (or &quot;Run All Active Rules&quot;) to evaluate live data and queue actions here.
              </p>
            </div>
          )}
          {approvals.map((ap) => (
            <div
              key={ap.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{ap.rule}</span>
                  <span className="text-[11px] text-slate-400">{ap.time}</span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{ap.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {ap.status === "Pending" ? (
                  <>
                    <button
                      onClick={() => executeApproval(ap)}
                      className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Approve & Execute
                    </button>
                    <button
                      onClick={() => {
                        setApprovals((prev) =>
                          prev.map((x) => (x.id === ap.id ? { ...x, status: "Rejected" } : x))
                        );
                        onNotify(`Rejected: ${ap.rule}`);
                      }}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Reject
                    </button>
                  </>
                ) : (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    {ap.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Workflow</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3 text-center">Retries</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {executionHistory.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                    No runs yet. Use &quot;Run Now&quot; on a rule or &quot;Run All Active Rules&quot; to generate real execution logs.
                  </td>
                </tr>
              )}
              {executionHistory.map((ex, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500 font-mono">{ex.time}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{ex.rule}</td>
                  <td className="px-4 py-3 text-slate-600">{ex.detail}</td>
                  <td className="px-4 py-3 text-center text-slate-500">{ex.retries}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      <Clock className="h-3 w-3" /> {ex.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <CrudModal
          title={editingRule ? `Edit ${editingRule.name}` : "Create Automation Workflow"}
          fields={[
            { key: "name", label: "Workflow Name", required: true, placeholder: "e.g., Expiry Alert" },
            {
              key: "triggerLabel",
              label: "Trigger (evaluated on live data)",
              type: "select",
              options: Object.values(TRIGGER_LABELS),
              hint: "Determines what the engine checks when the rule runs.",
            },
            { key: "when", label: "WHEN (description)", required: true, placeholder: "Product stock falls below minimum" },
            { key: "check", label: "CHECK (Condition)", required: true, placeholder: "Available stock & open POs" },
            { key: "action", label: "ACTION", required: true, placeholder: "Prepare supplier-grouped PO draft" },
            { key: "approval", label: "APPROVAL", required: true, placeholder: "Owner approval before PO sent" },
          ]}
          initialValues={
            editingRule
              ? ({
                  ...(editingRule as unknown as Record<string, string | number | boolean>),
                  triggerLabel: TRIGGER_LABELS[editingRule.trigger || "low_stock"],
                })
              : {}
          }
          onClose={() => setModalOpen(false)}
          onSubmit={(vals) => {
            const trigger = (Object.keys(TRIGGER_LABELS) as AutomationTrigger[]).find(
              (k) => TRIGGER_LABELS[k] === String(vals.triggerLabel)
            );
            if (editingRule) {
              setRules((prev) =>
                prev.map((x) =>
                  x.id === editingRule.id
                    ? {
                        ...x,
                        name: String(vals.name),
                        when: String(vals.when),
                        check: String(vals.check),
                        action: String(vals.action),
                        approval: String(vals.approval),
                        trigger: trigger || x.trigger,
                      }
                    : x
                )
              );
              onNotify(`Updated workflow "${vals.name}"`);
            } else {
              const rule: AutomationRule = {
                id: `auto-${Date.now()}`,
                name: String(vals.name),
                when: String(vals.when),
                check: String(vals.check),
                action: String(vals.action),
                approval: String(vals.approval),
                runsThisMonth: 0,
                active: true,
                trigger: trigger || "low_stock",
              };
              setRules((prev) => [rule, ...prev]);
              onNotify(`Created workflow "${rule.name}"`);
            }
          }}
        />
      )}

    </div>
  );
}

/* ==================== 14. STAFF & INTERACTIVE 7-ROLE PERMISSIONS MATRIX ==================== */
const PERMISSION_MODULES: { id: NavSection; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "sales", label: "Sales / POS" },
  { id: "invoices", label: "Invoices" },
  { id: "quotations", label: "Quotations" },
  { id: "products", label: "Products" },
  { id: "inventory", label: "Inventory" },
  { id: "purchases", label: "Purchases" },
  { id: "customers", label: "Customers" },
  { id: "suppliers", label: "Suppliers" },
  { id: "expenses", label: "Expenses" },
  { id: "payments", label: "Payments" },
  { id: "reports", label: "Reports" },
  { id: "ai", label: "AI Assistant" },
  { id: "automations", label: "Automations" },
  { id: "staff", label: "Staff & Roles" },
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

const ACCESS_OPTIONS: { value: Access; label: string }[] = [
  { value: "full", label: "Full (view + edit)" },
  { value: "read", label: "View only" },
  { value: "none", label: "No access" },
];

const ACCESS_PILL: Record<Access, string> = {
  full: "border-emerald-200 bg-emerald-50 text-emerald-700",
  read: "border-amber-200 bg-amber-50 text-amber-700",
  none: "border-slate-200 bg-slate-50 text-slate-400",
};

export function StaffView({
  staff,
  setStaff,
  branches = [],
  permissionMatrix,
  onUpdatePermission,
  onResetPermissions,
  onNotify,
}: {
  staff: StaffMember[];
  setStaff: React.Dispatch<React.SetStateAction<StaffMember[]>>;
  branches?: BranchItem[];
  permissionMatrix: AccessMatrix;
  onUpdatePermission: (role: Role, module: NavSection, value: Access) => void;
  onResetPermissions: () => void;
  onNotify: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const canWrite = useCan("staff").canWrite;
  const [staffTab, setStaffTab] = useState<"directory" | "roles" | "logs">("directory");
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All Branches");
  const [roleFilter, setRoleFilter] = useState("All Roles");

  const updatePerm = (role: Role, module: NavSection, value: Access) => {
    onUpdatePermission(role, module, value);
    const mod = PERMISSION_MODULES.find((m) => m.id === module)?.label ?? module;
    const lbl = ACCESS_OPTIONS.find((o) => o.value === value)?.label ?? value;
    onNotify(`${role}: ${mod} → ${lbl}`);
  };

  const staffLogs = [
    { time: "08 Dec, 14:50", staff: "Sneha Patil (Cashier)", action: "Opened Pune Main POS Counter #2 • Cash Float ₹5,000", branch: "Pune Main" },
    { time: "08 Dec, 13:15", staff: "Priya Deshmukh (Accountant)", action: "Exported GSTR-1 & Sales Register CSV", branch: "Pune Main" },
    { time: "08 Dec, 11:20", staff: "Amit Kulkarni (Inventory Manager)", action: "Verified Physical Stock Count (48 SKUs)", branch: "Pimpri Branch" },
    { time: "08 Dec, 09:05", staff: "Rajesh Sharma (Business Owner)", action: "Approved Low-Stock PO-2026-089 (₹18,500)", branch: "All Branches" },
  ];

  const filteredStaff = staff.filter((st) => {
    const matchBr = branchFilter === "All Branches" || st.branch.includes(branchFilter);
    const matchRole = roleFilter === "All Roles" || st.role === roleFilter;
    const matchSearch =
      st.name.toLowerCase().includes(search.toLowerCase()) ||
      st.role.toLowerCase().includes(search.toLowerCase()) ||
      st.email.toLowerCase().includes(search.toLowerCase());
    return matchBr && matchRole && matchSearch;
  });


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Staff & Configurable Role-Based Access</h2>
          <p className="text-xs text-slate-500">Invite team members, assign branches & live-configure 7-role permissions</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              exportToExcelCsv(
                "bizniva_staff_roles.csv",
                ["Name", "Email", "Role", "Branch", "Status"],
                filteredStaff.map((s) => [s.name, s.email, s.role, s.branch, s.status])
              );
              onNotify(`Exported ${filteredStaff.length} staff members to Excel`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-600" /> Export Staff
          </button>
          {canWrite && (
            <button
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Invite Staff
            </button>
          )}
        </div>
      </div>

      {/* 4 Team KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Team Members</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{staff.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Across departments</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Active Users</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">
            {staff.filter((s) => s.status === "Active").length}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{staff.filter((s) => s.status === "Invited").length} pending invite</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Configured Roles</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{ALL_ROLES.length} Roles</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Granular per-module RBAC</p>
        </div>
        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Branch Coverage</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">3 Locations</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Pune Main, Pimpri & Chakan</p>
        </div>
      </div>

      {/* 3 Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "directory" as const, label: `Staff Directory (${staff.length})` },
            { id: "roles" as const, label: `Roles & Permissions (${ALL_ROLES.length})` },
            { id: "logs" as const, label: "Activity & Shift Logs" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setStaffTab(t.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                staffTab === t.id
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {staffTab === "roles" && canWrite && (
          <button
            onClick={() => {
              onResetPermissions();
              onNotify("Reset all roles to default permissions");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-indigo-600" /> Reset to Defaults
          </button>
        )}
      </div>

      {staffTab === "directory" && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
              >
                {mergeOptions(
                  ["All Branches"],
                  pluck(branches, "name"),
                  pluck(staff, "branch")
                ).map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
              >
                <option>All Roles</option>
                {ALL_ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff name, role or email..."
                className="w-full text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredStaff.map((st) => (
              <div
                key={st.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex items-center justify-between gap-3 hover:border-indigo-200 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 overflow-hidden rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                    {st.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={st.image} alt={st.name} className="h-full w-full object-cover" />
                    ) : (
                      st.name.split(" ").map((n) => n[0]).join("")
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{st.name}</h3>
                    <p className="text-xs font-semibold text-indigo-600">
                      {st.role} • {st.branch}
                    </p>
                    <p className="text-[11px] text-slate-400">{st.email}</p>
                  </div>
                </div>
                {canWrite ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const next = st.status === "Active" ? "Suspended" : "Active";
                      setStaff((prev) =>
                        prev.map((x) => (x.id === st.id ? { ...x, status: next as StaffMember["status"] } : x))
                      );
                      onNotify(`${st.name} marked ${next}`);
                    }}
                    className="cursor-pointer"
                    title="Toggle Active / Suspended"
                  >
                    <StatusBadge status={st.status} />
                  </button>
                  <button
                    onClick={() => onNotify(`Sent PIN / Password reset to ${st.email}`)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Reset PIN
                  </button>
                  <button
                    onClick={() => {
                      setEditing(st);
                      setModalOpen(true);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setStaff((prev) => prev.filter((x) => x.id !== st.id));
                      onNotify(`Removed ${st.name}`);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-400">View only</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Role & Permission Matrix — wired to the real app RBAC */}
      {staffTab === "roles" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2 text-[11px] font-semibold text-indigo-800">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            Changes apply live across the whole app. Switch the role in the top bar to preview exactly what each staff member can see and edit.
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Role &amp; Module Permission Matrix</h3>
              </div>
              <span className="text-[11px] text-slate-400">
                Full = view + edit · View only = read · No access = hidden
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5 sticky left-0 bg-slate-50 z-10">Module</th>
                    {ALL_ROLES.map((role) => (
                      <th key={role} className="px-3 py-2.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          {role}
                          {LOCKED_ROLES.includes(role) && <Lock className="h-3 w-3 text-slate-400" />}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PERMISSION_MODULES.map((mod) => (
                    <tr key={mod.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2 font-bold text-slate-900 sticky left-0 bg-white z-10 whitespace-nowrap">
                        {mod.label}
                      </td>
                      {ALL_ROLES.map((role) => {
                        const level = permissionMatrix[role]?.[mod.id] ?? "none";
                        const locked = LOCKED_ROLES.includes(role) || !canWrite;
                        return (
                          <td key={role} className="px-3 py-2">
                            {locked ? (
                              <span
                                className={`inline-block rounded-lg border px-2 py-1 text-[10px] font-bold capitalize ${ACCESS_PILL[level]}`}
                              >
                                {level === "full" ? "Full" : level === "read" ? "View" : "None"}
                              </span>
                            ) : (
                              <select
                                value={level}
                                onChange={(e) => updatePerm(role, mod.id, e.target.value as Access)}
                                className={`rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${ACCESS_PILL[level]}`}
                              >
                                {ACCESS_OPTIONS.map((o) => (
                                  <option key={o.value} value={o.value} className="text-slate-700">
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {/* Role summaries */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ALL_ROLES.map((role) => (
              <div key={role} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" />
                  <h4 className="text-xs font-bold text-slate-900">{role}</h4>
                  {LOCKED_ROLES.includes(role) && <Lock className="h-3 w-3 text-slate-400" />}
                </div>
                <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">{ROLE_SUMMARY[role]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {staffTab === "logs" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Staff Shift, POS & Approval Audit Trail</h3>
            <span className="text-[11px] text-emerald-600 font-semibold">Real-time RBAC logging</span>
          </div>
          <div className="divide-y divide-slate-100">
            {staffLogs.map((lg, idx) => (
              <div key={idx} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-50">
                <div>
                  <p className="font-bold text-slate-900">{lg.staff}</p>
                  <p className="text-slate-600">{lg.action}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">{lg.branch}</span>
                  <p className="text-[10px] font-mono text-slate-400 mt-1">{lg.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modalOpen && (
        <CrudModal
          title={editing ? `Edit ${editing.name}` : "Invite Staff Member"}
          fields={[
            { key: "name", label: "Full Name", required: true },
            { key: "email", label: "Email / Mobile", required: true },
            {
              key: "role",
              label: "Role",
              type: "select",
              options: ["Business Owner", "Admin", "Accountant", "Sales Staff", "Inventory Manager", "Cashier", "Viewer"],
            },
            {
              key: "branch",
              label: "Assigned Branch",
              type: "combobox",
              options: mergeOptions(
                ["All Branches"],
                pluck(branches, "name"),
                WAREHOUSES,
                pluck(staff, "branch")
              ),
              placeholder: "Pick a branch…",
              hint: "Branches come from your Profile → Locations list.",
            },
            { key: "image", label: "Profile Photo", type: "image" },
          ]}
          initialValues={editing ? (editing as unknown as Record<string, FieldValue>) : {}}
          onClose={() => setModalOpen(false)}
          onSubmit={(vals) => {
            if (editing) {
              setStaff((prev) =>
                prev.map((x) => (x.id === editing.id ? { ...x, ...(vals as Partial<StaffMember>) } : x))
              );
              onNotify(`Updated ${vals.name}`);
            } else {
              const member: StaffMember = {
                id: `stf-${Date.now()}`,
                name: String(vals.name),
                email: String(vals.email),
                role: vals.role as StaffMember["role"],
                branch: String(vals.branch),
                access: "Role-based permissions",
                status: "Invited",
                image: typeof vals.image === "string" ? vals.image : undefined,
              };
              setStaff((prev) => [member, ...prev]);
              onNotify(`Invited ${member.name} as ${member.role}`);
            }
          }}
        />
      )}

    </div>
  );
}

/* ==================== 15. SETTINGS, BRANCHES, INDIA INTEGRATIONS & BRAND KIT ==================== */
export function SettingsBrandView({
  activeBusiness,
  businesses,
  setBusinesses,
  branches,
  setBranches,
  onNotify,
}: {
  activeBusiness: BusinessProfile;
  businesses: BusinessProfile[];
  setBusinesses: React.Dispatch<React.SetStateAction<BusinessProfile[]>>;
  branches: BranchItem[];
  setBranches: React.Dispatch<React.SetStateAction<BranchItem[]>>;
  onNotify: (msg: string) => void;
}) {
  const [tab, setTab] = useState<"locations" | "integrations" | "tax" | "brand">("locations");
  const [branchModal, setBranchModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchItem | null>(null);
  const canWrite = useCan("settings").canWrite;
  const [bizModal, setBizModal] = useState(false);

  const [connectedIntg, setConnectedIntg] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    INDIA_INTEGRATIONS.forEach((i) => {
      init[i.name] = i.status === "Active";
    });
    return init;
  });

  const [defaultGstRate, setDefaultGstRate] = useState("18%");
  const [invoiceTemplate, setInvoiceTemplate] = useState("Modern GST");
  const [invoicePrefix, setInvoicePrefix] = useState(activeBusiness.invoicePrefix);
  const [financialYear, setFinancialYear] = useState(activeBusiness.financialYear);

  const brandSwatches = [
    { name: "Primary Indigo", hex: "#4F46E5", usage: "Buttons, active nav, brand accent" },
    { name: "Electric Blue", hex: "#2563EB", usage: "Logo gradient, secondary actions" },
    { name: "Emerald Mint", hex: "#10B981", usage: "AI badges, paid status, GST active" },
    { name: "Midnight Slate", hex: "#0F172A", usage: "Headings, dark lockups, sidebar footer" },
  ];

  const activeIntegrationsCount = Object.values(connectedIntg).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Business Setup, Branches, India Integrations & Brand Kit
          </h2>
          <p className="text-xs text-slate-500">
            Module A & Section 5 • Multi-business isolation, GST config, India stack & Bizniva Logo assets
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canWrite && (
            <button
              onClick={() => {
                setEditingBranch(null);
                setBranchModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Branch
            </button>
          )}
          <button
            onClick={() => setBizModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add New Business
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Isolated Businesses</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{businesses.length}</p>
          <p className="text-[11px] text-indigo-600 font-medium mt-1">Active: {activeBusiness.name}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Branches & Warehouses</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{branches.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">Multi-location stock sync</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">India Integrations</p>
          <p className="text-xl font-bold text-emerald-600 mt-0.5">
            {activeIntegrationsCount} / {INDIA_INTEGRATIONS.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">GST, UPI, WhatsApp, E-Way</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Tax & Invoice Template</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{defaultGstRate} GST</p>
          <p className="text-[11px] text-indigo-600 font-medium mt-1">{invoiceTemplate}</p>
        </div>
      </div>

      {/* 4-Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "locations" as const, label: "Businesses & Branches" },
          { id: "integrations" as const, label: `India Integrations (${activeIntegrationsCount})` },
          { id: "tax" as const, label: "Tax, GST & Invoice Formatting" },
          { id: "brand" as const, label: "Brand Kit & Logo Assets" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === t.id
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "locations" && (
        <div className="space-y-6">
          {/* Multi-Business Switcher Cards */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Registered Businesses (Multi-Tenant Isolation)</h3>
                <p className="text-xs text-slate-500">Each business maintains separate GSTIN, invoices, stock & ledgers</p>
              </div>
              <button
                onClick={() => setBizModal(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Register Business
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {businesses.map((biz) => {
                const isActive = biz.id === activeBusiness.id;
                return (
                  <div
                    key={biz.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      isActive ? "border-indigo-300 bg-indigo-50/40" : "border-slate-200 bg-slate-50/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-slate-900">{biz.name}</p>
                        <p className="text-[11px] text-slate-500">{biz.category} • {biz.city}</p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isActive ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {isActive ? "Active" : biz.plan}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-200/70">
                      <span className="font-mono">{biz.gstin}</span>
                      <span>Prefix: {biz.invoicePrefix}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Branches & Warehouses */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Branches & Warehouses ({activeBusiness.name})
                </h3>
              </div>
              <button
                onClick={() => {
                  setEditingBranch(null);
                  setBranchModal(true);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Branch / Warehouse
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {branches.map((br) => (
                <div
                  key={br.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{br.name}</p>
                    <p className="text-[11px] text-indigo-600 font-semibold">{br.type}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {br.city} • Mgr: {br.manager}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingBranch(br);
                        setBranchModal(true);
                      }}
                      className="rounded p-1 text-slate-400 hover:text-indigo-600 cursor-pointer"
                      title="Edit branch"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setBranches((prev) => prev.filter((x) => x.id !== br.id));
                        onNotify(`Removed ${br.name}`);
                      }}
                      className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Delete branch"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "integrations" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-emerald-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">India-Specific Integrations (Section 5)</h3>
                <p className="text-xs text-slate-500">Toggle connectors for GST, UPI QR, WhatsApp API, E-Invoice & E-Way Bill</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              {activeIntegrationsCount} Connected
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INDIA_INTEGRATIONS.map((intg) => {
              const isEnabled = !!connectedIntg[intg.name];
              return (
                <div
                  key={intg.name}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition ${
                    isEnabled ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{intg.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{intg.purpose}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isEnabled
                          ? "bg-emerald-100 text-emerald-700"
                          : intg.status === "Ready"
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {isEnabled ? "Connected" : intg.phase}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-[11px] text-slate-500">{intg.phase} Module</span>
                    <button
                      onClick={() => {
                        setConnectedIntg((prev) => {
                          const nextVal = !prev[intg.name];
                          onNotify(`${intg.name} ${nextVal ? "connected" : "disconnected"}`);
                          return { ...prev, [intg.name]: nextVal };
                        });
                      }}
                      className={`rounded-lg px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                        isEnabled
                          ? "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                          : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }`}
                    >
                      {isEnabled ? "Disconnect" : "Connect"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "tax" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Tax, GST & Invoice Formatting</h3>
              <p className="text-xs text-slate-500">
                Configure default CGST/SGST/IGST slabs, invoice numbering & PDF/thermal print layout
              </p>
            </div>
            <button
              onClick={() => {
                setBusinesses((prev) =>
                  prev.map((b) =>
                    b.id === activeBusiness.id ? { ...b, invoicePrefix, financialYear } : b
                  )
                );
                onNotify(`Saved GST (${defaultGstRate}) & ${invoiceTemplate} template`);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Save Tax & Format Config
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Default GST Slab</label>
              <select
                value={defaultGstRate}
                onChange={(e) => setDefaultGstRate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
              >
                <option value="0%">0% (Exempt / Nil Rated)</option>
                <option value="5%">5% (2.5% CGST + 2.5% SGST)</option>
                <option value="12%">12% (6% CGST + 6% SGST)</option>
                <option value="18%">18% (9% CGST + 9% SGST)</option>
                <option value="28%">28% (14% CGST + 14% SGST)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Financial Year</label>
              <select
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
              >
                <option value="2025-26">FY 2025-26</option>
                <option value="2026-27">FY 2026-27 (Current)</option>
                <option value="2027-28">FY 2027-28</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Number Prefix</label>
              <input
                value={invoicePrefix}
                onChange={(e) => setInvoicePrefix(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800"
                placeholder="BNV/26-27/"
              />
              <p className="text-[11px] text-slate-400 mt-1">Preview: {invoicePrefix}0421</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Active GSTIN</label>
              <input
                value={activeBusiness.gstin}
                readOnly
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-600"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Invoice Print Template</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { name: "Modern GST", desc: "A4 clean layout with UPI QR, HSN summary & bank details" },
                { name: "Classic Tally-style", desc: "Traditional B2B accounting grid with signature box" },
                { name: "Thermal 80mm POS", desc: "Compact retail counter receipt for fast checkout" },
              ].map((tpl) => {
                const selected = invoiceTemplate === tpl.name;
                return (
                  <button
                    key={tpl.name}
                    type="button"
                    onClick={() => setInvoiceTemplate(tpl.name)}
                    className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      selected
                        ? "border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{tpl.name}</span>
                      {selected && (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{tpl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === "brand" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Bizniva Official Logo & Brand Assets</h3>
                <p className="text-xs text-slate-500">Vector SVG marks for Web, Mobile & PDF Invoices</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="/bizniva-logo.svg"
                  download="bizniva-logo.svg"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Download className="h-3.5 w-3.5" /> Full Logo SVG
                </a>
                <a
                  href="/bizniva-mark.svg"
                  download="bizniva-mark.svg"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> App Icon SVG
                </a>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex flex-col items-center justify-center gap-2">
                <BiznivaLogo size="lg" theme="light" />
                <span className="text-[11px] font-medium text-slate-500">Light Surface Lockup</span>
              </div>
              <div className="rounded-xl bg-slate-900 p-6 flex flex-col items-center justify-center gap-2">
                <BiznivaLogo size="lg" theme="dark" />
                <span className="text-[11px] font-medium text-slate-400">Dark Surface Lockup</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Brand Color Palette</h3>
              <p className="text-xs text-slate-500">Click any swatch to copy its hex token for custom invoice headers</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {brandSwatches.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      navigator.clipboard.writeText(sw.hex).catch(() => {});
                    }
                    onNotify(`Copied ${sw.name} (${sw.hex})`);
                  }}
                  className="rounded-xl border border-slate-200 p-3 text-left hover:border-indigo-300 transition cursor-pointer"
                >
                  <div className="h-12 w-full rounded-lg mb-2.5" style={{ backgroundColor: sw.hex }} />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{sw.name}</span>
                    <span className="text-[11px] font-mono text-slate-500">{sw.hex}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{sw.usage}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {branchModal && (
        <CrudModal
          title={editingBranch ? `Edit ${editingBranch.name}` : "Add Branch or Warehouse"}
          fields={[
            { key: "name", label: "Branch / Warehouse Name", required: true },
            { key: "type", label: "Type", type: "select", options: ["Branch + Store", "Warehouse", "Head Office"] },
            {
              key: "city",
              label: "City",
              type: "combobox",
              required: true,
              options: mergeOptions([], pluck(branches, "city"), pluck(businesses, "city")),
              placeholder: "Pick or type a city…",
            },
            { key: "manager", label: "Manager Name", required: true },
          ]}
          initialValues={
            editingBranch ? (editingBranch as unknown as Record<string, string | number | boolean>) : {}
          }
          onClose={() => {
            setBranchModal(false);
            setEditingBranch(null);
          }}
          onSubmit={(vals) => {
            if (editingBranch) {
              setBranches((prev) =>
                prev.map((x) =>
                  x.id === editingBranch.id
                    ? {
                        ...x,
                        name: String(vals.name),
                        type: vals.type as BranchItem["type"],
                        city: String(vals.city),
                        manager: String(vals.manager),
                      }
                    : x
                )
              );
              onNotify(`Updated branch ${vals.name}`);
            } else {
              setBranches((prev) => [
                ...prev,
                {
                  id: `br-${Date.now()}`,
                  name: String(vals.name),
                  type: vals.type as BranchItem["type"],
                  city: String(vals.city),
                  manager: String(vals.manager),
                  active: true,
                },
              ]);
              onNotify(`Added branch ${vals.name}`);
            }
          }}
        />
      )}

      {bizModal && (
        <CrudModal
          title="Register Additional Business (Multi-Tenant)"
          fields={[
            { key: "name", label: "Business Name", required: true },
            {
              key: "category",
              label: "Industry Type",
              type: "combobox",
              options: mergeOptions(INDUSTRIES, pluck(businesses, "category")),
              placeholder: "Pick or add an industry…",
            },
            { key: "gstin", label: "GSTIN", placeholder: "27AAA..." },
            {
              key: "city",
              label: "City",
              type: "combobox",
              required: true,
              options: mergeOptions([], pluck(businesses, "city"), pluck(branches, "city")),
              placeholder: "Pick or type a city…",
            },
            { key: "invoicePrefix", label: "Invoice Prefix", placeholder: "BIZ/26-27/" },
            { key: "logo", label: "Business Logo", type: "image", hint: "Appears on invoices, header & settings." },
          ]}
          onClose={() => setBizModal(false)}
          onSubmit={(vals) => {
            const newBiz: BusinessProfile = {
              id: `biz-${Date.now()}`,
              name: String(vals.name),
              category: String(vals.category),
              gstin: String(vals.gstin || "Pending GSTIN"),
              branchCount: 1,
              city: String(vals.city),
              plan: "Business",
              invoicePrefix: String(vals.invoicePrefix || "BNV/26-27/"),
              financialYear: "2026-27",
              phone: "+91 98000 00000",
              email: "owner@business.in",
              logo: typeof vals.logo === "string" ? vals.logo : undefined,
            };
            setBusinesses([...businesses, newBiz]);
            onNotify(`Registered new business "${newBiz.name}"`);
          }}
        />
      )}
    </div>
  );
}
