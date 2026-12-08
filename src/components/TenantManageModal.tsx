"use client";

import React, { useState } from "react";
import {
  X,
  ArrowLeft,
  Building2,
  Users,
  GitBranch,
  SlidersHorizontal,
  CreditCard,
  AlertTriangle,
  Plus,
  Trash2,
  ExternalLink,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  Save,
} from "lucide-react";
import type {
  TenantRecord,
  TenantUser,
  TenantBranch,
  TenantFeatures,
} from "./SuperAdminView";

type ManageTab = "overview" | "users" | "branches" | "plan" | "billing" | "danger";

const TENANT_ROLES = ["Owner", "Accountant", "Cashier", "Store Manager", "Sales Staff", "Viewer"];

const FEATURE_LABELS: [keyof TenantFeatures, string][] = [
  ["ai", "AI Business Assistant"],
  ["multiBranch", "Multi-Branch & Warehouses"],
  ["whatsapp", "WhatsApp Business API"],
  ["eInvoice", "GST e-Invoice / IRP"],
  ["automation", "Automation Builder"],
];

export function TenantManageModal({
  tenant,
  planNames,
  onPatch,
  onDelete,
  onImpersonate,
  onNotify,
  onClose,
}: {
  tenant: TenantRecord;
  planNames: string[];
  onPatch: (patch: Partial<TenantRecord>) => void;
  onDelete: () => void;
  onImpersonate: () => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<ManageTab>("overview");

  // Editable business-profile working copy
  const [profile, setProfile] = useState({
    business: tenant.business,
    owner: tenant.owner,
    city: tenant.city,
    gstin: tenant.gstin,
    phone: tenant.phone,
    email: tenant.email,
  });

  // New-user form
  const [nuName, setNuName] = useState("");
  const [nuEmail, setNuEmail] = useState("");
  const [nuRole, setNuRole] = useState("Sales Staff");

  // New-branch form
  const [nbName, setNbName] = useState("");
  const [nbCity, setNbCity] = useState(tenant.city);

  const [deleteArmed, setDeleteArmed] = useState(false);

  const saveProfile = () => {
    onPatch({
      business: profile.business,
      owner: profile.owner,
      city: profile.city,
      gstin: profile.gstin,
      phone: profile.phone,
      email: profile.email,
    });
    onNotify(`Saved business profile for ${profile.business}`);
  };

  const setUsers = (users: TenantUser[]) =>
    onPatch({ users, usersCount: users.length });
  const setBranches = (branches: TenantBranch[]) =>
    onPatch({ branches, branchesCount: branches.length });
  const setFeature = (key: keyof TenantFeatures, val: boolean) =>
    onPatch({ features: { ...tenant.features, [key]: val } });

  const addUser = () => {
    if (!nuName.trim() || !nuEmail.trim()) return;
    setUsers([
      ...tenant.users,
      { id: `${tenant.id}-u${Date.now()}`, name: nuName, email: nuEmail, role: nuRole, status: "Active" },
    ]);
    onNotify(`Added ${nuName} to ${tenant.business}`);
    setNuName("");
    setNuEmail("");
    setNuRole("Sales Staff");
  };

  const addBranch = () => {
    if (!nbName.trim()) return;
    setBranches([
      ...tenant.branches,
      {
        id: `${tenant.id}-b${Date.now()}`,
        name: nbName,
        city: nbCity || tenant.city,
        gstin: tenant.gstin,
      },
    ]);
    onNotify(`Added branch "${nbName}" to ${tenant.business}`);
    setNbName("");
  };

  const tabs: { key: ManageTab; label: string; icon: React.ElementType }[] = [
    { key: "overview", label: "Business Profile", icon: Building2 },
    { key: "users", label: `Users (${tenant.users.length})`, icon: Users },
    { key: "branches", label: `Branches (${tenant.branches.length})`, icon: GitBranch },
    { key: "plan", label: "Plan & Features", icon: SlidersHorizontal },
    { key: "billing", label: "Billing", icon: CreditCard },
    { key: "danger", label: "Danger Zone", icon: AlertTriangle },
  ];

  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6">
      <div className="w-full max-w-5xl h-full sm:h-[90vh] rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-extrabold text-white">
              {tenant.business.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 truncate">Managing: {tenant.business}</h2>
              <p className="text-[11px] text-slate-500 truncate">
                {tenant.owner} • {tenant.city} • {tenant.plan} •{" "}
                <span className={tenant.status === "Active" ? "text-emerald-600 font-semibold" : tenant.status === "Trial" ? "text-amber-600 font-semibold" : "text-rose-600 font-semibold"}>
                  {tenant.status}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onImpersonate}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Open Business OS
            </button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Sidebar tabs */}
          <div className="w-44 sm:w-52 shrink-0 border-r border-slate-200 bg-white p-3 space-y-1 overflow-y-auto">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-left cursor-pointer ${
                  tab === t.key
                    ? t.key === "danger"
                      ? "bg-rose-50 text-rose-700"
                      : "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <t.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5">
            {/* OVERVIEW / PROFILE */}
            {tab === "overview" && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: "Lifetime Revenue", value: inr(tenant.revenue), accent: "text-emerald-600" },
                    { label: "Invoices", value: tenant.invoicesCount.toLocaleString("en-IN"), accent: "text-slate-900" },
                    { label: "Products / SKUs", value: tenant.productsCount.toLocaleString("en-IN"), accent: "text-slate-900" },
                    { label: "AI Usage", value: `${tenant.aiQueries}/${tenant.aiQuota}`, accent: "text-indigo-700" },
                  ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-4">
                      <p className="text-[11px] text-slate-500">{s.label}</p>
                      <p className={`mt-1 text-lg font-extrabold ${s.accent}`}>{s.value}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Business Profile & GST Details</h3>
                    <button
                      onClick={saveProfile}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" /> Save Profile
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {([
                      ["business", "Business Name"],
                      ["owner", "Owner Name"],
                      ["city", "City"],
                      ["gstin", "GSTIN"],
                      ["phone", "Phone"],
                      ["email", "Email"],
                    ] as const).map(([k, label]) => (
                      <div key={k}>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
                        <input
                          value={profile[k]}
                          onChange={(e) => setProfile((p) => ({ ...p, [k]: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* USERS */}
            {tab === "users" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-bold text-slate-900 mb-3">Add User to this Business Account</p>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      value={nuName}
                      onChange={(e) => setNuName(e.target.value)}
                      placeholder="Full name"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      value={nuEmail}
                      onChange={(e) => setNuEmail(e.target.value)}
                      placeholder="email@business.in"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <select
                      value={nuRole}
                      onChange={(e) => setNuRole(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                    >
                      {TENANT_ROLES.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                    <button
                      onClick={addUser}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Add User
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">User & Email</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tenant.users.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                            No users in this business account yet.
                          </td>
                        </tr>
                      )}
                      {tenant.users.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <p className="font-bold text-slate-900">{u.name}</p>
                            <p className="text-[11px] text-slate-400">{u.email}</p>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              onChange={(e) =>
                                setUsers(tenant.users.map((x) => (x.id === u.id ? { ...x, role: e.target.value } : x)))
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                            >
                              {TENANT_ROLES.map((r) => (
                                <option key={r}>{r}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() =>
                                setUsers(
                                  tenant.users.map((x) =>
                                    x.id === u.id ? { ...x, status: x.status === "Active" ? "Suspended" : "Active" } : x
                                  )
                                )
                              }
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                                u.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                              }`}
                            >
                              {u.status}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right space-x-1">
                            <button
                              onClick={() => onNotify(`Sent password reset to ${u.email}`)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              Reset Pass
                            </button>
                            <button
                              onClick={() => {
                                setUsers(tenant.users.filter((x) => x.id !== u.id));
                                onNotify(`Removed ${u.name}`);
                              }}
                              className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5 inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BRANCHES */}
            {tab === "branches" && (
              <div className="space-y-4">
                {!tenant.features.multiBranch && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                    Multi-branch is disabled on this tenant&apos;s plan. Enable it under <strong>Plan &amp; Features</strong> to let them use more than one branch.
                  </div>
                )}
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-bold text-slate-900 mb-3">Add Branch / Location</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      value={nbName}
                      onChange={(e) => setNbName(e.target.value)}
                      placeholder="Branch name (e.g. Baner Outlet)"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      value={nbCity}
                      onChange={(e) => setNbCity(e.target.value)}
                      placeholder="City"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <button
                      onClick={addBranch}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Add Branch
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tenant.branches.map((b) => (
                    <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{b.name}</p>
                        <p className="text-[11px] text-slate-500">{b.city}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-1">{b.gstin}</p>
                      </div>
                      <button
                        onClick={() => {
                          setBranches(tenant.branches.filter((x) => x.id !== b.id));
                          onNotify(`Removed branch ${b.name}`);
                        }}
                        className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PLAN & FEATURES */}
            {tab === "plan" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">Subscription & Limits</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Plan</label>
                      <select
                        value={tenant.plan}
                        onChange={(e) => {
                          onPatch({ plan: e.target.value });
                          onNotify(`Changed ${tenant.business} to ${e.target.value}`);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                      >
                        <option>{tenant.plan}</option>
                        {planNames.filter((p) => p !== tenant.plan).map((p) => (
                          <option key={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">AI Monthly Quota</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={tenant.aiQuota}
                          onChange={(e) => onPatch({ aiQuota: Number(e.target.value) || 0 })}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                        />
                        <button
                          onClick={() => {
                            onPatch({ aiQuota: tenant.aiQuota + 500 });
                            onNotify(`+500 AI quota for ${tenant.business}`);
                          }}
                          className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                        >
                          +500
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                      <select
                        value={tenant.status}
                        onChange={(e) => {
                          onPatch({ status: e.target.value as TenantRecord["status"] });
                          onNotify(`${tenant.business} set to ${e.target.value}`);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                      >
                        <option>Active</option>
                        <option>Trial</option>
                        <option>Suspended</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Renewal / Expiry</label>
                      <div className="flex items-center gap-2">
                        <input
                          value={tenant.expiry}
                          onChange={(e) => onPatch({ expiry: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                        />
                        <button
                          onClick={() => {
                            onPatch({ expiry: "Extended (+14d)" });
                            onNotify(`Extended +14 days for ${tenant.business}`);
                          }}
                          className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                        >
                          +14d
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">Per-Tenant Feature Overrides</h3>
                  <p className="text-[11px] text-slate-500 -mt-2">
                    Toggle individual modules for this business regardless of its plan defaults.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FEATURE_LABELS.map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 cursor-pointer hover:bg-slate-50"
                      >
                        <span className="text-xs font-semibold text-slate-700">{label}</span>
                        <input
                          type="checkbox"
                          checked={tenant.features[key]}
                          onChange={(e) => {
                            setFeature(key, e.target.checked);
                            onNotify(`${label} ${e.target.checked ? "enabled" : "disabled"} for ${tenant.business}`);
                          }}
                          className="h-4 w-4 accent-indigo-600 rounded"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* BILLING */}
            {tab === "billing" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] text-slate-500">Monthly Recurring Revenue</p>
                    <p className="mt-1 text-xl font-extrabold text-emerald-600">{inr(tenant.mrr)}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] text-slate-500">Annual Run-Rate</p>
                    <p className="mt-1 text-xl font-extrabold text-slate-900">{inr(tenant.mrr * 12)}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] text-slate-500">Next Renewal</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">{tenant.expiry}</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">Billing Actions</h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onNotify(`Generated GST invoice for ${tenant.business} (${inr(tenant.mrr)})`)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      <CreditCard className="h-3.5 w-3.5" /> Generate Invoice
                    </button>
                    <button
                      onClick={() => onNotify(`Marked current cycle Paid for ${tenant.business}`)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Cycle Paid
                    </button>
                    <button
                      onClick={() => onNotify(`Emailed receipt to ${tenant.email}`)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Email Receipt
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* DANGER ZONE */}
            {tab === "danger" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-xs font-bold text-slate-900">Reset Owner Password</p>
                      <p className="text-[11px] text-slate-500">Send a secure reset link to {tenant.email}</p>
                    </div>
                    <button
                      onClick={() => onNotify(`Password reset link sent to ${tenant.email}`)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5" /> Send Reset
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-xs font-bold text-slate-900">Force Logout All Sessions</p>
                      <p className="text-[11px] text-slate-500">Invalidate every active JWT for this tenant</p>
                    </div>
                    <button
                      onClick={() => onNotify(`Revoked all sessions for ${tenant.business}`)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Force Logout
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {tenant.status === "Suspended" ? "Activate Tenant" : "Suspend Tenant"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {tenant.status === "Suspended"
                          ? "Restore full access to the business account"
                          : "Blocks logins & writes; data is preserved"}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const next = tenant.status === "Suspended" ? "Active" : "Suspended";
                        onPatch({ status: next });
                        onNotify(`${tenant.business} marked ${next}`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 cursor-pointer"
                    >
                      {tenant.status === "Suspended" ? "Activate" : "Suspend"}
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-rose-600" />
                    <p className="text-xs font-bold text-rose-800">Delete Tenant Permanently</p>
                  </div>
                  <p className="text-[11px] text-rose-700 mb-3">
                    Removes {tenant.business}, its {tenant.users.length} users and all associated records from the platform. This cannot be undone.
                  </p>
                  {!deleteArmed ? (
                    <button
                      onClick={() => setDeleteArmed(true)}
                      className="rounded-xl border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      Delete Tenant…
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onDelete();
                          onNotify(`Deleted tenant ${tenant.business}`);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Confirm Permanent Delete
                      </button>
                      <button
                        onClick={() => setDeleteArmed(false)}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
