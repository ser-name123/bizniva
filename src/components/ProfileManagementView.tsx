"use client";

import React, { useState } from "react";
import {
  UserCheck,
  Building2,
  FileText,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Store,
  Warehouse,
  Truck,
  Wrench,
  Factory,
  UtensilsCrossed,
  Plus,
  Trash2,
  Download,
  Lock,
  Save,
  KeyRound,
  Laptop,
  LogOut,
} from "lucide-react";
import { BusinessProfile, BranchItem } from "@/data/mockData";
import { GoogleIcon, MicrosoftIcon } from "./AuthBrandPanel";
import { CrudModal } from "./CrudModal";
import { mergeOptions, pluck } from "@/lib/lookups";
import { fileToDataUrl } from "@/lib/imageUpload";

const INDUSTRIES = [
  { name: "Retail & Wholesale", icon: Store },
  { name: "Wholesaler", icon: Warehouse },
  { name: "Distributor", icon: Truck },
  { name: "Service business", icon: Wrench },
  { name: "Manufacturing", icon: Factory },
  { name: "Restaurant", icon: UtensilsCrossed },
];

type ProfileTab = "account" | "business" | "gst" | "branches";

export function ProfileManagementView({
  activeBusiness,
  onUpdateBusiness,
  branches,
  setBranches,
  onNotify,
}: {
  activeBusiness: BusinessProfile;
  onUpdateBusiness: (updated: BusinessProfile) => void;
  branches: BranchItem[];
  setBranches: React.Dispatch<React.SetStateAction<BranchItem[]>>;
  onNotify: (msg: string) => void;
}) {
  const [tab, setTab] = useState<ProfileTab>("account");

  // Account & Security state
  const [fullName, setFullName] = useState("Rajesh Sharma");
  const [mobile, setMobile] = useState(activeBusiness.phone || "+91 98230 11223");
  const [email, setEmail] = useState(activeBusiness.email || "rajesh@sharmaelectronics.in");
  const [googleLinked, setGoogleLinked] = useState(true);
  const [msLinked, setMsLinked] = useState(false);
  const [twoFactorOtp, setTwoFactorOtp] = useState(true);
  const [sessions, setSessions] = useState([
    { id: "s1", device: "Chrome on Windows 11", location: "Pune, IN", time: "Active now", current: true },
    { id: "s2", device: "Bizniva Android App", location: "Pune, IN", time: "2 hrs ago", current: false },
  ]);
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");

  // Business Profile state
  const [bizName, setBizName] = useState(activeBusiness.name);
  const [category, setCategory] = useState(activeBusiness.category);
  const [city, setCity] = useState(activeBusiness.city);
  const [address, setAddress] = useState("Shop 14, MG Road Commercial Complex, Pune - 411001");
  const [logo, setLogo] = useState(activeBusiness.logo || "");

  // GST & Invoice state
  const [gstStatus, setGstStatus] = useState("GST Registered (Regular)");
  const [gstin, setGstin] = useState(activeBusiness.gstin);
  const [fy, setFy] = useState(activeBusiness.financialYear || "2026-27");
  const [currency, setCurrency] = useState("INR (₹)");
  const [invoicePrefix, setInvoicePrefix] = useState(activeBusiness.invoicePrefix || "BNV/26-27/");
  const [defaultTax, setDefaultTax] = useState("18% GST");

  const [branchModal, setBranchModal] = useState(false);

  const handleSaveBusinessChanges = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBusiness({
      ...activeBusiness,
      name: bizName,
      category,
      city,
      gstin,
      financialYear: fy,
      invoicePrefix,
      phone: mobile,
      email,
      logo: logo || undefined,
    });
    onNotify("Profile & Business settings saved!");
  };

  return (
    <div className="space-y-6">
      {/* Profile Hero Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white text-xl font-extrabold flex items-center justify-center shadow-md shrink-0">
            {fullName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">{fullName}</h2>
              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                Business Owner
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> OTP Verified
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {email} • {mobile} • Active: <strong className="text-slate-800">{activeBusiness.name}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-emerald-400">
            {activeBusiness.plan} Plan
          </span>
          <div className="w-40 space-y-1">
            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
              <span>Profile Completeness</span>
              <span className="text-emerald-600">95%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full w-[95%] rounded-full bg-emerald-500" />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Tabs matching Signup Form */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "account", label: "1. Account, OTP & OAuth", icon: UserCheck },
          { id: "business", label: "2. Business & Industry", icon: Building2 },
          { id: "gst", label: "3. GSTIN, FY & Invoices", icon: FileText },
          { id: "branches", label: "4. Branches & Plan", icon: MapPin },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as ProfileTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                tab === t.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ACCOUNT, OTP & OAUTH */}
      {tab === "account" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSaveBusinessChanges}
            className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900">Personal & Contact Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Mobile</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => onNotify(`OTP sent to ${mobile}`)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Smartphone className="h-3.5 w-3.5 inline mr-1" /> Verify
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" /> Save Account Details
              </button>
            </div>

            {/* Password & 2FA Security */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <KeyRound className="h-4 w-4 text-indigo-600" /> Password & 2FA OTP Security
                </span>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={twoFactorOtp}
                    onChange={(e) => {
                      setTwoFactorOtp(e.target.checked);
                      onNotify(`2FA OTP Login ${e.target.checked ? "enabled" : "disabled"}`);
                    }}
                    className="h-4 w-4 accent-indigo-600 rounded"
                  />
                  Require OTP on new devices
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  placeholder="Current password"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="New strong password"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPass("");
                    setNewPass("");
                    onNotify("Password updated securely");
                  }}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </div>

            {/* Active Sessions */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-bold text-slate-900">Active Devices & Sessions</p>
              {sessions.map((s) => (
                <div key={s.id} className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <Laptop className="h-4 w-4 text-indigo-600" />
                    <div>
                      <p className="font-semibold text-slate-900">{s.device}</p>
                      <p className="text-[10px] text-slate-500">{s.location} • {s.time}</p>
                    </div>
                  </div>
                  {s.current ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      Current
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSessions((prev) => prev.filter((x) => x.id !== s.id));
                        onNotify(`Revoked session: ${s.device}`);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      <LogOut className="h-3 w-3" /> Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </form>

          {/* Connected OAuth & DPDP */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Connected Sign-In Providers</h3>
              <div className="rounded-xl border border-slate-200 p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-semibold">
                  <GoogleIcon />
                  <span>Google Account</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGoogleLinked((v) => !v);
                    onNotify(googleLinked ? "Unlinked Google account" : "Linked Google account");
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    googleLinked
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-900 text-white"
                  }`}
                >
                  {googleLinked ? "Connected ✓" : "Connect"}
                </button>
              </div>
              <div className="rounded-xl border border-slate-200 p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-semibold">
                  <MicrosoftIcon />
                  <span>Microsoft Account</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMsLinked((v) => !v);
                    onNotify(msLinked ? "Unlinked Microsoft account" : "Linked Microsoft account");
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    msLinked
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-900 text-white"
                  }`}
                >
                  {msLinked ? "Connected ✓" : "Connect"}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Lock className="h-4 w-4 text-indigo-600" /> Security & DPDP Privacy
              </div>
              <p className="text-[11px] text-slate-500">
                Download a copy of your business records or manage session tokens.
              </p>
              <button
                type="button"
                onClick={() => onNotify("Prepared full business data export archive")}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Request Data Export
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BUSINESS PROFILE & INDUSTRY */}
      {tab === "business" && (
        <form
          onSubmit={handleSaveBusinessChanges}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900">Business Profile & Industry Category</h3>

          {/* Business logo uploader */}
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center text-[10px] font-semibold text-slate-400">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="Business logo" className="h-full w-full object-cover" />
              ) : (
                "No logo"
              )}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700">Business Logo</p>
              <p className="text-[11px] text-slate-400">Shown on invoices, the sidebar & brand kit.</p>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">
                  {logo ? "Replace" : "Upload Logo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) setLogo(await fileToDataUrl(file));
                      e.target.value = "";
                    }}
                  />
                </label>
                {logo && (
                  <button
                    type="button"
                    onClick={() => setLogo("")}
                    className="text-[11px] font-semibold text-rose-600 hover:text-rose-700"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Business / Trade Name</label>
              <input
                type="text"
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Industry Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {INDUSTRIES.map((ind) => {
                  const Icon = ind.icon;
                  const selected = category === ind.name;
                  return (
                    <button
                      key={ind.name}
                      type="button"
                      onClick={() => setCategory(ind.name)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                        selected
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{ind.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City & State</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Update Business Profile
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: GSTIN, FY & INVOICE CONFIG */}
      {tab === "gst" && (
        <form
          onSubmit={handleSaveBusinessChanges}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900">GSTIN, Financial Year & Invoice Numbering</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GST Registration Type</label>
              <select
                value={gstStatus}
                onChange={(e) => setGstStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs"
              >
                <option>GST Registered (Regular)</option>
                <option>GST Composition</option>
                <option>Unregistered / Non-GST</option>
              </select>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">15-Digit GSTIN</label>
                {gstin.length === 15 && (
                  <span className="text-[10px] font-bold text-emerald-600">Valid Format ✓</span>
                )}
              </div>
              <input
                type="text"
                maxLength={15}
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Financial Year</label>
              <select
                value={fy}
                onChange={(e) => setFy(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs"
              >
                <option>2026-27</option>
                <option>2025-26</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Currency & Default Tax</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs"
                >
                  <option>INR (₹)</option>
                  <option>USD ($)</option>
                </select>
                <select
                  value={defaultTax}
                  onChange={(e) => setDefaultTax(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs"
                >
                  <option>18% GST</option>
                  <option>12% GST</option>
                  <option>5% GST</option>
                  <option>0% Exempt</option>
                </select>
              </div>
            </div>
            <div className="sm:col-span-2">
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Invoice Numbering Prefix</label>
                <span className="text-[11px] font-mono font-bold text-indigo-600">
                  Next Invoice: {invoicePrefix}0419
                </span>
              </div>
              <input
                type="text"
                value={invoicePrefix}
                onChange={(e) => setInvoicePrefix(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save Tax & Invoice Config
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: BRANCHES & SUBSCRIPTION */}
      {tab === "branches" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Branches & Warehouses</h3>
                <p className="text-xs text-slate-500">Locations linked to {activeBusiness.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setBranchModal(true)}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Location
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {branches.map((br) => (
                <div
                  key={br.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-start justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{br.name}</p>
                    <p className="text-[11px] text-indigo-600 font-semibold">{br.type}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {br.city} • {br.manager}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBranches((p) => p.filter((x) => x.id !== br.id));
                      onNotify(`Removed ${br.name}`);
                    }}
                    className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-indigo-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Active Subscription: {activeBusiness.plan} Plan
                </p>
                <p className="text-xs text-slate-600">
                  Multi-branch, AI Assistant & Automation Engine enabled • Renews 01 Jan 2027
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNotify("Plan upgrade request sent to Bizniva billing")}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer shrink-0"
            >
              Manage Subscription
            </button>
          </div>
        </div>
      )}

      {branchModal && (
        <CrudModal
          title="Add Branch or Warehouse"
          fields={[
            { key: "name", label: "Branch / Warehouse Name", required: true },
            { key: "type", label: "Type", type: "select", options: ["Branch + Store", "Warehouse", "Head Office"] },
            {
              key: "city",
              label: "City",
              type: "combobox",
              required: true,
              options: mergeOptions([], pluck(branches, "city")),
              placeholder: "Pick or type a city…",
            },
            { key: "manager", label: "Manager Name", required: true },
          ]}
          onClose={() => setBranchModal(false)}
          onSubmit={(vals) => {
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
          }}
        />
      )}
    </div>
  );
}
