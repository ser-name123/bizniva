"use client";

import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  TrendingUp,
  FileText,
  FileCheck2,
  Package,
  Boxes,
  ShoppingCart,
  Users,
  Truck,
  Wallet,
  CreditCard,
  BarChart3,
  Sparkles,
  Zap,
  ShieldCheck,
  Settings,
  Smartphone,
  Store,
  Menu,
  X,
  Building2,
  ChevronDown,
  Plus,
  Shield,
  CheckCircle2,
  Layers,
  Rocket,
  LogOut,
  UserCircle2,
  Search,
  Sun,
  Moon,
  RotateCcw,
  Lock,
} from "lucide-react";
import { usePersistentState, clearPersistedState } from "@/lib/usePersistentState";
import {
  PermissionProvider,
  ROLE_SUMMARY,
  ALL_ROLES,
  buildMatrix,
  resolveAccess,
  type Role,
  type PermissionOverrides,
  type Access,
} from "@/lib/permissions";
import { BiznivaLogo } from "@/components/BiznivaLogo";
import { AiAssistantPanel } from "@/components/AiAssistantDrawer";
import { CreateInvoiceModal } from "@/components/CreateInvoiceModal";
import { MobilePreviewModal } from "@/components/MobilePreviewModal";
import { OnboardingWizardModal } from "@/components/OnboardingWizardModal";
import { InvoicePreviewModal } from "@/components/InvoicePreviewModal";
import { PosTerminal } from "@/components/PosTerminal";
import { IndustryPacksView } from "@/components/IndustryPacksView";
import { ProfileManagementView } from "@/components/ProfileManagementView";
import {
  DashboardView,
  SalesOverviewView,
  InvoicesView,
  QuotationsView,
  ProductsView,
  InventoryView,
} from "@/components/ModuleViews";
import {
  PurchasesView,
  SuppliersView,
  CustomersView,
  ExpensesView,
  PaymentsView,
  ReportsView,
  AutomationsView,
  StaffView,
  SettingsBrandView,
} from "@/components/SecondaryViews";
import {
  INITIAL_BUSINESSES,
  INITIAL_BRANCHES,
  INITIAL_INVOICES,
  INITIAL_QUOTATIONS,
  INITIAL_PRODUCTS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_SUPPLIERS,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSES,
  INITIAL_PAYMENTS,
  INITIAL_AUTOMATIONS,
  INITIAL_STAFF,
  InvoiceItem,
  InvoiceLine,
  QuotationDoc,
  PurchaseOrder,
  StockMovement,
  NavSection,
} from "@/data/mockData";

const NAV_GROUPS: {
  group: string;
  items: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}[] = [
  {
    group: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "sales", label: "Sales", icon: TrendingUp },
    ],
  },
  {
    group: "Billing & Documents",
    items: [
      { id: "invoices", label: "Invoices", icon: FileText },
      { id: "quotations", label: "Quotations & Challans", icon: FileCheck2 },
    ],
  },
  {
    group: "Catalog & Stock",
    items: [
      { id: "products", label: "Products & Services", icon: Package },
      { id: "inventory", label: "Inventory & Ledger", icon: Boxes, badge: "AVCO" },
      { id: "purchases", label: "Purchases & POs", icon: ShoppingCart },
    ],
  },
  {
    group: "Parties & Finance",
    items: [
      { id: "customers", label: "Customers (CRM)", icon: Users },
      { id: "suppliers", label: "Suppliers", icon: Truck },
      { id: "expenses", label: "Expenses", icon: Wallet },
      { id: "payments", label: "Payments & Cashbook", icon: CreditCard },
      { id: "reports", label: "Reports & Excel", icon: BarChart3 },
    ],
  },
  {
    group: "Intelligence & Admin",
    items: [
      { id: "ai", label: "AI Assistant", icon: Sparkles, badge: "AI" },
      { id: "automations", label: "Automations", icon: Zap },
      { id: "staff", label: "Staff & Permissions", icon: ShieldCheck },
      { id: "industry", label: "Industry Packs", icon: Layers },
      { id: "profile", label: "My Profile", icon: UserCircle2 },
      { id: "settings", label: "Settings & Brand", icon: Settings },
    ],
  },
];

