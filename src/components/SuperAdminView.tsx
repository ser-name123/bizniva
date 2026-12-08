"use client";

import React, { useState } from "react";
import {
  Building2,
  CreditCard,
  Cpu,
  ShieldCheck,
  Download,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Megaphone,
  LifeBuoy,
  Lock,
  Layers,
  Search,
  Pencil,
  Eye,
  PauseCircle,
  PlayCircle,
  TrendingUp,
  X,
  SlidersHorizontal,
  Sliders,
  ExternalLink,
  CalendarPlus,
  KeyRound,
  Tag,
  RefreshCw,
  Users,
  Webhook,
  PackageCheck,
  LayoutDashboard,
  Database,
} from "lucide-react";
import { SUPER_ADMIN_TENANTS } from "@/data/mockData";
import { exportToExcelCsv } from "@/utils/excelCsv";
import { CrudModal } from "./CrudModal";
import { TenantManageModal } from "./TenantManageModal";
import { AdminAiCopilot } from "./AdminAiCopilot";
import { Settings2, Sparkles as SparklesIcon } from "lucide-react";

export type AdminTab =
  | "overview"
  | "tenants"
  | "users"
  | "billing"
  | "plans"
  | "industry_templates"
  | "ai"
  | "automations"
  | "webhooks"
  | "tickets"
  | "broadcast"
  | "audit"
  | "settings";

export interface TenantUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Suspended";
}
export interface TenantBranch {
  id: string;
  name: string;
  city: string;
  gstin: string;
}
export interface TenantFeatures {
  ai: boolean;
  multiBranch: boolean;
  whatsapp: boolean;
  eInvoice: boolean;
  automation: boolean;
}
export interface TenantRecord {
  id: string;
  business: string;
  owner: string;
  city: string;
  plan: string;
  aiQueries: number;
  aiQuota: number;
  mrr: number;
  status: "Active" | "Trial" | "Suspended";
  expiry: string;
  usersCount: number;
  branchesCount: number;
  // Business-account data the platform owner can manage directly:
  gstin: string;
  phone: string;
  email: string;
  revenue: number;
  invoicesCount: number;
  productsCount: number;
  users: TenantUser[];
  branches: TenantBranch[];
  features: TenantFeatures;
}

const STATE_GST: Record<string, string> = {
  Pune: "27", "Delhi NCR": "07", Nashik: "27", Hyderabad: "36",
};
const planFeatures = (plan: string): TenantFeatures =>
  plan.includes("Enterprise")
    ? { ai: true, multiBranch: true, whatsapp: true, eInvoice: true, automation: true }
    : plan.includes("Business")
    ? { ai: true, multiBranch: true, whatsapp: true, eInvoice: true, automation: true }
    : plan.includes("Growth")
    ? { ai: true, multiBranch: false, whatsapp: true, eInvoice: false, automation: false }
    : { ai: false, multiBranch: false, whatsapp: false, eInvoice: false, automation: false };

const INITIAL_TENANTS: TenantRecord[] = SUPER_ADMIN_TENANTS.map((t, i) => {
  const usersCount = i === 3 ? 18 : i === 0 ? 6 : 3;
  const branchesCount = i === 3 ? 5 : i === 0 ? 2 : 1;
  const stateCode = STATE_GST[t.city] || "27";
  const slug = t.owner.split(" ")[0].toLowerCase();
  const domain = t.business.toLowerCase().replace(/[^a-z]/g, "").slice(0, 10) || "biz";
  const roles = ["Owner", "Accountant", "Cashier", "Store Manager", "Sales Staff"];
  const users: TenantUser[] = Array.from({ length: Math.min(usersCount, 6) }).map((_, u) => ({
    id: `${t.id}-u${u + 1}`,
    name: u === 0 ? t.owner : `${t.business.split(" ")[0]} ${roles[u] || "Staff"}`,
    email: u === 0 ? `${slug}@${domain}.in` : `${roles[u]?.toLowerCase().replace(/\s/g, "") || "staff"}@${domain}.in`,
    role: roles[u] || "Sales Staff",
    status: "Active",
  }));
  const branches: TenantBranch[] = Array.from({ length: branchesCount }).map((_, b) => ({
    id: `${t.id}-b${b + 1}`,
    name: b === 0 ? "Head Office" : `${t.city} Branch ${b}`,
    city: t.city,
    gstin: `${stateCode}ABCDE${1000 + i * 10 + b}F1Z${b}`,
  }));
  return {
    ...t,
    aiQuota: t.plan.includes("Enterprise") ? 5000 : t.plan.includes("Business") ? 1500 : t.plan.includes("Growth") ? 300 : 50,
    status: (t.status.includes("Trial") ? "Trial" : "Active") as TenantRecord["status"],
    expiry: i === 2 ? "19 Dec 2026 (11d left)" : "01 Jan 2027",
    usersCount,
    branchesCount,
    gstin: `${stateCode}ABCDE${1000 + i}F1Z5`,
    phone: `+91 98${(230000000 + i * 111111).toString().slice(0, 8)}`,
    email: `${slug}@${domain}.in`,
    revenue: [842000, 318000, 96000, 2140000][i] || 120000,
    invoicesCount: [417, 162, 38, 1290][i] || 40,
    productsCount: [284, 96, 42, 610][i] || 50,
    users,
    branches,
    features: planFeatures(t.plan),
  };
});

const MRR_MONTHS = [
  { month: "Jul", mrr: 4200 },
  { month: "Aug", mrr: 5100 },
  { month: "Sep", mrr: 5900 },
  { month: "Oct", mrr: 6850 },
  { month: "Nov", mrr: 7600 },
  { month: "Dec", mrr: 8496 },
];

