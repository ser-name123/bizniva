"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Layers,
  Cpu,
  LifeBuoy,
  Megaphone,
  Lock,
  Menu,
  X,
  LogOut,
  CheckCircle2,
  Shield,
  CreditCard,
  Sliders,
  ExternalLink,
  Search,
  LayoutDashboard,
  Users,
  PackageCheck,
  Webhook,
  Zap,
} from "lucide-react";
import { BiznivaLogo } from "@/components/BiznivaLogo";
import { SuperAdminView, AdminTab } from "@/components/SuperAdminView";

const ADMIN_NAV_GROUPS: {
  group: string;
  items: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}[] = [
  {
    group: "COMMAND & TENANTS",
    items: [
      { id: "overview", label: "Platform Overview", icon: LayoutDashboard },
      { id: "tenants", label: "Businesses & Trials", icon: Building2, badge: "4" },
      { id: "users", label: "Staff & Roles", icon: Users, badge: "RBAC" },
    ],
  },
  {
    group: "REVENUE & CATALOG",
    items: [
      { id: "billing", label: "SaaS Billing & Coupons", icon: CreditCard },
      { id: "plans", label: "Plans & Feature Access", icon: Layers },
      { id: "industry_templates", label: "Industry Packs Manager", icon: PackageCheck },
    ],
  },
  {
    group: "AI, API & SUPPORT",
    items: [
      { id: "ai", label: "AI & API Monitoring", icon: Cpu, badge: "Live" },
      { id: "automations", label: "Platform Automations", icon: Zap, badge: "Auto" },
      { id: "webhooks", label: "API & Webhooks", icon: Webhook },
      { id: "tickets", label: "Support Tickets", icon: LifeBuoy, badge: "2" },
      { id: "broadcast", label: "Platform Notifications", icon: Megaphone },
    ],
  },
  {
    group: "SECURITY & SYSTEM",
    items: [
      { id: "audit", label: "Audit & Security Logs", icon: Lock },
      { id: "settings", label: "Platform Settings & Keys", icon: Sliders },
    ],
  },
];

const ADMIN_NAV = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

export default function SuperAdminPage() {
  const [superAdminTab, setSuperAdminTab] = useState<AdminTab>("tenants");
  const [tabReady, setTabReady] = useState(false);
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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlTab = params.get("tab") as AdminTab | null;
    const savedTab = localStorage.getItem("bizniva_admin_tab") as AdminTab | null;
    const validIds = ADMIN_NAV.map((i) => i.id);
    if (urlTab && validIds.includes(urlTab)) {
      setSuperAdminTab(urlTab);
    } else if (savedTab && validIds.includes(savedTab)) {
      setSuperAdminTab(savedTab);
      window.history.replaceState(null, "", `?tab=${savedTab}`);
    }
    setTabReady(true);
  }, []);

  const navigateAdmin = (t: AdminTab) => {
    setSuperAdminTab(t);
    localStorage.setItem("bizniva_admin_tab", t);
    window.history.replaceState(null, "", `?tab=${t}`);
  };

  const handleSignOut = () => {
    try {
      localStorage.removeItem("bizniva_authed");
    } catch {}
    window.location.href = "/login";
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [quickJumpQuery, setQuickJumpQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickJumpOpen((o) => !o);
      }
      if (e.key === "Escape") setQuickJumpOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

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

      {/* Dedicated Super Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 h-screen bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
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

        <div className="px-4 py-3 border-b border-slate-100">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold text-emerald-300">
            <Shield className="h-3.5 w-3.5" />
            <span>Super Admin Console</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {ADMIN_NAV_GROUPS.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {grp.group}
              </p>
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = tabReady && superAdminTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      navigateAdmin(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 text-left rounded-xl px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0 flex-1">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-emerald-400" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                          active
                            ? "bg-white/15 text-white"
                            : "bg-indigo-50 text-indigo-700"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-2">
          <div className="rounded-xl bg-slate-900 p-3 text-white">
            <p className="text-[11px] font-bold text-emerald-400">
              Platform Health: 99.98%
            </p>
            <p className="mt-0.5 text-[10px] text-slate-300">
              Tenant Isolation & Audit Guard active
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Super Admin Content */}
      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden">
        <header className="shrink-0 z-20 h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2">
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
                {ADMIN_NAV.find((n) => n.id === superAdminTab)?.label}
              </span>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline font-mono text-[11px] text-slate-400">
                Platform Owner
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={() => {
                setQuickJumpQuery("");
                setQuickJumpOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 sm:px-3 sm:py-1.5 text-xs text-slate-500 hover:bg-white hover:border-slate-300 cursor-pointer"
              title="Quick Jump (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Quick Jump...</span>
              <kbd className="hidden md:inline rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
                Ctrl+K
              </kbd>
            </button>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              All Systems 99.98%
            </span>
            <Link
              href="/?tab=sales"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Business OS</span>
            </Link>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 sm:px-3 sm:py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">Logout</span>
            </button>
            <div className="h-8 w-8 rounded-full bg-slate-900 text-emerald-400 text-xs font-bold flex items-center justify-center">
              SA
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-7xl w-full mx-auto">
            {!tabReady ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-28 rounded-2xl bg-slate-200/70" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="h-24 rounded-2xl bg-slate-200/60" />
                  <div className="h-24 rounded-2xl bg-slate-200/60" />
                  <div className="h-24 rounded-2xl bg-slate-200/60" />
                  <div className="h-24 rounded-2xl bg-slate-200/60" />
                </div>
                <div className="h-64 rounded-2xl bg-slate-200/50" />
              </div>
            ) : (
              <SuperAdminView
                tab={superAdminTab}
                setTab={navigateAdmin}
                onNotify={notify}
              />
            )}
          </div>
        </main>
      </div>

      {quickJumpOpen && (
        <div
          onClick={() => setQuickJumpOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-slate-900/40 backdrop-blur-xs px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                value={quickJumpQuery}
                onChange={(e) => setQuickJumpQuery(e.target.value)}
                placeholder="Jump to admin module..."
                className="w-full text-xs focus:outline-none"
              />
              <button
                onClick={() => setQuickJumpOpen(false)}
                className="text-[10px] font-mono text-slate-400 border border-slate-200 rounded px-1.5 py-0.5"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {ADMIN_NAV.filter((i) =>
                i.label.toLowerCase().includes(quickJumpQuery.toLowerCase())
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      navigateAdmin(item.id);
                      setQuickJumpOpen(false);
                    }}
                    className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-900 hover:text-white cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    <span className="text-[10px] opacity-60">?tab={item.id}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl border border-slate-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
