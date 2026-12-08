"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Building2,
  FileText,
  MapPin,
  Store,
  Warehouse,
  Truck,
  Wrench,
  Factory,
  UtensilsCrossed,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Users,
} from "lucide-react";
import { BiznivaLogo } from "@/components/BiznivaLogo";
import {
  AuthLeftPanel,
  GoogleIcon,
  MicrosoftIcon,
} from "@/components/AuthBrandPanel";

const INDUSTRIES = [
  { name: "Retail shop", icon: Store },
  { name: "Wholesaler", icon: Warehouse },
  { name: "Distributor", icon: Truck },
  { name: "Service business", icon: Wrench },
  { name: "Manufacturing", icon: Factory },
  { name: "Restaurant", icon: UtensilsCrossed },
];

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [oauthStatus, setOauthStatus] = useState<string | null>(null);

  // Step 1: Account & OTP
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("+91 ");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);

  // Step 2: Business Profile & Industry
  const [bizName, setBizName] = useState("");
  const [industry, setIndustry] = useState("Retail shop");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Pune, Maharashtra");

  // Step 3: GSTIN, FY, Currency & Invoice Numbering
  const [gstStatus, setGstStatus] = useState("GST Registered (Regular)");
  const [gstin, setGstin] = useState("");
  const [fy, setFy] = useState("2026-27 (Apr - Mar)");
  const [currency, setCurrency] = useState("INR (₹)");
  const [invoicePrefix, setInvoicePrefix] = useState("BNV/26-27/");
  const [defaultTax, setDefaultTax] = useState("18% GST");

  // Step 4: Branch, Staff Invite, Excel Migration & Plan
  const [branchName, setBranchName] = useState("Main Store & Warehouse");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Accountant");
  const [excelImportLater, setExcelImportLater] = useState(true);
  const [plan, setPlan] = useState("Business (₹1,999/mo)");

  const handleOAuthSignup = (provider: "Google" | "Microsoft") => {
    setOauthStatus(`Connected with ${provider}! Moving to Business Profile...`);
    setTimeout(() => {
      setOauthStatus(null);
      setStep(2);
    }, 650);
  };

  const handleDigitChange = (idx: number, val: string) => {
    const char = val.replace(/[^0-9]/g, "").slice(-1);
    setOtpDigits((prev) => prev.map((d, i) => (i === idx ? char : d)));
  };

  const passStrength =
    password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem("bizniva_authed", "1");
      localStorage.setItem("bizniva_portal", "business");
    } catch {}
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <AuthLeftPanel />

      <div className="flex-1 relative flex flex-col justify-center items-center p-5 sm:p-8 overflow-y-auto bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:22px_22px]">
        <div className="w-full max-w-xl space-y-5">
          <div className="lg:hidden flex justify-center">
            <BiznivaLogo size="lg" />
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-200/60 overflow-hidden">
            {/* Top gradient accent bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-blue-500 to-emerald-500" />

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                    Module A • Business Onboarding
                  </span>
                  <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Create your Bizniva Business
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Register, verify OTP & configure GST, branches, and team roles
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[10px] font-bold text-emerald-700">
                  14-Day Free Trial
                </span>
              </div>

              {/* Progress Stepper */}
              <div className="grid grid-cols-4 gap-2 text-[11px] font-bold">
                {[
                  { n: 1, label: "1. Account" },
                  { n: 2, label: "2. Business" },
                  { n: 3, label: "3. GST & Tax" },
                  { n: 4, label: "4. Branch & Plan" },
                ].map((s) => (
                  <button
                    key={s.n}
                    type="button"
                    onClick={() => setStep(s.n as 1 | 2 | 3 | 4)}
                    className={`rounded-xl py-2 px-2 text-center border transition cursor-pointer ${
                      step === s.n
                        ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                        : step > s.n
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}
                  >
                    {step > s.n ? `✓ ${s.label.split(". ")[1]}` : s.label}
                  </button>
                ))}
              </div>

              {/* Social Signup on Step 1 */}
              {step === 1 && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleOAuthSignup("Google")}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition cursor-pointer"
                    >
                      <GoogleIcon />
                      <span>Sign up with Google</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOAuthSignup("Microsoft")}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition cursor-pointer"
                    >
                      <MicrosoftIcon />
                      <span>Sign up with Microsoft</span>
                    </button>
                  </div>

                  {oauthStatus && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      {oauthStatus}
                    </div>
                  )}

                  <div className="relative flex items-center">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="mx-3 shrink-0 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      or register with Mobile / Email & OTP
                    </span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>
                </>
              )}

              <form onSubmit={handleComplete} className="space-y-4">
                {step === 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g., Rajesh Sharma"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mobile Number & OTP Verification
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="+91 98230 11223"
                          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setOtpSent(true);
                            setOtpDigits(["4", "8", "2", "9", "1", "0"]);
                          }}
                          className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 shrink-0 cursor-pointer"
                        >
                          {otpSent ? "OTP Sent ✓" : "Send OTP"}
                        </button>
                      </div>
                      <div className="mt-2.5 grid grid-cols-6 gap-2">
                        {otpDigits.map((d, i) => (
                          <input
                            key={i}
                            type="text"
                            maxLength={1}
                            placeholder="•"
                            value={d}
                            onChange={(e) => handleDigitChange(i, e.target.value)}
                            className="h-10 rounded-xl border border-slate-200 text-center font-mono text-sm font-bold text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Work Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="owner@business.in"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPass ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Create password"
                          className="w-full rounded-xl border border-slate-200 pl-3.5 pr-9 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((s) => !s)}
                          className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {password.length > 0 && (
                        <div className="mt-1.5 flex gap-1">
                          {[1, 2, 3].map((lvl) => (
                            <div
                              key={lvl}
                              className={`h-1 flex-1 rounded-full ${
                                passStrength >= lvl
                                  ? passStrength === 3
                                    ? "bg-emerald-500"
                                    : passStrength === 2
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                                  : "bg-slate-200"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
                      <Building2 className="h-4 w-4" /> Business Profile & Industry Template
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Business / Trade Name
                      </label>
                      <input
                        type="text"
                        value={bizName}
                        onChange={(e) => setBizName(e.target.value)}
                        placeholder="e.g., Sharma Electronics & Traders"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Select Business Category
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {INDUSTRIES.map((ind) => {
                          const Icon = ind.icon;
                          const selected = industry === ind.name;
                          return (
                            <button
                              key={ind.name}
                              type="button"
                              onClick={() => setIndustry(ind.name)}
                              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                                selected
                                  ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600"
                                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{ind.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          City & State
                        </label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Registered Address
                        </label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Shop/Office No, Street"
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2 flex items-center gap-2 text-xs font-bold text-indigo-700">
                      <FileText className="h-4 w-4" /> GSTIN, Financial Year & Invoice Config
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        GST Registration Type
                      </label>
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
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">
                          GSTIN (15-digit)
                        </label>
                        {gstin.length === 15 && (
                          <span className="text-[10px] font-bold text-emerald-600">
                            Valid Length ✓
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        maxLength={15}
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        placeholder="27AABCS1429B1Z5"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Financial Year
                      </label>
                      <select
                        value={fy}
                        onChange={(e) => setFy(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs"
                      >
                        <option>2026-27 (Apr - Mar)</option>
                        <option>2025-26 (Apr - Mar)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Currency & Default Tax
                      </label>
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
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">
                          Invoice Numbering Prefix
                        </label>
                        <span className="text-[11px] font-mono font-bold text-indigo-600">
                          Preview: {invoicePrefix}0001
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
                )}

                {step === 4 && (
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
                      <MapPin className="h-4 w-4" /> Branch, Team Invite & Subscription Plan
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Primary Branch / Warehouse Name
                      </label>
                      <input
                        type="text"
                        value={branchName}
                        onChange={(e) => setBranchName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="sm:col-span-2">
                        <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1">
                          <Users className="h-3.5 w-3.5 text-indigo-600" /> Invite Staff (Optional)
                        </label>
                        <input
                          type="email"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          placeholder="accountant@business.in"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Assign Role
                        </label>
                        <select
                          value={inviteRole}
                          onChange={(e) => setInviteRole(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                        >
                          <option>Accountant</option>
                          <option>Admin</option>
                          <option>Sales Staff</option>
                          <option>Inventory Manager</option>
                          <option>Cashier</option>
                        </select>
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={excelImportLater}
                        onChange={(e) => setExcelImportLater(e.target.checked)}
                        className="h-4 w-4 accent-indigo-600 rounded"
                      />
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Open Excel/CSV Product & Customer Migration after setup</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      {[
                        { label: "Starter (₹499/mo)", desc: "1 Business, Basic Billing" },
                        { label: "Growth (₹999/mo)", desc: "Reports & AI Assistant" },
                        { label: "Business (₹1,999/mo)", desc: "Multi-Branch & Automation" },
                      ].map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => setPlan(p.label)}
                          className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                            plan === p.label
                              ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <p className="font-bold text-slate-900">{p.label}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{p.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={step === 1}
                    onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => ((s + 1) as 1 | 2 | 3 | 4))}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:from-indigo-700 hover:to-blue-700 shadow-sm cursor-pointer"
                    >
                      <span>Next Step</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Launch Bizniva Workspace
                    </button>
                  )}
                </div>
              </form>

              <p className="text-center text-xs text-slate-600">
                Already have a Bizniva account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  Login here →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