export function SuperAdminView({
  tab,
  setTab,
  onNotify,
}: {
  tab: AdminTab;
  setTab: (t: AdminTab) => void;
  onNotify: (msg: string) => void;
}) {
  const [tenants, setTenants] = useState<TenantRecord[]>(INITIAL_TENANTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Trial" | "Suspended">("All");
  const [tenantModal, setTenantModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState<TenantRecord | null>(null);
  const [inspectTenant, setInspectTenant] = useState<TenantRecord | null>(null);
  const [manageTenantId, setManageTenantId] = useState<string | null>(null);
  const [copilotOpen, setCopilotOpen] = useState(false);

  // Real, growing action log — records actual platform-owner actions.
  const [actionLog, setActionLog] = useState<
    { time: string; actor: string; event: string; category: string }[]
  >([]);
  const logAction = (event: string, category: string) =>
    setActionLog((prev) =>
      [{ time: "Just now", actor: "Platform Owner", event, category }, ...prev].slice(0, 50)
    );

  // ---- Platform automation rules (evaluate against live tenants/billing) ----
  type PlatformTrigger = "trial_expiring" | "over_quota" | "failed_payment";
  const [platformRules, setPlatformRules] = useState<
    { id: string; name: string; trigger: PlatformTrigger; desc: string; action: string; active: boolean; runs: number }[]
  >([
    { id: "pa-1", name: "Auto-flag Expiring Trials", trigger: "trial_expiring", desc: "Trial / renewal expiring soon", action: "Extend all by +14 days", active: true, runs: 0 },
    { id: "pa-2", name: "Over-Quota AI Top-up", trigger: "over_quota", desc: "Tenant crossed monthly AI quota", action: "Add +500 AI quota", active: true, runs: 0 },
    { id: "pa-3", name: "Failed Payment Dunning", trigger: "failed_payment", desc: "SaaS invoice failed / pending", action: "Queue dunning reminder", active: true, runs: 0 },
  ]);
  const [autoHistory, setAutoHistory] = useState<
    { time: string; rule: string; detail: string; status: string }[]
  >([]);

  const evalPlatform = (
    trigger: PlatformTrigger
  ): { count: number; ids: string[]; summary: string } => {
    if (trigger === "trial_expiring") {
      const hits = tenants.filter((t) => t.status === "Trial" || /left|d\)/i.test(t.expiry));
      return { count: hits.length, ids: hits.map((t) => t.id), summary: hits.map((t) => t.business).slice(0, 4).join(", ") };
    }
    if (trigger === "over_quota") {
      const hits = tenants.filter((t) => t.aiQueries >= t.aiQuota);
      return { count: hits.length, ids: hits.map((t) => t.id), summary: hits.map((t) => `${t.business} (${t.aiQueries}/${t.aiQuota})`).slice(0, 4).join(", ") };
    }
    // failed_payment
    const hits = saasInvoices.filter((i) => i.status !== "Paid");
    return { count: hits.length, ids: hits.map((i) => i.id), summary: hits.map((i) => `${i.tenant} (${i.status})`).slice(0, 4).join(", ") };
  };

  const runPlatformRule = (rule: { id: string; name: string; trigger: PlatformTrigger; action: string }) => {
    const ev = evalPlatform(rule.trigger);
    setPlatformRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, runs: r.runs + 1 } : r)));
    if (ev.count === 0) {
      setAutoHistory((prev) => [{ time: "Just now", rule: rule.name, detail: "No matching tenants", status: "No matches" }, ...prev]);
      onNotify(`"${rule.name}" ran — nothing to do`);
      return;
    }
    if (rule.trigger === "trial_expiring") {
      setTenants((prev) => prev.map((t) => (ev.ids.includes(t.id) ? { ...t, expiry: "Extended (+14d)" } : t)));
      logAction(`Automation: extended ${ev.count} expiring tenant(s) +14d`, "Financial");
    } else if (rule.trigger === "over_quota") {
      setTenants((prev) => prev.map((t) => (ev.ids.includes(t.id) ? { ...t, aiQuota: t.aiQuota + 500 } : t)));
      logAction(`Automation: +500 AI quota to ${ev.count} over-quota tenant(s)`, "AI Guard");
    } else {
      logAction(`Automation: queued dunning for ${ev.count} failed/pending invoice(s)`, "Financial");
    }
    setAutoHistory((prev) => [
      { time: "Just now", rule: rule.name, detail: `${ev.count} matched: ${ev.summary}`, status: "Executed ✓" },
      ...prev,
    ]);
    onNotify(`"${rule.name}" executed on ${ev.count} tenant(s)`);
  };

  const runAllPlatformRules = () => platformRules.filter((r) => r.active).forEach((r) => runPlatformRule(r));

  const patchTenant = (id: string, patch: Partial<TenantRecord>) =>
    setTenants((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const [plans, setPlans] = useState([
    {
      id: "p1",
      name: "Starter",
      price: 499,
      businesses: 1,
      aiLimit: 50,
      features: { ai: false, multiBranch: false, whatsapp: false, eInvoice: false, automation: false },
    },
    {
      id: "p2",
      name: "Growth",
      price: 999,
      businesses: 2,
      aiLimit: 300,
      features: { ai: true, multiBranch: false, whatsapp: true, eInvoice: false, automation: false },
    },
    {
      id: "p3",
      name: "Business",
      price: 1999,
      businesses: 5,
      aiLimit: 1500,
      features: { ai: true, multiBranch: true, whatsapp: true, eInvoice: true, automation: true },
    },
    {
      id: "p4",
      name: "Enterprise",
      price: 4999,
      businesses: 99,
      aiLimit: 5000,
      features: { ai: true, multiBranch: true, whatsapp: true, eInvoice: true, automation: true },
    },
  ]);

  const [tickets, setTickets] = useState([
    { id: "TKT-401", tenant: "Sharma Electronics", subject: "WhatsApp Business API webhook setup", priority: "High", assignee: "DevOps", status: "Open" },
    { id: "TKT-400", tenant: "Sai Kirana Store", subject: "Excel product import HSN column mapping", priority: "Medium", assignee: "Support L1", status: "Open" },
    { id: "TKT-398", tenant: "Deccan Spice & Foods", subject: "Custom multi-branch GST report", priority: "Low", assignee: "Accountant Desk", status: "Resolved" },
  ]);
  const [ticketModal, setTicketModal] = useState(false);

  const [broadcasts, setBroadcasts] = useState([
    { id: "b1", title: "GST E-Invoice Phase 2 Beta", audience: "Business & Enterprise", channel: "In-App + Email", message: "Eligible businesses can now request IRP sandbox access.", date: "08 Dec 2026" },
    { id: "b2", title: "Scheduled Maintenance Window", audience: "All Tenants", channel: "In-App Banner", message: "Zero-downtime DB index upgrade on Sunday 2:00 AM IST.", date: "05 Dec 2026" },
  ]);
  const [bcTitle, setBcTitle] = useState("");
  const [bcAudience, setBcAudience] = useState("All Tenants");
  const [bcMsg, setBcMsg] = useState("");

  const [auditFilter, setAuditFilter] = useState("All");
  const [planFilter, setPlanFilter] = useState("All Plans");

  const [saasInvoices, setSaasInvoices] = useState([
    { id: "SAAS-2601", tenant: "Sharma Electronics", plan: "Business", amount: 1999, gst: 360, date: "01 Dec 2026", status: "Paid" },
    { id: "SAAS-2602", tenant: "Patel Hardware & Tools", plan: "Growth", amount: 999, gst: 180, date: "01 Dec 2026", status: "Paid" },
    { id: "SAAS-2603", tenant: "Deccan Spice & Foods", plan: "Enterprise", amount: 4999, gst: 900, date: "01 Dec 2026", status: "Pending" },
    { id: "SAAS-2604", tenant: "Sai Kirana Store", plan: "Starter", amount: 499, gst: 90, date: "28 Nov 2026", status: "Failed" },
  ]);

  const [coupons, setCoupons] = useState([
    { code: "LAUNCH50", discount: "50% OFF (3 mos)", used: 18, active: true },
    { code: "DIWALI20", discount: "20% OFF Annual", used: 42, active: true },
    { code: "GSTPRO10", discount: "10% OFF Business", used: 9, active: false },
  ]);
  const [couponModal, setCouponModal] = useState(false);
  const [planModal, setPlanModal] = useState(false);

  const [llmModel, setLlmModel] = useState("Gemini 2.5 Flash (Fast + Low Cost)");
  const [dailyCostCap, setDailyCostCap] = useState("2500");
  const [promptGuardEnabled, setPromptGuardEnabled] = useState(true);

  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowSignups, setAllowSignups] = useState(true);
  const [enforce2FA, setEnforce2FA] = useState(true);
  const [defaultTrialDays, setDefaultTrialDays] = useState("14");
  const [irpKey, setIrpKey] = useState("nic_irp_live_••••••••84a2");
  const [whatsappKey, setWhatsappKey] = useState("meta_bsp_live_••••••••91f0");
  const [razorpayKey, setRazorpayKey] = useState("rzp_live_••••••••39c4");

  const [platformUsers, setPlatformUsers] = useState([
    { id: "pu-1", name: "Aarav Mehta", email: "aarav@bizniva.in", role: "Platform Owner", scope: "All Tenants", twoFA: true, status: "Active" },
    { id: "pu-2", name: "Neha Kapoor", email: "neha.ops@bizniva.in", role: "Support Lead", scope: "Tickets & Trials", twoFA: true, status: "Active" },
    { id: "pu-3", name: "Vikram Joshi", email: "devops@bizniva.in", role: "DevOps & AI Admin", scope: "AI & Webhooks", twoFA: true, status: "Active" },
    { id: "pu-4", name: "Rajesh Sharma", email: "billing@sharmaelectronics.in", role: "Tenant Owner", scope: "Sharma Electronics", twoFA: true, status: "Active" },
  ]);
  const [userModal, setUserModal] = useState(false);
  const [adminUserTab, setAdminUserTab] = useState<"directory" | "roles">("directory");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("All Roles");
  const [adminRoleModal, setAdminRoleModal] = useState(false);
  const [adminRolesMatrix, setAdminRolesMatrix] = useState([
    { role: "Platform Owner", tenants: "Full", billing: "Full", plans: "Full", ai: "Full", security: "Full" },
    { role: "Support Lead", tenants: "Extend/Inspect", billing: "View Only", plans: "View Only", ai: "Quota Only", security: "Tickets Only" },
    { role: "DevOps & AI Admin", tenants: "Inspect", billing: "None", plans: "Feature Flags", ai: "Full", security: "Webhooks & Logs" },
    { role: "Finance Admin", tenants: "View Only", billing: "Full", plans: "Coupons & Pricing", ai: "Cost Reports", security: "Billing CSV" },
    { role: "Tenant Owner", tenants: "Own Business", billing: "Own Invoices", plans: "Upgrade Only", ai: "Own Copilot", security: "Own 2FA" },
  ]);

  const [packConfigs, setPackConfigs] = useState([
    { id: "pk-retail", name: "Retail Shop", tenants: 142, tier: "Starter+", enabled: true, modules: "POS, Barcode, UPI Counter" },
    { id: "pk-wholesale", name: "Wholesaler", tenants: 88, tier: "Growth+", enabled: true, modules: "Bulk Pricing, Credit Limits, Multi-Godown" },
    { id: "pk-dist", name: "Distributor", tenants: 54, tier: "Business+", enabled: true, modules: "Route Dispatch, GRN, E-Way Bill" },
    { id: "pk-service", name: "Service Business", tenants: 63, tier: "Starter+", enabled: true, modules: "SAC Codes, Job Cards, AMC" },
    { id: "pk-mfg", name: "Manufacturing", tenants: 31, tier: "Business+", enabled: true, modules: "BOM, Raw Material Ledger, Wastage" },
    { id: "pk-cafe", name: "Restaurant / Cafe", tenants: 19, tier: "Growth+", enabled: false, modules: "KOT, Table Floor, Recipe Stock" },
  ]);

  const [webhooks, setWebhooks] = useState([
    { id: "wh-1", event: "invoice.gst_irn_generated", url: "https://api.bizniva.in/hooks/irp", successRate: "99.9%", latency: "145ms", active: true },
    { id: "wh-2", event: "payment.upi_settled", url: "https://api.bizniva.in/hooks/razorpay", successRate: "100%", latency: "92ms", active: true },
    { id: "wh-3", event: "whatsapp.delivery_receipt", url: "https://api.bizniva.in/hooks/meta-bsp", successRate: "98.4%", latency: "230ms", active: true },
    { id: "wh-4", event: "tenant.subscription_renewed", url: "https://billing.bizniva.in/events", successRate: "100%", latency: "110ms", active: true },
  ]);
  const [webhookModal, setWebhookModal] = useState(false);

  const auditLogs = [
    { time: "13:40 IST", actor: "AI Tool (Sharma Electronics)", event: "billing.create_invoice_draft • Confirmed by Owner", category: "AI Guard" },
    { time: "12:15 IST", actor: "Auth Gateway", event: "OTP login verified for +91 98230 11223", category: "Security" },
    { time: "11:02 IST", actor: "Tenant Isolation Guard", event: "Zero cross-tenant query violations (24h)", category: "Compliance" },
    { time: "09:30 IST", actor: "Rajesh Sharma", event: "Invoice BNV/26-27/0417 partial payment ₹20,000", category: "Financial" },
    { time: "Yesterday", actor: "DPDP Privacy Engine", event: "Automated encrypted backup & recovery drill passed", category: "Compliance" },
  ];
  // Real owner actions first, then the system baseline.
  const mergedLogs = [...actionLog, ...auditLogs];

  const totalMrr = tenants.filter((t) => t.status !== "Suspended").reduce((a, t) => a + t.mrr, 0);
  const totalAiCalls = tenants.reduce((a, t) => a + t.aiQueries, 0);

  const filteredTenants = tenants.filter((t) => {
    const matchStatus = statusFilter === "All" || t.status === statusFilter;
    const matchPlan = planFilter === "All Plans" || t.plan.includes(planFilter);
    const matchSearch =
      t.business.toLowerCase().includes(search.toLowerCase()) ||
      t.owner.toLowerCase().includes(search.toLowerCase()) ||
      t.city.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchPlan && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Executive Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-3 w-3" /> Section 12 & 13 • SaaS Platform Owner Console
          </span>
          <h2 className="mt-2 text-xl font-extrabold">Bizniva Super Admin Control Center</h2>
          <p className="mt-0.5 text-xs text-slate-300">
            Multi-Tenant Subscriptions, Revenue Analytics, Feature Flags, AI Cost Guardrails, Support & DPDP Security
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCopilotOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <SparklesIcon className="h-4 w-4 text-emerald-300" /> Platform Copilot
          </button>
          <button
            onClick={() => {
              setEditingTenant(null);
              setTenantModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Onboard Tenant
          </button>
          <button
            onClick={() => {
              exportToExcelCsv(
                "bizniva_saas_tenants.csv",
                ["Business", "Owner", "City", "Plan", "Users", "Branches", "AI Queries", "MRR (INR)", "Status", "Expiry"],
                tenants.map((t) => [t.business, t.owner, t.city, t.plan, t.usersCount, t.branchesCount, t.aiQueries, t.mrr, t.status, t.expiry])
              );
              onNotify("Exported SaaS tenants to Excel/CSV");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export Excel
          </button>
        </div>
      </div>

      {/* KPIs + MRR Growth */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Registered Businesses</span>
            <Building2 className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{tenants.length}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            {tenants.filter((t) => t.status === "Active").length} Active • {tenants.filter((t) => t.status === "Trial").length} Trial
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Monthly Recurring Revenue</span>
            <CreditCard className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">₹{totalMrr.toLocaleString("en-IN")}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> +11.8% vs Nov
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>AI & API Calls (MTD)</span>
            <Cpu className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalAiCalls.toLocaleString("en-IN")}</p>
          <p className="text-[11px] text-slate-400 mt-1">Est. LLM Cost: ₹{(totalAiCalls * 0.45).toFixed(0)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Open Support Tickets</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {tickets.filter((t) => t.status === "Open").length}
          </p>
          <p className="text-[11px] text-amber-600 font-semibold mt-1">Avg SLA: 1.8 hrs</p>
        </div>
      </div>

      {/* Platform Telemetry Strip (replaces redundant tab bar) */}
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            <span className="text-slate-400">ARR:</span>{" "}
            <strong className="text-slate-900">₹{(totalMrr * 12).toLocaleString("en-IN")}</strong>
          </span>
          <span>
            <span className="text-slate-400">NRR:</span>{" "}
            <strong className="text-emerald-600">108.4%</strong>
          </span>
          <span>
            <span className="text-slate-400">Monthly Churn:</span>{" "}
            <strong className="text-slate-900">1.8%</strong>
          </span>
          <span>
            <span className="text-slate-400">AI Gross Margin:</span>{" "}
            <strong className="text-indigo-700">78.4%</strong>
          </span>
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          Use left sidebar or <kbd className="rounded border border-slate-200 px-1 py-0.5 text-[10px] font-mono text-slate-600">Ctrl+K</kbd> to switch modules
        </span>
      </div>

      {/* TAB 0: PLATFORM OVERVIEW COMMAND CENTER */}
      {tab === "overview" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Revenue by Plan */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">MRR Breakdown by Plan</h3>
                <span className="text-[11px] font-bold text-indigo-600">₹{totalMrr.toLocaleString("en-IN")}/mo</span>
              </div>
              <div className="space-y-3">
                {plans.map((pl) => {
                  const count = tenants.filter((t) => t.plan.includes(pl.name)).length;
                  const rev = tenants.filter((t) => t.plan.includes(pl.name)).reduce((a, t) => a + t.mrr, 0);
                  const pct = totalMrr > 0 ? Math.round((rev / totalMrr) * 100) : 0;
                  return (
                    <div key={pl.id} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-700">{pl.name} ({count} tenants)</span>
                        <span className="font-bold text-slate-900">₹{rev.toLocaleString("en-IN")} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${Math.max(4, pct)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Admin Actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Quick Platform Actions</h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    setEditingTenant(null);
                    setTenantModal(true);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-indigo-600 mb-1" />
                  <p className="font-bold text-slate-900">Onboard Tenant</p>
                  <p className="text-[10px] text-slate-500">Provision new business</p>
                </button>
                <button
                  onClick={() => setTab("users")}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer"
                >
                  <Users className="h-4 w-4 text-emerald-600 mb-1" />
                  <p className="font-bold text-slate-900">Manage Admins</p>
                  <p className="text-[10px] text-slate-500">Roles & 2FA status</p>
                </button>
                <button
                  onClick={() => setTab("webhooks")}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer"
                >
                  <Webhook className="h-4 w-4 text-violet-600 mb-1" />
                  <p className="font-bold text-slate-900">API & Webhooks</p>
                  <p className="text-[10px] text-slate-500">India Stack endpoints</p>
                </button>
                <button
                  onClick={() => setTab("settings")}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer"
                >
                  <Database className="h-4 w-4 text-amber-600 mb-1" />
                  <p className="font-bold text-slate-900">System & Keys</p>
                  <p className="text-[10px] text-slate-500">Maintenance & IRP</p>
                </button>
              </div>
            </div>

            {/* Live Platform Event Stream */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Live Platform Activity</h3>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Live</span>
              </div>
              <div className="space-y-2.5 text-xs">
                {mergedLogs.slice(0, 4).map((l, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-50 p-2.5 flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-800">{l.actor}</p>
                      <p className="text-[11px] text-slate-500">{l.event}</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">{l.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PLATFORM USERS & ADMINS */}
      {tab === "users" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] text-slate-500">Platform Staff & Owners</p>
              <p className="text-xl font-extrabold text-slate-900 mt-0.5">{platformUsers.length}</p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                {platformUsers.filter((u) => u.status === "Active").length} Active
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] text-slate-500">Admin Roles Configured</p>
              <p className="text-xl font-extrabold text-indigo-700 mt-0.5">{adminRolesMatrix.length} Roles</p>
              <p className="text-[11px] text-slate-400 mt-0.5">SaaS RBAC enforced</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] text-slate-500">2FA Adoption</p>
              <p className="text-xl font-extrabold text-emerald-600 mt-0.5">
                {Math.round((platformUsers.filter((u) => u.twoFA).length / Math.max(1, platformUsers.length)) * 100)}%
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Hardware / OTP verified</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] text-slate-500">Revoked / Suspended</p>
              <p className="text-xl font-extrabold text-rose-600 mt-0.5">
                {platformUsers.filter((u) => u.status !== "Active").length}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Zero-trust session guard</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setAdminUserTab("directory")}
                className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                  adminUserTab === "directory"
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Staff & Admins Directory ({platformUsers.length})
              </button>
              <button
                onClick={() => setAdminUserTab("roles")}
                className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                  adminUserTab === "roles"
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Admin Role & Permission Matrix ({adminRolesMatrix.length})
              </button>
            </div>
            {adminUserTab === "directory" ? (
              <button
                onClick={() => setUserModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Invite Platform Admin
              </button>
            ) : (
              <button
                onClick={() => setAdminRoleModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Create Admin Role
              </button>
            )}
          </div>

          {adminUserTab === "directory" && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 w-full sm:w-52"
                >
                  <option>All Roles</option>
                  {adminRolesMatrix.map((r) => (
                    <option key={r.role}>{r.role}</option>
                  ))}
                </select>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search admin name, email or scope..."
                    className="w-full text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">User & Email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Scope</th>
                      <th className="px-4 py-3">2FA Security</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {platformUsers
                      .filter((u) => {
                        const mr = userRoleFilter === "All Roles" || u.role === userRoleFilter;
                        const ms =
                          u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
                          u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                          u.scope.toLowerCase().includes(userSearch.toLowerCase());
                        return mr && ms;
                      })
                      .map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <p className="font-bold text-slate-900">{u.name}</p>
                            <p className="text-[11px] text-slate-400">{u.email}</p>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              onChange={(e) => {
                                setPlatformUsers((prev) =>
                                  prev.map((x) => (x.id === u.id ? { ...x, role: e.target.value } : x))
                                );
                                onNotify(`Updated role for ${u.name} to ${e.target.value}`);
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                            >
                              {adminRolesMatrix.map((r) => (
                                <option key={r.role}>{r.role}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{u.scope}</td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => {
                                setPlatformUsers((prev) =>
                                  prev.map((x) => (x.id === u.id ? { ...x, twoFA: !x.twoFA } : x))
                                );
                                onNotify(`Toggled 2FA for ${u.name}`);
                              }}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                                u.twoFA ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {u.twoFA ? "2FA Verified" : "Pending"}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                u.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-1">
                            <button
                              onClick={() => onNotify(`Sent password reset link to ${u.email}`)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              Reset Pass
                            </button>
                            <button
                              onClick={() => {
                                setPlatformUsers((prev) =>
                                  prev.map((x) =>
                                    x.id === u.id
                                      ? { ...x, status: x.status === "Active" ? "Revoked" : "Active" }
                                      : x
                                  )
                                );
                                onNotify(`${u.name} access ${u.status === "Active" ? "revoked" : "restored"}`);
                              }}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              {u.status === "Active" ? "Revoke" : "Restore"}
                            </button>
                            <button
                              onClick={() => {
                                setPlatformUsers((prev) => prev.filter((x) => x.id !== u.id));
                                onNotify(`Removed ${u.name}`);
                              }}
                              className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminUserTab === "roles" && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900">SaaS Admin Role & Permission Matrix</h3>
                </div>
                <span className="text-[11px] text-slate-400">Live-edit permissions per platform role</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5">Admin Role</th>
                      <th className="px-4 py-2.5">Tenants & Trials</th>
                      <th className="px-4 py-2.5">Billing & Refunds</th>
                      <th className="px-4 py-2.5">Plans & Flags</th>
                      <th className="px-4 py-2.5">AI & Webhooks</th>
                      <th className="px-4 py-2.5">Security & Keys</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {adminRolesMatrix.map((rm) => (
                      <tr key={rm.role} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-bold text-slate-900">{rm.role}</td>
                        {(["tenants", "billing", "plans", "ai", "security"] as const).map((col) => (
                          <td key={col} className="px-4 py-2">
                            <select
                              value={rm[col]}
                              onChange={(e) => {
                                setAdminRolesMatrix((prev) =>
                                  prev.map((x) => (x.role === rm.role ? { ...x, [col]: e.target.value } : x))
                                );
                                onNotify(`Updated ${col} access for ${rm.role}`);
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                            >
                              <option>{rm[col]}</option>
                              <option>Full</option>
                              <option>View Only</option>
                              <option>None</option>
                            </select>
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
      )}

      {/* TAB: INDUSTRY PACKS MANAGER */}
      {tab === "industry_templates" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Global Industry Packs & Module Templates</h3>
              <p className="text-xs text-slate-500">Control which vertical packs are available for tenants on signup & Business OS</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              {packConfigs.filter((p) => p.enabled).length} / {packConfigs.length} Active Globally
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {packConfigs.map((pk) => (
              <div key={pk.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{pk.name}</h4>
                    <p className="text-[11px] text-indigo-600 font-semibold">{pk.tenants} active businesses</p>
                  </div>
                  <button
                    onClick={() => {
                      setPackConfigs((prev) =>
                        prev.map((x) => (x.id === pk.id ? { ...x, enabled: !x.enabled } : x))
                      );
                      onNotify(`${pk.name} pack ${pk.enabled ? "disabled" : "enabled"} globally`);
                    }}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                      pk.enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {pk.enabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
                <p className="text-xs text-slate-500">{pk.modules}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                  <span className="text-slate-400">Min Plan Tier:</span>
                  <select
                    value={pk.tier}
                    onChange={(e) => {
                      setPackConfigs((prev) =>
                        prev.map((x) => (x.id === pk.id ? { ...x, tier: e.target.value } : x))
                      );
                      onNotify(`Updated ${pk.name} min tier to ${e.target.value}`);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 font-semibold text-slate-700"
                  >
                    <option>Starter+</option>
                    <option>Growth+</option>
                    <option>Business+</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: API, WEBHOOKS & INTEGRATIONS */}
      {tab === "webhooks" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Platform Webhooks & India Stack Endpoints</h3>
              <p className="text-xs text-slate-500">Monitor event delivery, test webhook endpoints & manage API gateways</p>
            </div>
            <button
              onClick={() => setWebhookModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Webhook Endpoint
            </button>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Event Topic</th>
                  <th className="px-4 py-3">Endpoint URL</th>
                  <th className="px-4 py-3">Success / Latency</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {webhooks.map((wh) => (
                  <tr key={wh.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-700">{wh.event}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">{wh.url}</td>
                    <td className="px-4 py-3 text-slate-600">{wh.successRate} • {wh.latency}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${wh.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {wh.active ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button
                        onClick={() => onNotify(`200 OK — Pinged ${wh.event} (${wh.latency})`)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                      >
                        Test Ping
                      </button>
                      <button
                        onClick={() => {
                          setWebhooks((prev) =>
                            prev.map((x) => (x.id === wh.id ? { ...x, active: !x.active } : x))
                          );
                          onNotify(`${wh.event} ${wh.active ? "paused" : "activated"}`);
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        {wh.active ? "Pause" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 1: TENANTS + MRR CHART */}
      {tab === "tenants" && (
        <div className="space-y-5">
          {/* MRR Growth Mini Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Revenue & Subscription Analytics (6 Months)</h3>
                <p className="text-xs text-slate-500">Monthly Recurring Revenue (MRR) growth across all plans</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                Trial Conversion: 74%
              </span>
            </div>
            <div className="grid grid-cols-6 gap-3 items-end h-28 pt-2">
              {MRR_MONTHS.map((m) => (
                <div key={m.month} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-bold text-slate-600">₹{m.mrr}</span>
                  <div
                    style={{ height: `${(m.mrr / 9000) * 100}%` }}
                    className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-indigo-600 to-blue-500"
                  />
                  <span className="text-[10px] font-semibold text-slate-400">{m.month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Search & Status Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Active", "Trial", "Suspended"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    statusFilter === st
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option>All Plans</option>
                <option>Starter</option>
                <option>Growth</option>
                <option>Business</option>
                <option>Enterprise</option>
              </select>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 w-full sm:w-64">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search business, owner or city..."
                  className="w-full text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Tenants Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Business & City</th>
                    <th className="px-4 py-3">Plan & Renewal</th>
                    <th className="px-4 py-3 text-center">Users / Branches</th>
                    <th className="px-4 py-3 text-right">AI Quota</th>
                    <th className="px-4 py-3 text-right">MRR</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTenants.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{t.business}</p>
                        <p className="text-[11px] text-slate-400">{t.owner} • {t.city}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-indigo-700">{t.plan}</p>
                        <p className="text-[10px] text-slate-400">Exp: {t.expiry}</p>
                      </td>
                      <td className="px-4 py-3.5 text-center text-slate-600">
                        {t.usersCount} / {t.branchesCount}
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-600">
                        {t.aiQueries} / {t.aiQuota}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                        ₹{t.mrr.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            t.status === "Active"
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : t.status === "Trial"
                              ? "bg-amber-50 border-amber-200 text-amber-700"
                              : "bg-rose-50 border-rose-200 text-rose-700"
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href="/?tab=sales"
                            onClick={() => onNotify(`Impersonating ${t.business} Business OS`)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 cursor-pointer"
                            title="Open Business OS (Impersonate)"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            onClick={() => {
                              setTenants((prev) =>
                                prev.map((x) =>
                                  x.id === t.id ? { ...x, expiry: "Extended (+14d)" } : x
                                )
                              );
                              onNotify(`Extended trial/renewal +14 days for ${t.business}`);
                              logAction(`Extended +14 days for ${t.business}`, "Financial");
                            }}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                            title="Extend +14 Days"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setInspectTenant(t)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                            title="Inspect Tenant"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setManageTenantId(t.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                            title="Manage Business Account (users, branches, plan, billing)"
                          >
                            <Settings2 className="h-3 w-3" /> Manage
                          </button>
                          <button
                            onClick={() => {
                              setEditingTenant(t);
                              setTenantModal(true);
                            }}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                            title="Edit Plan / Quota"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setTenants((prev) =>
                                prev.map((x) =>
                                  x.id === t.id
                                    ? { ...x, status: x.status === "Suspended" ? "Active" : "Suspended" }
                                    : x
                                )
                              );
                              onNotify(`${t.business} status toggled`);
                              logAction(
                                `${t.business} ${t.status === "Suspended" ? "activated" : "suspended"}`,
                                "Security"
                              );
                            }}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-50 hover:text-amber-600 cursor-pointer"
                            title={t.status === "Suspended" ? "Activate" : "Suspend"}
                          >
                            {t.status === "Suspended" ? (
                              <PlayCircle className="h-3.5 w-3.5" />
                            ) : (
                              <PauseCircle className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setTenants((prev) => prev.filter((x) => x.id !== t.id));
                              onNotify(`Removed tenant ${t.business}`);
                              logAction(`Deleted tenant ${t.business}`, "Compliance");
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: SAAS BILLING & COUPONS */}
      {tab === "billing" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-medium text-slate-500">Collected This Month</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums">
                ₹{saasInvoices.filter((i) => i.status === "Paid").reduce((a, i) => a + i.amount + i.gst, 0).toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Includes 18% SaaS GST</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-medium text-slate-500">Pending / Failed Renewals</p>
              <p className="mt-1 text-xl font-extrabold text-amber-600 tabular-nums">
                {saasInvoices.filter((i) => i.status !== "Paid").length} Invoices
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Auto-retry & dunning active</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-medium text-slate-500">Active Promo Coupons</p>
              <p className="mt-1 text-xl font-extrabold text-indigo-700 tabular-nums">
                {coupons.filter((c) => c.active).length} / {coupons.length}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">69 redemptions MTD</p>
            </div>
          </div>

          {/* SaaS Subscription Invoices */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">SaaS Subscription Invoices</h3>
              <button
                onClick={() => {
                  exportToExcelCsv(
                    "bizniva_saas_billing.csv",
                    ["Invoice", "Tenant", "Plan", "Amount", "GST", "Date", "Status"],
                    saasInvoices.map((i) => [i.id, i.tenant, i.plan, i.amount, i.gst, i.date, i.status])
                  );
                  onNotify("Exported SaaS Billing CSV");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
              >
                <Download className="h-3.5 w-3.5" /> Export Billing CSV
              </button>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Invoice #</th>
                  <th className="px-4 py-3">Tenant Business</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3 text-right">Amount + GST</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {saasInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-700">{inv.id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {inv.tenant}
                      <span className="block text-[10px] font-normal text-slate-400">{inv.date}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{inv.plan}</td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      ₹{(inv.amount + inv.gst).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          inv.status === "Paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : inv.status === "Pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {inv.status !== "Paid" ? (
                        <button
                          onClick={() => {
                            setSaasInvoices((prev) =>
                              prev.map((x) => (x.id === inv.id ? { ...x, status: "Paid" } : x))
                            );
                            onNotify(`Marked ${inv.id} (${inv.tenant}) as Paid`);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" /> Collect / Mark Paid
                        </button>
                      ) : (
                        <button
                          onClick={() => onNotify(`Downloaded GST receipt ${inv.id}.pdf`)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          Receipt PDF
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Promo Coupons Manager */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Promo Coupons & Discounts</h3>
              </div>
              <button
                onClick={() => setCouponModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Create Coupon
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {coupons.map((cp) => (
                <div key={cp.code} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-extrabold text-indigo-700">{cp.code}</p>
                    <p className="text-xs font-semibold text-slate-900 mt-0.5">{cp.discount}</p>
                    <p className="text-[11px] text-slate-500 mt-1">Used {cp.used} times</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setCoupons((prev) =>
                          prev.map((x) => (x.code === cp.code ? { ...x, active: !x.active } : x))
                        );
                        onNotify(`Coupon ${cp.code} ${cp.active ? "paused" : "activated"}`);
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                        cp.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {cp.active ? "Active" : "Paused"}
                    </button>
                    <button
                      onClick={() => {
                        setCoupons((prev) => prev.filter((x) => x.code !== cp.code));
                        onNotify(`Deleted coupon ${cp.code}`);
                      }}
                      className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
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

      {/* TAB 2: PLANS & FEATURE ACCESS CONTROLS */}
      {tab === "plans" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Configure subscription pricing, business limits, AI quotas & per-plan feature flags
            </p>
            <button
              onClick={() => setPlanModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Create Custom Plan
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((pl) => (
            <div key={pl.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">{pl.name}</h3>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                  {pl.price === 4999 ? "Custom" : `₹${pl.price}/mo`}
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Max Businesses</span>
                  <span className="font-bold">{pl.businesses}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">AI Monthly Quota</span>
                  <span className="font-bold text-emerald-700">{pl.aiLimit} calls</span>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Feature Access Controls
                </p>
                {(
                  [
                    ["ai", "AI Business Assistant"],
                    ["multiBranch", "Multi-Branch & Warehouses"],
                    ["whatsapp", "WhatsApp Business API"],
                    ["eInvoice", "GST e-Invoice / IRP"],
                    ["automation", "Automation Builder"],
                  ] as const
                ).map(([fKey, fLabel]) => (
                  <label key={fKey} className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700">{fLabel}</span>
                    <input
                      type="checkbox"
                      checked={pl.features[fKey]}
                      onChange={() => {
                        setPlans((prev) =>
                          prev.map((x) =>
                            x.id === pl.id
                              ? { ...x, features: { ...x.features, [fKey]: !x.features[fKey] } }
                              : x
                          )
                        );
                        onNotify(`Updated ${fLabel} on ${pl.name} plan`);
                      }}
                      className="h-4 w-4 accent-indigo-600 rounded"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
          </div>
        </div>
      )}

      {/* TAB 3: AI & API MONITORING */}
      {tab === "ai" && (
        <div className="space-y-4">
          {/* 4 Live AI Telemetry Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] text-slate-500">Avg LLM Latency (p95)</p>
              <p className="text-lg font-extrabold text-slate-900 mt-0.5">420 ms</p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">99.94% tool success</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] text-slate-500">Token Burn (MTD)</p>
              <p className="text-lg font-extrabold text-indigo-700 mt-0.5">1.42M tokens</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Cached prompts: 41%</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] text-slate-500">AI Gross Margin</p>
              <p className="text-lg font-extrabold text-emerald-600 mt-0.5">78.4%</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Avg ₹0.45 / tool call</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] text-slate-500">Blocked Injections</p>
              <p className="text-lg font-extrabold text-rose-600 mt-0.5">14 Blocked</p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">0 cross-tenant leaks</p>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" />
              <div>
                <p className="text-xs font-bold text-emerald-950">
                  AI Prompt-Injection & Unauthorized Tool-Execution Guard: {promptGuardEnabled ? "ACTIVE" : "PAUSED"}
                </p>
                <p className="text-[11px] text-emerald-800">
                  All LLM tool calls validated against tenant JWT scope & confirmation rules.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white">
                0 Violations
              </span>
              <button
                onClick={() => {
                  setPromptGuardEnabled(!promptGuardEnabled);
                  onNotify(`AI Guardrail ${!promptGuardEnabled ? "enabled" : "paused"}`);
                }}
                className="rounded-xl border border-emerald-300 bg-white px-3 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 cursor-pointer"
              >
                {promptGuardEnabled ? "Pause Guard" : "Enable Guard"}
              </button>
            </div>
          </div>

          {/* Global LLM Router & Cost Guardrails */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Global LLM Router & Cost Caps</h3>
                <p className="text-xs text-slate-500">Control default AI model routing and daily platform spend ceiling</p>
              </div>
              <button
                onClick={() => onNotify(`Saved AI Router (${llmModel}, ₹${dailyCostCap}/day cap)`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Apply AI Policy
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Primary LLM Model</label>
                <select
                  value={llmModel}
                  onChange={(e) => setLlmModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
                >
                  <option>Gemini 2.5 Flash (Fast + Low Cost)</option>
                  <option>Gemini 2.5 Pro (Complex Reasoning)</option>
                  <option>Hybrid Auto-Router (Flash + Pro)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Daily Platform AI Cost Cap (₹)</label>
                <input
                  type="number"
                  value={dailyCostCap}
                  onChange={(e) => setDailyCostCap(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Per-Tenant AI & API Usage</h3>
            <div className="space-y-3.5">
              {tenants.map((t) => {
                const pct = Math.min(100, Math.round((t.aiQueries / t.aiQuota) * 100));
                return (
                  <div key={t.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {t.business} <span className="text-slate-400">({t.plan})</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">
                          {t.aiQueries} / {t.aiQuota} calls • ₹{(t.aiQueries * 0.45).toFixed(0)}
                        </span>
                        <button
                          onClick={() => {
                            setTenants((prev) =>
                              prev.map((x) => (x.id === t.id ? { ...x, aiQuota: x.aiQuota + 500 } : x))
                            );
                            onNotify(`Increased AI quota (+500) for ${t.business}`);
                            logAction(`+500 AI quota for ${t.business}`, "AI Guard");
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                        >
                          <SlidersHorizontal className="h-3 w-3" /> +500 Quota
                        </button>
                        <button
                          onClick={() => {
                            setTenants((prev) =>
                              prev.map((x) => (x.id === t.id ? { ...x, aiQueries: 0 } : x))
                            );
                            onNotify(`Reset monthly AI counter for ${t.business}`);
                          }}
                          className="rounded-lg border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Tool-Call Distribution & Latency */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Top AI Tool Executions & Latency</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                { tool: "billing.create_invoice_draft", calls: 682, latency: "380ms", ok: "99.8%" },
                { tool: "inventory.check_low_stock", calls: 540, latency: "210ms", ok: "100%" },
                { tool: "reports.gst_summary", calls: 412, latency: "510ms", ok: "99.5%" },
                { tool: "whatsapp.send_reminder", calls: 310, latency: "460ms", ok: "99.1%" },
              ].map((tl) => (
                <div key={tl.tool} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                  <p className="font-mono text-[11px] font-bold text-indigo-700 truncate">{tl.tool}</p>
                  <p className="text-sm font-extrabold text-slate-900">{tl.calls} calls</p>
                  <p className="text-[11px] text-slate-500">{tl.latency} avg • {tl.ok} ok</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PLATFORM AUTOMATIONS */}
      {tab === "automations" && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Platform Automation Engine</h3>
              <p className="text-xs text-slate-500">
                Event rules evaluated against live tenants & SaaS billing — expiring trials, over-quota, failed payments
              </p>
            </div>
            <button
              onClick={runAllPlatformRules}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
            >
              <SparklesIcon className="h-4 w-4" /> Run All Active Rules
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {platformRules.map((r) => {
              const ev = evalPlatform(r.trigger);
              return (
                <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">{r.name}</h4>
                      <button
                        onClick={() =>
                          setPlatformRules((prev) => prev.map((x) => (x.id === r.id ? { ...x, active: !x.active } : x)))
                        }
                        className={`h-5 w-9 rounded-full p-0.5 transition-colors cursor-pointer ${r.active ? "bg-indigo-600" : "bg-slate-300"}`}
                      >
                        <div className={`h-4 w-4 rounded-full bg-white transition-transform ${r.active ? "translate-x-4" : "translate-x-0"}`} />
                      </button>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5 text-xs">
                      <span className="font-bold text-indigo-600">WHEN: </span>
                      <span className="text-slate-700">{r.desc}</span>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5 text-xs">
                      <span className="font-bold text-emerald-600">ACTION: </span>
                      <span className="text-slate-700">{r.action}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">Ran {r.runs}×</span>
                      <span className={`rounded-full px-2 py-0.5 font-bold ${ev.count > 0 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                        {ev.count > 0 ? `${ev.count} match${ev.count === 1 ? "" : "es"} now` : "0 matches"}
                      </span>
                    </div>
                    <button
                      onClick={() => runPlatformRule(r)}
                      className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-600 cursor-pointer"
                    >
                      Run Now →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Automation Execution History</h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Rule</th>
                  <th className="px-4 py-3">Detail</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {autoHistory.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-400">
                      No runs yet. Use &quot;Run Now&quot; or &quot;Run All Active Rules&quot; to evaluate live tenants.
                    </td>
                  </tr>
                )}
                {autoHistory.map((h, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-slate-500">{h.time}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{h.rule}</td>
                    <td className="px-4 py-3 text-slate-600">{h.detail}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${h.status === "Executed ✓" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {h.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SUPPORT TICKETS */}
      {tab === "tickets" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setTicketModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Create Support Ticket
            </button>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Ticket #</th>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((tk) => (
                  <tr key={tk.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-600">{tk.id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{tk.tenant}</td>
                    <td className="px-4 py-3 text-slate-700">{tk.subject}</td>
                    <td className="px-4 py-3 text-slate-500">{tk.assignee} ({tk.priority})</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          tk.status === "Open" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {tk.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          const next = tk.status === "Open" ? "Resolved" : "Open";
                          setTickets((p) => p.map((x) => (x.id === tk.id ? { ...x, status: next } : x)));
                          onNotify(`${tk.id} marked ${next}`);
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                          tk.status === "Open"
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "border border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {tk.status === "Open" ? "Mark Resolved" : "Reopen"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: PLATFORM NOTIFICATIONS */}
      {tab === "broadcast" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!bcTitle.trim() || !bcMsg.trim()) return;
              setBroadcasts((p) => [
                { id: `b-${Date.now()}`, title: bcTitle, audience: bcAudience, channel: "In-App + Email", message: bcMsg, date: "08 Dec 2026" },
                ...p,
              ]);
              setBcTitle("");
              setBcMsg("");
              onNotify(`Broadcast sent to ${bcAudience}!`);
            }}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Title</label>
              <input
                type="text"
                value={bcTitle}
                onChange={(e) => setBcTitle(e.target.value)}
                placeholder="e.g., New GSTR-1 Export"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Target Audience</label>
              <select
                value={bcAudience}
                onChange={(e) => setBcAudience(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option>All Tenants</option>
                <option>Trial Users</option>
                <option>Business & Enterprise</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Message</label>
              <input
                type="text"
                value={bcMsg}
                onChange={(e) => setBcMsg(e.target.value)}
                placeholder="Announcement message..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Send Broadcast
            </button>
          </form>

          <div className="space-y-2.5">
            {broadcasts.map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-slate-900">{b.title}</p>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                      {b.audience}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{b.message}</p>
                </div>
                <button
                  onClick={() => setBroadcasts((p) => p.filter((x) => x.id !== b.id))}
                  className="rounded p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: AUDIT & SECURITY LOGS */}
      {tab === "audit" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {["All", "Security", "Compliance", "AI Guard", "Financial"].map((c) => (
                <button
                  key={c}
                  onClick={() => setAuditFilter(c)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    auditFilter === c ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                exportToExcelCsv(
                  "bizniva_security_audit_logs.csv",
                  ["Time", "Actor", "Event", "Category"],
                  mergedLogs.map((l) => [l.time, l.actor, l.event, l.category])
                );
                onNotify("Exported Security & Audit Logs");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> Export Audit CSV
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Actor / Subsystem</th>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mergedLogs
                  .filter((l) => auditFilter === "All" || l.category === auditFilter)
                  .map((l, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-slate-500">{l.time}</td>
                      <td className="px-5 py-3 font-semibold text-slate-900">{l.actor}</td>
                      <td className="px-5 py-3 text-slate-700">{l.event}</td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                          {l.category}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 8: PLATFORM SETTINGS & INDIA STACK KEYS */}
      {tab === "settings" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Global Platform Controls & Security</h3>
                <p className="text-xs text-slate-500">System-wide switches for signups, maintenance, trial duration & 2FA</p>
              </div>
              <button
                onClick={() => onNotify("Saved global platform controls")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Save Global Controls
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="rounded-xl border border-slate-200 p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50">
                <div>
                  <p className="text-xs font-bold text-slate-900">Maintenance Mode</p>
                  <p className="text-[11px] text-slate-500">Show maintenance banner & block non-admin writes</p>
                </div>
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={() => {
                    setMaintenanceMode(!maintenanceMode);
                    onNotify(`Maintenance Mode ${!maintenanceMode ? "ENABLED" : "disabled"}`);
                  }}
                  className="h-4 w-4 accent-rose-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50">
                <div>
                  <p className="text-xs font-bold text-slate-900">Allow New Business Signups</p>
                  <p className="text-[11px] text-slate-500">Enable public self-serve onboarding on /signup</p>
                </div>
                <input
                  type="checkbox"
                  checked={allowSignups}
                  onChange={() => {
                    setAllowSignups(!allowSignups);
                    onNotify(`New Signups ${!allowSignups ? "enabled" : "paused"}`);
                  }}
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50">
                <div>
                  <p className="text-xs font-bold text-slate-900">Enforce 2FA for Business Owners</p>
                  <p className="text-[11px] text-slate-500">Require OTP / Authenticator on sensitive exports</p>
                </div>
                <input
                  type="checkbox"
                  checked={enforce2FA}
                  onChange={() => setEnforce2FA(!enforce2FA)}
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>

              <div className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-900">Default Free Trial Days</p>
                  <p className="text-[11px] text-slate-500">Applied to newly onboarded tenants</p>
                </div>
                <select
                  value={defaultTrialDays}
                  onChange={(e) => setDefaultTrialDays(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                >
                  <option value="7">7 Days</option>
                  <option value="14">14 Days</option>
                  <option value="30">30 Days</option>
                </select>
              </div>
            </div>
          </div>

          {/* India Stack Master API Keys */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">India Stack & Payment Gateway Master Keys</h3>
                  <p className="text-xs text-slate-500">Encrypted platform credentials for GST IRP, WhatsApp BSP & UPI</p>
                </div>
              </div>
              <button
                onClick={() => onNotify("Verified & rotated India Stack API keys")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Verify & Save Keys
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">GST e-Invoice IRP Key</label>
                <input
                  value={irpKey}
                  onChange={(e) => setIrpKey(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Business BSP Token</label>
                <input
                  value={whatsappKey}
                  onChange={(e) => setWhatsappKey(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Razorpay / UPI Webhook Secret</label>
                <input
                  value={razorpayKey}
                  onChange={(e) => setRazorpayKey(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Admin Role Modal */}
      {adminRoleModal && (
        <CrudModal
          title="Create Custom Admin Role"
          fields={[
            { key: "role", label: "Role Name", placeholder: "Compliance Auditor", required: true },
            { key: "tenants", label: "Tenants & Trials", type: "select", options: ["Full", "View Only", "None"] },
            { key: "billing", label: "Billing & Refunds", type: "select", options: ["Full", "View Only", "None"] },
            { key: "security", label: "Security & Keys", type: "select", options: ["Full", "View Only", "None"] },
          ]}
          onClose={() => setAdminRoleModal(false)}
          onSubmit={(vals) => {
            setAdminRolesMatrix((prev) => [
              ...prev,
              {
                role: String(vals.role),
                tenants: String(vals.tenants || "View Only"),
                billing: String(vals.billing || "View Only"),
                plans: "View Only",
                ai: "View Only",
                security: String(vals.security || "View Only"),
              },
            ]);
            onNotify(`Created admin role "${vals.role}"`);
          }}
        />
      )}

      {/* Invite Platform Admin Modal */}
      {userModal && (
        <CrudModal
          title="Invite Platform Admin / Staff"
          fields={[
            { key: "name", label: "Full Name", required: true },
            { key: "email", label: "Work Email", required: true },
            { key: "role", label: "Role", type: "select", options: ["Platform Owner", "Support Lead", "DevOps & AI Admin", "Finance Admin"] },
            { key: "scope", label: "Access Scope", placeholder: "All Tenants" },
          ]}
          onClose={() => setUserModal(false)}
          onSubmit={(vals) => {
            setPlatformUsers((prev) => [
              {
                id: `pu-${Date.now()}`,
                name: String(vals.name),
                email: String(vals.email),
                role: String(vals.role),
                scope: String(vals.scope || "All Tenants"),
                twoFA: false,
                status: "Active",
              },
              ...prev,
            ]);
            onNotify(`Invited ${vals.name} as ${vals.role}`);
          }}
        />
      )}

      {/* Add Webhook Modal */}
      {webhookModal && (
        <CrudModal
          title="Register Platform Webhook"
          fields={[
            { key: "event", label: "Event Topic", placeholder: "invoice.created", required: true },
            { key: "url", label: "Target HTTPS URL", placeholder: "https://api.bizniva.in/hooks/...", required: true },
          ]}
          onClose={() => setWebhookModal(false)}
          onSubmit={(vals) => {
            setWebhooks((prev) => [
              {
                id: `wh-${Date.now()}`,
                event: String(vals.event),
                url: String(vals.url),
                successRate: "100%",
                latency: "120ms",
                active: true,
              },
              ...prev,
            ]);
            onNotify(`Registered webhook ${vals.event}`);
          }}
        />
      )}

      {/* Add/Edit Tenant Modal */}
      {tenantModal && (
        <CrudModal
          title={editingTenant ? `Edit ${editingTenant.business}` : "Onboard New SaaS Tenant"}
          fields={[
            { key: "business", label: "Business Name", required: true },
            { key: "owner", label: "Owner Name", required: true },
            { key: "city", label: "City", required: true },
            {
              key: "plan",
              label: "Subscription Plan",
              type: "select",
              options: ["Starter (₹499/mo)", "Growth (₹999/mo)", "Business (₹1,999/mo)", "Enterprise (Custom)"],
            },
            { key: "status", label: "Status", type: "select", options: ["Active", "Trial", "Suspended"] },
            { key: "expiry", label: "Renewal / Expiry Date", placeholder: "01 Jan 2027" },
          ]}
          initialValues={editingTenant ? (editingTenant as unknown as Record<string, string | number | boolean>) : { expiry: "01 Jan 2027" }}
          onClose={() => setTenantModal(false)}
          onSubmit={(vals) => {
            const p = String(vals.plan);
            const mrr = p.includes("499") ? 499 : p.includes("999") ? 999 : p.includes("1,999") ? 1999 : 4999;
            const aiQuota = p.includes("499") ? 50 : p.includes("999") ? 300 : p.includes("1,999") ? 1500 : 5000;
            if (editingTenant) {
              setTenants((prev) =>
                prev.map((x) =>
                  x.id === editingTenant.id
                    ? { ...x, ...(vals as Partial<TenantRecord>), mrr, aiQuota }
                    : x
                )
              );
              onNotify(`Updated ${vals.business}`);
              logAction(`Updated tenant ${vals.business} (plan/quota)`, "Financial");
            } else {
              const id = `t-${Date.now()}`;
              const ownerName = String(vals.owner);
              const domain = String(vals.business).toLowerCase().replace(/[^a-z]/g, "").slice(0, 10) || "biz";
              const ownerEmail = `${ownerName.split(" ")[0].toLowerCase()}@${domain}.in`;
              setTenants((prev) => [
                {
                  id,
                  business: String(vals.business),
                  owner: ownerName,
                  city: String(vals.city),
                  plan: p,
                  aiQueries: 0,
                  aiQuota,
                  mrr,
                  status: (vals.status as TenantRecord["status"]) || "Active",
                  expiry: String(vals.expiry || "01 Jan 2027"),
                  usersCount: 1,
                  branchesCount: 1,
                  gstin: "27ABCDE0000F1Z5",
                  phone: "+91 90000 00000",
                  email: ownerEmail,
                  revenue: 0,
                  invoicesCount: 0,
                  productsCount: 0,
                  users: [
                    { id: `${id}-u1`, name: ownerName, email: ownerEmail, role: "Owner", status: "Active" },
                  ],
                  branches: [
                    { id: `${id}-b1`, name: "Head Office", city: String(vals.city), gstin: "27ABCDE0000F1Z5" },
                  ],
                  features: planFeatures(p),
                },
                ...prev,
              ]);
              onNotify(`Onboarded ${vals.business}`);
              logAction(`Onboarded new tenant ${vals.business} (${p})`, "Financial");
            }
          }}
        />
      )}

      {/* Create Ticket Modal */}
      {ticketModal && (
        <CrudModal
          title="Create Support Ticket"
          fields={[
            { key: "tenant", label: "Tenant Business", type: "select", options: tenants.map((t) => t.business) },
            { key: "subject", label: "Issue Subject", required: true },
            { key: "priority", label: "Priority", type: "select", options: ["High", "Medium", "Low"] },
            { key: "assignee", label: "Assign Team", type: "select", options: ["Support L1", "DevOps", "Accountant Desk"] },
          ]}
          onClose={() => setTicketModal(false)}
          onSubmit={(vals) => {
            setTickets((prev) => [
              {
                id: `TKT-${Math.floor(402 + Math.random() * 90)}`,
                tenant: String(vals.tenant),
                subject: String(vals.subject),
                priority: String(vals.priority),
                assignee: String(vals.assignee),
                status: "Open",
              },
              ...prev,
            ]);
            onNotify("Support ticket created");
          }}
        />
      )}

      {/* Create Coupon Modal */}
      {couponModal && (
        <CrudModal
          title="Create Promo Coupon"
          fields={[
            { key: "code", label: "Coupon Code", placeholder: "BIZNIVA30", required: true },
            { key: "discount", label: "Discount Offer", placeholder: "30% OFF (6 mos)", required: true },
          ]}
          onClose={() => setCouponModal(false)}
          onSubmit={(vals) => {
            setCoupons((prev) => [
              {
                code: String(vals.code).toUpperCase(),
                discount: String(vals.discount),
                used: 0,
                active: true,
              },
              ...prev,
            ]);
            onNotify(`Created coupon ${String(vals.code).toUpperCase()}`);
          }}
        />
      )}

      {/* Create Custom Plan Modal */}
      {planModal && (
        <CrudModal
          title="Create Custom Subscription Plan"
          fields={[
            { key: "name", label: "Plan Name", placeholder: "Scale Pro", required: true },
            { key: "price", label: "Monthly Price (INR)", type: "number", required: true },
            { key: "businesses", label: "Max Businesses", type: "number", required: true },
            { key: "aiLimit", label: "AI Monthly Quota", type: "number", required: true },
          ]}
          onClose={() => setPlanModal(false)}
          onSubmit={(vals) => {
            setPlans((prev) => [
              ...prev,
              {
                id: `p-${Date.now()}`,
                name: String(vals.name),
                price: Number(vals.price) || 2999,
                businesses: Number(vals.businesses) || 10,
                aiLimit: Number(vals.aiLimit) || 2500,
                features: { ai: true, multiBranch: true, whatsapp: true, eInvoice: true, automation: true },
              },
            ]);
            onNotify(`Created ${vals.name} plan`);
          }}
        />
      )}

      {/* Tenant Detail Inspector Drawer */}
      {inspectTenant && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md h-full bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{inspectTenant.business}</h3>
                  <p className="text-xs text-slate-500">{inspectTenant.owner} • {inspectTenant.city}</p>
                </div>
                <button
                  onClick={() => setInspectTenant(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400">Plan</span>
                  <p className="font-bold text-indigo-700 mt-0.5">{inspectTenant.plan}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400">Status</span>
                  <p className="font-bold text-slate-900 mt-0.5">{inspectTenant.status}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400">Users / Branches</span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {inspectTenant.usersCount} users • {inspectTenant.branchesCount} branches
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400">Subscription Expiry</span>
                  <p className="font-bold text-slate-900 mt-0.5">{inspectTenant.expiry}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400">AI Usage</span>
                  <p className="font-bold text-emerald-700 mt-0.5">
                    {inspectTenant.aiQueries} / {inspectTenant.aiQuota} calls
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400">Monthly MRR</span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    ₹{inspectTenant.mrr.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Quick Tenant Controls
                </p>
                <button
                  onClick={() => {
                    setManageTenantId(inspectTenant.id);
                    setInspectTenant(null);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <Settings2 className="h-3.5 w-3.5" /> Manage Full Account
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="/?tab=sales"
                    onClick={() => onNotify(`Impersonating ${inspectTenant.business}`)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Open Business OS
                  </a>
                  <button
                    onClick={() => {
                      setTenants((prev) =>
                        prev.map((x) =>
                          x.id === inspectTenant.id ? { ...x, aiQuota: x.aiQuota + 500 } : x
                        )
                      );
                      setInspectTenant((cur) => (cur ? { ...cur, aiQuota: cur.aiQuota + 500 } : cur));
                      onNotify(`Added +500 AI quota to ${inspectTenant.business}`);
                    }}
                    className="rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    +500 AI Quota
                  </button>
                  <button
                    onClick={() => {
                      setTenants((prev) =>
                        prev.map((x) =>
                          x.id === inspectTenant.id ? { ...x, expiry: "Extended (+14d)" } : x
                        )
                      );
                      setInspectTenant((cur) => (cur ? { ...cur, expiry: "Extended (+14d)" } : cur));
                      onNotify(`Extended +14d for ${inspectTenant.business}`);
                    }}
                    className="rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Extend +14 Days
                  </button>
                  <button
                    onClick={() => {
                      const nextStatus = inspectTenant.status === "Suspended" ? "Active" : "Suspended";
                      setTenants((prev) =>
                        prev.map((x) =>
                          x.id === inspectTenant.id ? { ...x, status: nextStatus } : x
                        )
                      );
                      setInspectTenant((cur) => (cur ? { ...cur, status: nextStatus } : cur));
                      onNotify(`${inspectTenant.business} marked ${nextStatus}`);
                    }}
                    className="rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    {inspectTenant.status === "Suspended" ? "Activate Tenant" : "Suspend Tenant"}
                  </button>
                </div>
              </div>
            </div>
            <button
              onClick={() => setInspectTenant(null)}
              className="mt-6 w-full rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}

      {/* Full Tenant Account Manager */}
      {manageTenantId && (() => {
        const mt = tenants.find((x) => x.id === manageTenantId);
        if (!mt) return null;
        return (
          <TenantManageModal
            tenant={mt}
            planNames={plans.map((p) =>
              p.name === "Starter" ? "Starter (₹499/mo)"
              : p.name === "Growth" ? "Growth (₹999/mo)"
              : p.name === "Business" ? "Business (₹1,999/mo)"
              : p.name === "Enterprise" ? "Enterprise (Custom)"
              : `${p.name} (₹${p.price}/mo)`
            )}
            onPatch={(patch) => patchTenant(mt.id, patch)}
            onDelete={() => setTenants((prev) => prev.filter((x) => x.id !== mt.id))}
            onImpersonate={() => onNotify(`Impersonating ${mt.business} Business OS`)}
            onNotify={onNotify}
            onClose={() => setManageTenantId(null)}
          />
        );
      })()}

      {copilotOpen && (
        <AdminAiCopilot
          tenants={tenants}
          onSuspend={(id) => {
            patchTenant(id, { status: "Suspended" });
            const t = tenants.find((x) => x.id === id);
            onNotify(`${t?.business || "Tenant"} suspended`);
            logAction(`Suspended tenant ${t?.business || id} (via Copilot)`, "Security");
          }}
          onActivate={(id) => {
            patchTenant(id, { status: "Active" });
            const t = tenants.find((x) => x.id === id);
            onNotify(`${t?.business || "Tenant"} activated`);
            logAction(`Activated tenant ${t?.business || id} (via Copilot)`, "Security");
          }}
          onExtend={(ids) => {
            setTenants((prev) =>
              prev.map((x) => (ids.includes(x.id) ? { ...x, expiry: "Extended (+14d)" } : x))
            );
            logAction(`Extended ${ids.length} tenant(s) +14 days (via Copilot)`, "Financial");
          }}
          onAddQuota={(ids) => {
            setTenants((prev) =>
              prev.map((x) => (ids.includes(x.id) ? { ...x, aiQuota: x.aiQuota + 500 } : x))
            );
            logAction(`Added +500 AI quota to ${ids.length} tenant(s) (via Copilot)`, "AI Guard");
          }}
          onNavigate={(t) => setTab(t as AdminTab)}
          onNotify={onNotify}
          onClose={() => setCopilotOpen(false)}
        />
      )}
    </div>
  );
}