export default function BiznivaApp() {
  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [tabReady, setTabReady] = useState(false);
  // Auth gate: unauthenticated visitors are sent to the login page.
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem("bizniva_authed") === "1") {
        setAuthed(true);
      } else {
        setAuthed(false);
        window.location.replace("/login");
      }
    } catch {
      setAuthed(false);
      window.location.replace("/login");
    }
  }, []);

  const handleSignOut = () => {
    try {
      localStorage.removeItem("bizniva_authed");
    } catch {}
    window.location.href = "/login";
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlTab = params.get("tab") as NavSection | null;
    const savedTab = localStorage.getItem("bizniva_active_tab") as NavSection | null;
    const validIds = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.id));
    if (urlTab && validIds.includes(urlTab)) {
      setActiveNav(urlTab);
    } else if (savedTab && validIds.includes(savedTab)) {
      setActiveNav(savedTab);
      window.history.replaceState(null, "", `?tab=${savedTab}`);
    }
    setTabReady(true);
  }, []);

  const navigateTo = (tab: NavSection) => {
    setActiveNav(tab);
    localStorage.setItem("bizniva_active_tab", tab);
    window.history.replaceState(null, "", `?tab=${tab}`);
  };

  const [businesses, setBusinesses] = usePersistentState("bizniva_businesses", INITIAL_BUSINESSES);
  const [activeBusiness, setActiveBusiness] = usePersistentState("bizniva_active_business", INITIAL_BUSINESSES[0]);
  const [branches, setBranches] = usePersistentState("bizniva_branches", INITIAL_BRANCHES);

  const [invoices, setInvoices] = usePersistentState("bizniva_invoices", INITIAL_INVOICES);
  const [quotations, setQuotations] = usePersistentState("bizniva_quotations", INITIAL_QUOTATIONS);
  const [products, setProducts] = usePersistentState("bizniva_products", INITIAL_PRODUCTS);
  const [stockMovements, setStockMovements] = usePersistentState("bizniva_stock_movements", INITIAL_STOCK_MOVEMENTS);
  const [purchaseOrders, setPurchaseOrders] = usePersistentState("bizniva_purchase_orders", INITIAL_PURCHASE_ORDERS);
  const [suppliers, setSuppliers] = usePersistentState("bizniva_suppliers", INITIAL_SUPPLIERS);
  const [customers, setCustomers] = usePersistentState("bizniva_customers", INITIAL_CUSTOMERS);
  const [expenses, setExpenses] = usePersistentState("bizniva_expenses", INITIAL_EXPENSES);
  const [payments, setPayments] = usePersistentState("bizniva_payments", INITIAL_PAYMENTS);
  const [automations, setAutomations] = usePersistentState("bizniva_automations", INITIAL_AUTOMATIONS);
  const [staff, setStaff] = usePersistentState("bizniva_staff", INITIAL_STAFF);

  const [bizMenuOpen, setBizMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<InvoiceItem | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<InvoiceItem | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [activeRole, setActiveRole] = usePersistentState<Role>("bizniva_active_role", "Business Owner");
  const [permissionOverrides, setPermissionOverrides] = usePersistentState<PermissionOverrides>(
    "bizniva_perm_overrides",
    {}
  );
  const [theme, setTheme] = usePersistentState<"light" | "dark">("bizniva_theme", "light");
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [posOpen, setPosOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Apply + persist the theme class on <html>.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const anyOverlayOpen =
    aiDrawerOpen ||
    invoiceModalOpen ||
    mobilePreviewOpen ||
    onboardingOpen ||
    previewInvoice !== null ||
    posOpen ||
    cmdOpen;

  // Lock body scroll while a full-screen overlay is open.
  useEffect(() => {
    document.body.style.overflow = anyOverlayOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [anyOverlayOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
        return;
      }
      if (e.key === "Escape") {
        // Close the top-most overlay / menu.
        if (cmdOpen) setCmdOpen(false);
        else if (previewInvoice) setPreviewInvoice(null);
        else if (invoiceModalOpen) {
          setInvoiceModalOpen(false);
          setEditingInvoice(null);
        } else if (aiDrawerOpen) setAiDrawerOpen(false);
        else if (mobilePreviewOpen) setMobilePreviewOpen(false);
        else if (onboardingOpen) setOnboardingOpen(false);
        else if (avatarMenuOpen) setAvatarMenuOpen(false);
        else if (bizMenuOpen) setBizMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    cmdOpen,
    previewInvoice,
    invoiceModalOpen,
    aiDrawerOpen,
    mobilePreviewOpen,
    onboardingOpen,
    avatarMenuOpen,
    bizMenuOpen,
  ]);

  // Effective RBAC matrix = seed defaults merged with live owner overrides
  // (configured in Staff → Roles & Permissions). All access checks read this.
  const effectiveMatrix = buildMatrix(permissionOverrides);
  const access = (module: NavSection): Access => resolveAccess(effectiveMatrix, activeRole, module);

  const handleUpdatePermission = (role: Role, module: NavSection, value: Access) => {
    setPermissionOverrides((prev) => {
      const roleOv = { ...(prev[role] || {}), [module]: value };
      return { ...prev, [role]: roleOv };
    });
  };
  const handleResetPermissions = () => setPermissionOverrides({});

  // Nav filtered by the active role's permissions.
  const visibleNavGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => access(i.id) !== "none"),
  })).filter((g) => g.items.length > 0);

  const activeAccess = access(activeNav);

  // If a role switch hides the current tab, fall back to the dashboard.
  useEffect(() => {
    if (tabReady && access(activeNav) === "none") {
      navigateTo("dashboard");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRole, activeNav, tabReady, permissionOverrides]);

  const canCreateInvoice = access("invoices") === "full";
  const canUseAi = access("ai") !== "none";

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  // Warn when localStorage is full (usually too many / too-large images).
  useEffect(() => {
    const onFull = () =>
      notify("Storage full — image save skipped. Remove some photos or reset demo data.");
    window.addEventListener("bizniva:storage-full", onFull);
    return () => window.removeEventListener("bizniva:storage-full", onFull);
  }, []);

  // Decrement product stock for a sale and append "Sales Outward" ledger rows.
  const sellStock = (items: InvoiceLine[] | undefined, refNo: string) => {
    if (!items || items.length === 0) return;
    setProducts((prev) =>
      prev.map((p) => {
        const soldQty = items
          .filter((it) => it.productId === p.id)
          .reduce((a, it) => a + it.qty, 0);
        return soldQty > 0 ? { ...p, stock: Math.max(0, p.stock - soldQty) } : p;
      })
    );
    const moves: StockMovement[] = items.map((it, i) => {
      const prod = products.find((p) => p.id === it.productId);
      return {
        id: `stk-sale-${Date.now()}-${i}`,
        date: "08 Dec 2026",
        sku: prod?.sku || it.productId,
        productName: it.name,
        type: "Sales Outward",
        qtyChange: -it.qty,
        warehouse: prod?.warehouse || "Pune Main",
        unitCost: prod?.purchasePrice || 0,
        refNo,
      };
    });
    setStockMovements((prev) => [...moves, ...prev]);
  };

  const handleSaveInvoice = (inv: InvoiceItem, isEdit: boolean) => {
    if (isEdit) {
      setInvoices((prev) => prev.map((x) => (x.id === inv.id ? inv : x)));
      notify(`Updated ${inv.invoiceNo} (Audit trail saved)`);
    } else {
      setInvoices((prev) => [inv, ...prev]);
      sellStock(inv.items, inv.invoiceNo);
      notify(`Generated ${inv.invoiceNo} • stock updated`);
    }
    setActiveNav("invoices");
  };

  const handlePosCheckout = (inv: InvoiceItem) => {
    setInvoices((prev) => [inv, ...prev]);
    sellStock(inv.items, inv.invoiceNo);
    notify(`Sale done • ${inv.invoiceNo} • ₹${inv.total.toLocaleString("en-IN")}`);
  };

  const handleConvertQuotation = (q: QuotationDoc) => {
    setQuotations((prev) =>
      prev.map((x) => (x.id === q.id ? { ...x, status: "Converted" } : x))
    );
    // Prefer the quotation's real line items; fall back to amount-only math.
    const hasItems = q.items && q.items.length > 0;
    const taxable = hasItems
      ? q.items!.reduce((a, it) => a + it.taxable, 0)
      : Math.round((q.amount / 1.18) * 100) / 100;
    const taxAmt = hasItems
      ? q.items!.reduce((a, it) => a + it.taxAmount, 0)
      : Math.round((q.amount - q.amount / 1.18) * 100) / 100;
    const inv: InvoiceItem = {
      id: `inv-${Date.now()}`,
      invoiceNo: `BNV/26-27/0${Math.floor(425 + Math.random() * 70)}`,
      customer: q.customer,
      gstType: "CGST + SGST",
      taxInclusive: false,
      discount: 0,
      date: "08 Dec 2026",
      dueDate: "22 Dec 2026",
      subtotal: Math.round(taxable * 100) / 100,
      tax: Math.round(taxAmt * 100) / 100,
      total: q.amount,
      paid: 0,
      status: "Partial",
      paymentMode: "Pending",
      auditNote: `Converted from ${q.docNo}`,
      items: hasItems ? q.items : undefined,
    };
    setInvoices((prev) => [inv, ...prev]);
    if (hasItems) sellStock(inv.items, inv.invoiceNo);
    setActiveNav("invoices");
    notify(`Converted ${q.docNo} → ${inv.invoiceNo}`);
  };

  const handleAdjustStock = (
    productId: string,
    type: StockMovement["type"],
    qtyDelta: number,
    warehouse: string
  ) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + qtyDelta) } : p
      )
    );
    const mv: StockMovement = {
      id: `stk-${Date.now()}`,
      date: "08 Dec 2026",
      sku: prod.sku,
      productName: prod.name,
      type,
      qtyChange: qtyDelta,
      warehouse,
      unitCost: prod.purchasePrice,
      refNo: `ADJ-${Math.floor(100 + Math.random() * 899)}`,
    };
    setStockMovements((prev) => [mv, ...prev]);
    notify(`Stock updated for ${prod.name} (${qtyDelta >= 0 ? `+${qtyDelta}` : qtyDelta})`);
  };

  const handleReceiveStock = (po: PurchaseOrder) => {
    if (!po.items || po.items.length === 0) return;
    // Increment product stock for each received line.
    setProducts((prev) =>
      prev.map((p) => {
        const line = po.items!.find((l) => l.productId === p.id);
        return line ? { ...p, stock: p.stock + line.qty } : p;
      })
    );
    // Append a "Purchase Inward" ledger row per line.
    const moves: StockMovement[] = po.items.map((l, i) => ({
      id: `stk-grn-${Date.now()}-${i}`,
      date: "08 Dec 2026",
      sku: l.sku,
      productName: l.name,
      type: "Purchase Inward",
      qtyChange: l.qty,
      warehouse: "Main Warehouse",
      unitCost: l.rate,
      refNo: po.poNo,
    }));
    setStockMovements((prev) => [...moves, ...prev]);
  };

  const handleCreateReorderPO = (draft: { supplier: string; itemsSummary: string; amount: number; items?: PurchaseOrder["items"] }) => {
    const po: PurchaseOrder = {
      id: `po-ro-${Date.now()}`,
      poNo: `PO-2026-0${Math.floor(90 + Math.random() * 9)}`,
      supplier: draft.supplier,
      date: "08 Dec 2026",
      itemsSummary: draft.itemsSummary,
      amount: draft.amount,
      stage: "PO Created",
      items: draft.items,
    };
    setPurchaseOrders((prev) => [po, ...prev]);
    setActiveNav("purchases");
    notify(`Reorder PO draft ${po.poNo} created`);
  };

  // While verifying auth (or redirecting an unauthenticated visitor), show a
  // minimal splash instead of flashing the dashboard.
  if (authed !== true) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 text-slate-900">
        <BiznivaLogo size="lg" />
        <div className="h-1 w-40 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-indigo-600" />
        </div>
        <p className="text-xs font-semibold text-slate-400">Checking your session…</p>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] overflow-hidden flex bg-slate-50 text-slate-900">
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col h-screen transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
          <BiznivaLogo size="md" />
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Multi-Business Switcher */}
        <div className="p-3 border-b border-slate-100 relative">
              <button
                onClick={() => setBizMenuOpen((o) => !o)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-slate-100 px-3 py-2 flex items-center justify-between text-left transition cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-7 w-7 overflow-hidden rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    {activeBusiness.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={activeBusiness.logo} alt={activeBusiness.name} className="h-full w-full object-cover" />
                    ) : (
                      <Building2 className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {activeBusiness.name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {activeBusiness.category} • {branches.length} Locations
                    </p>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              {bizMenuOpen && (
                <div className="absolute left-3 right-3 top-full mt-1 z-50 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  {businesses.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setActiveBusiness(b);
                        setBizMenuOpen(false);
                        notify(`Switched business to ${b.name}`);
                      }}
                      className={`w-full rounded-lg px-3 py-2 text-left text-xs transition cursor-pointer ${
                        b.id === activeBusiness.id
                          ? "bg-indigo-50 text-indigo-700 font-bold"
                          : "hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <p className="truncate">{b.name}</p>
                      <p className="text-[10px] text-slate-400 font-normal">
                        {b.city} • {b.plan} Plan
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Grouped Navigation (All 16 Screens) */}
            <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
              {visibleNavGroups.map((grp) => (
                <div key={grp.group}>
                  <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {grp.group}
                  </p>
                  <div className="space-y-0.5">
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      const active = tabReady && activeNav === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            navigateTo(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? "bg-indigo-600 text-white shadow-xs"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon
                              className={`h-4 w-4 ${
                                active ? "text-white" : "text-slate-400"
                              }`}
                            />
                            {item.label}
                          </span>
                          {item.badge && (
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                                active
                                  ? "bg-white/20 text-white"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {/* Sidebar Bottom Plan Card */}
            <div className="p-3 border-t border-slate-100 shrink-0">
              <div className="rounded-xl bg-slate-900 p-3 text-white">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-emerald-400">
                    {activeBusiness.plan} Plan
                  </span>
                  <span className="text-slate-400">₹1,999/mo</span>
                </div>
                <p className="mt-0.5 text-[10px] text-slate-300">
                  Multi-branch + AI Automation active
                </p>
              </div>
            </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden">
        <header className="shrink-0 z-20 h-14 sm:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg p-1.5 sm:p-2 text-slate-600 hover:bg-slate-100 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0 truncate">
              <span className="font-bold text-slate-900 truncate">
                {NAV_GROUPS.flatMap((g) => g.items).find(
                  (i) => i.id === activeNav
                )?.label}
              </span>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline font-mono text-[11px] text-slate-400">
                {activeBusiness.gstin}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setCmdOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 sm:px-3 sm:py-1.5 text-xs text-slate-500 hover:bg-slate-100 transition cursor-pointer"
              title="Quick Jump (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Quick Jump...</span>
              <kbd className="hidden md:inline rounded bg-white px-1.5 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-200">
                Ctrl+K
              </kbd>
            </button>

            <select
              value={activeRole}
              onChange={(e) => {
                const r = e.target.value as Role;
                setActiveRole(r);
                notify(`Now acting as ${r} — permissions applied`);
              }}
              className="hidden xl:block rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"
              title="Switch active role — the UI enforces each role's permissions"
            >
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <button
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </button>

            <button
              onClick={() => setMobilePreviewOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              title="Mobile App Preview"
            >
              <Smartphone className="h-3.5 w-3.5 text-indigo-600" />
              <span className="hidden lg:inline">Mobile</span>
            </button>

            {canUseAi && (
              <button
                onClick={() => setAiDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 p-2 sm:px-2.5 sm:py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
                title="Ask AI"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            )}

            {canCreateInvoice && (
              <button
                onClick={() => setPosOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 shadow-2xs transition cursor-pointer"
                title="Open Store POS / Counter Sale"
              >
                <Store className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sell / POS</span>
              </button>
            )}

            {canCreateInvoice && (
              <button
                onClick={() => {
                  setEditingInvoice(null);
                  setInvoiceModalOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-2xs transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Invoice</span>
              </button>
            )}

            {/* Avatar Dropdown (My Profile, Setup Wizard, Login/Logout) */}
            <div className="relative">
              <button
                onClick={() => setAvatarMenuOpen((o) => !o)}
                className="h-8 w-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center hover:bg-indigo-700 ring-2 ring-indigo-100 transition cursor-pointer"
                title="Account & Profile Menu"
              >
                RS
              </button>
              {avatarMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-50 text-xs">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="font-bold text-slate-900">Rajesh Sharma</p>
                    <p className="text-[10px] font-semibold text-indigo-600">{activeRole}</p>
                    <p className="mt-1 text-[10px] leading-snug text-slate-400">
                      {ROLE_SUMMARY[activeRole]}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigateTo("profile");
                      setAvatarMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <UserCircle2 className="h-4 w-4 text-indigo-600" /> My Profile
                  </button>
                  <button
                    onClick={() => {
                      setOnboardingOpen(true);
                      setAvatarMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Rocket className="h-4 w-4 text-emerald-600" /> Setup Wizard
                  </button>
                  <button
                    onClick={() => {
                      clearPersistedState();
                      notify("Demo data reset — reloading…");
                      setAvatarMenuOpen(false);
                      setTimeout(() => window.location.reload(), 600);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 text-amber-600" /> Reset Demo Data
                  </button>
                  <button
                    onClick={() => {
                      setAvatarMenuOpen(false);
                      handleSignOut();
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out / Login
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-7xl w-full mx-auto">
              {!tabReady ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-8 w-64 rounded-xl bg-slate-200/70" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="h-24 rounded-2xl bg-slate-200/60" />
                    <div className="h-24 rounded-2xl bg-slate-200/60" />
                    <div className="h-24 rounded-2xl bg-slate-200/60" />
                    <div className="h-24 rounded-2xl bg-slate-200/60" />
                  </div>
                  <div className="h-64 rounded-2xl bg-slate-200/50" />
                </div>
              ) : (
                <PermissionProvider role={activeRole} matrix={effectiveMatrix}>
              {activeAccess === "read" && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-[11px] font-semibold text-amber-800">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  Viewing as <span className="font-bold">{activeRole}</span> — read-only access to this module. Create, edit and delete are disabled for your role.
                </div>
              )}
              {activeNav === "dashboard" && (
                <DashboardView
                  invoices={invoices}
                  products={products}
                  expenses={expenses}
                  onOpenNewInvoice={() => {
                    setEditingInvoice(null);
                    setInvoiceModalOpen(true);
                  }}
                  onOpenAi={() => setAiDrawerOpen(true)}
                />
              )}
              {activeNav === "sales" && (
                <SalesOverviewView
                  invoices={invoices}
                  products={products}
                  customers={customers}
                  onOpenPos={() => setPosOpen(true)}
                  onOpenNewInvoice={() => {
                    setEditingInvoice(null);
                    setInvoiceModalOpen(true);
                  }}
                  onQuickCreateSale={(inv) => setInvoices((prev) => [inv, ...prev])}
                  onNotify={notify}
                />
              )}
              {activeNav === "invoices" && (
                <InvoicesView
                  invoices={invoices}
                  onOpenNewInvoice={() => {
                    setEditingInvoice(null);
                    setInvoiceModalOpen(true);
                  }}
                  onEditInvoice={(inv) => {
                    setEditingInvoice(inv);
                    setInvoiceModalOpen(true);
                  }}
                  onPreviewInvoice={(inv) => setPreviewInvoice(inv)}
                  onRecordPayment={(id, amount) => {
                    setInvoices((prev) =>
                      prev.map((x) =>
                        x.id === id
                          ? {
                              ...x,
                              paid: x.total,
                              status: "Paid",
                              paymentMode: "UPI",
                              auditNote: `Full balance ₹${amount.toLocaleString("en-IN")} settled on 08 Dec`,
                            }
                          : x
                      )
                    );
                    notify(`Payment of ₹${amount.toLocaleString("en-IN")} recorded (Audit preserved)`);
                  }}
                  onCancelInvoice={(id) => {
                    setInvoices((prev) =>
                      prev.map((x) =>
                        x.id === id
                          ? {
                              ...x,
                              status: "Cancelled",
                              auditNote: "Cancelled on 08 Dec • Audit preserved",
                            }
                          : x
                      )
                    );
                    notify("Invoice cancelled (Audit trail preserved)");
                  }}
                  onReturnInvoice={(inv) => {
                    // Restock returned items + append "Sales Return" ledger rows.
                    if (inv.items && inv.items.length > 0) {
                      setProducts((prev) =>
                        prev.map((p) => {
                          const back = inv.items!
                            .filter((it) => it.productId === p.id)
                            .reduce((a, it) => a + it.qty, 0);
                          return back > 0 ? { ...p, stock: p.stock + back } : p;
                        })
                      );
                      const moves: StockMovement[] = inv.items.map((it, i) => {
                        const prod = products.find((p) => p.id === it.productId);
                        return {
                          id: `stk-ret-${Date.now()}-${i}`,
                          date: "08 Dec 2026",
                          sku: prod?.sku || it.productId,
                          productName: it.name,
                          type: "Sales Return",
                          qtyChange: it.qty,
                          warehouse: prod?.warehouse || "Pune Main",
                          unitCost: prod?.purchasePrice || 0,
                          refNo: `CRN/${inv.invoiceNo}`,
                        };
                      });
                      setStockMovements((prev) => [...moves, ...prev]);
                    }
                    setInvoices((prev) =>
                      prev.map((x) =>
                        x.id === inv.id
                          ? {
                              ...x,
                              status: "Cancelled",
                              auditNote: `Returned • Credit Note CRN/${inv.invoiceNo} issued • stock restored`,
                            }
                          : x
                      )
                    );
                    notify(`Credit note issued for ${inv.invoiceNo} • stock restored`);
                  }}
                  onDeleteInvoice={(id) => {
                    setInvoices((prev) => prev.filter((x) => x.id !== id));
                    notify("Invoice deleted");
                  }}
                  onImportInvoices={(rows) => {
                    const added: InvoiceItem[] = rows.map((r, i) => ({
                      id: `inv-imp-${Date.now()}-${i}`,
                      invoiceNo: r["Invoice No"] || `BNV/IMP/${i + 1}`,
                      customer: r["Customer"] || "Imported Customer",
                      gstType: "CGST + SGST",
                      taxInclusive: false,
                      discount: 0,
                      date: "08 Dec 2026",
                      dueDate: "15 Dec 2026",
                      subtotal: Math.round((Number(r["Total"] || 0) / 1.18) * 100) / 100,
                      tax: Math.round((Number(r["Total"] || 0) - Number(r["Total"] || 0) / 1.18) * 100) / 100,
                      total: Number(r["Total"] || 0),
                      paid: Number(r["Paid"] || 0),
                      status: Number(r["Paid"] || 0) >= Number(r["Total"] || 0) ? "Paid" : "Partial",
                      paymentMode: (r["Mode"] as InvoiceItem["paymentMode"]) || "UPI",
                      auditNote: "Imported via Excel/CSV",
                    }));
                    setInvoices((prev) => [...added, ...prev]);
                    notify(`Imported ${added.length} invoices from Excel`);
                  }}
                  onNotify={notify}
                />
              )}
              {activeNav === "quotations" && (
                <QuotationsView
                  docs={quotations}
                  setDocs={setQuotations}
                  customers={customers}
                  products={products}
                  business={activeBusiness}
                  onConvertToInvoice={handleConvertQuotation}
                  onNotify={notify}
                />
              )}
              {activeNav === "products" && (
                <ProductsView
                  products={products}
                  setProducts={setProducts}
                  onNotify={notify}
                />
              )}
              {activeNav === "inventory" && (
                <InventoryView
                  products={products}
                  movements={stockMovements}
                  onAdjustStock={handleAdjustStock}
                  onCreateReorderPO={handleCreateReorderPO}
                  onNotify={notify}
                />
              )}
              {activeNav === "purchases" && (
                <PurchasesView
                  orders={purchaseOrders}
                  setOrders={setPurchaseOrders}
                  suppliers={suppliers}
                  products={products}
                  onReceiveStock={handleReceiveStock}
                  onNotify={notify}
                />
              )}
              {activeNav === "customers" && (
                <CustomersView
                  customers={customers}
                  setCustomers={setCustomers}
                  invoices={invoices}
                  payments={payments}
                  onNotify={notify}
                />
              )}
              {activeNav === "suppliers" && (
                <SuppliersView
                  suppliers={suppliers}
                  setSuppliers={setSuppliers}
                  orders={purchaseOrders}
                  payments={payments}
                  onNotify={notify}
                />
              )}
              {activeNav === "expenses" && (
                <ExpensesView
                  expenses={expenses}
                  setExpenses={setExpenses}
                  onNotify={notify}
                />
              )}
              {activeNav === "payments" && (
                <PaymentsView
                  payments={payments}
                  setPayments={setPayments}
                  customers={customers}
                  suppliers={suppliers}
                  onNotify={notify}
                />
              )}
              {activeNav === "reports" && (
                <ReportsView
                  invoices={invoices}
                  products={products}
                  customers={customers}
                  expenses={expenses}
                  purchaseOrders={purchaseOrders}
                  onNotify={notify}
                />
              )}
              {activeNav === "ai" && (
                <AiAssistantPanel
                  products={products}
                  invoices={invoices}
                  customers={customers}
                  onCreateInvoice={(inv) => handleSaveInvoice(inv, false)}
                  onCreateReorderPO={handleCreateReorderPO}
                  onNavigate={(nav) => setActiveNav(nav as typeof activeNav)}
                  onNotify={notify}
                />
              )}
              {activeNav === "automations" && (
                <AutomationsView
                  rules={automations}
                  setRules={setAutomations}
                  products={products}
                  invoices={invoices}
                  onCreateReorderPO={handleCreateReorderPO}
                  onNavigate={(nav) => setActiveNav(nav as typeof activeNav)}
                  onNotify={notify}
                />
              )}
              {activeNav === "staff" && (
                <StaffView
                  staff={staff}
                  setStaff={setStaff}
                  branches={branches}
                  permissionMatrix={effectiveMatrix}
                  onUpdatePermission={handleUpdatePermission}
                  onResetPermissions={handleResetPermissions}
                  onNotify={notify}
                />
              )}
              {activeNav === "industry" && <IndustryPacksView onNotify={notify} />}
              {activeNav === "profile" && (
                <ProfileManagementView
                  activeBusiness={activeBusiness}
                  onUpdateBusiness={(updated) => {
                    setActiveBusiness(updated);
                    setBusinesses((prev) =>
                      prev.map((b) => (b.id === updated.id ? updated : b))
                    );
                  }}
                  branches={branches}
                  setBranches={setBranches}
                  onNotify={notify}
                />
              )}
              {activeNav === "settings" && (
                <SettingsBrandView
                  activeBusiness={activeBusiness}
                  businesses={businesses}
                  setBusinesses={setBusinesses}
                  branches={branches}
                  setBranches={setBranches}
                  onNotify={notify}
                />
              )}
                </PermissionProvider>
              )}
          </div>
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl border border-slate-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Integrated AI Drawer */}
      {aiDrawerOpen && (
        <div
          onClick={() => setAiDrawerOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white shadow-2xl"
          >
            <AiAssistantPanel
              isDrawer
              onClose={() => setAiDrawerOpen(false)}
              products={products}
              invoices={invoices}
              customers={customers}
              onCreateInvoice={(inv) => handleSaveInvoice(inv, false)}
              onCreateReorderPO={handleCreateReorderPO}
              onNavigate={(nav) => setActiveNav(nav as typeof activeNav)}
              onNotify={notify}
            />
          </div>
        </div>
      )}

      {/* Create / Edit Invoice Modal */}
      {invoiceModalOpen && (
        <CreateInvoiceModal
          customers={customers}
          products={products}
          editingInvoice={editingInvoice}
          onClose={() => {
            setInvoiceModalOpen(false);
            setEditingInvoice(null);
          }}
          onSave={handleSaveInvoice}
        />
      )}

      {/* Store POS / Counter Sale Terminal */}
      {posOpen && (
        <PosTerminal
          products={products}
          customers={customers}
          business={activeBusiness}
          onCheckout={handlePosCheckout}
          onClose={() => setPosOpen(false)}
        />
      )}

      {/* Mobile App Preview Modal */}
      {mobilePreviewOpen && (
        <MobilePreviewModal onClose={() => setMobilePreviewOpen(false)} />
      )}

      {/* Module A Onboarding Wizard */}
      {onboardingOpen && (
        <OnboardingWizardModal
          onClose={() => setOnboardingOpen(false)}
          onComplete={(biz) => {
            setBusinesses((prev) => [biz, ...prev]);
            setActiveBusiness(biz);
            notify(`Welcome! "${biz.name}" is ready.`);
          }}
        />
      )}

      {/* Invoice PDF & Audit Preview Modal */}
      {previewInvoice && (
        <InvoicePreviewModal
          invoice={previewInvoice}
          business={activeBusiness}
          onClose={() => setPreviewInvoice(null)}
          onNotify={notify}
        />
      )}

      {/* Ctrl+K Quick Jump Command Palette */}
      {cmdOpen && (
        <div
          onClick={() => setCmdOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 backdrop-blur-xs pt-20 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to any module (Invoices, Inventory, Profile, Reports)..."
                className="flex-1 text-xs text-slate-900 focus:outline-none"
              />
              <button
                onClick={() => setCmdOpen(false)}
                className="text-[11px] font-semibold text-slate-400 hover:text-slate-600"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {visibleNavGroups.flatMap((g) => g.items)
                .filter((i) =>
                  i.label.toLowerCase().includes(cmdQuery.toLowerCase())
                )
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigateTo(item.id);
                        setCmdOpen(false);
                        setCmdQuery("");
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                    >
                      <Icon className="h-4 w-4 text-slate-400" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
