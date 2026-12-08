"use client";

import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  Smartphone,
  Building2,
  FileText,
  MapPin,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { BiznivaLogo } from "./BiznivaLogo";
import { BusinessProfile } from "@/data/mockData";

export function OnboardingWizardModal({
  onClose,
  onComplete,
}: {
  onClose: () => void;
  onComplete: (biz: BusinessProfile) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [contact, setContact] = useState("+91 98230 55441");
  const [otp, setOtp] = useState("482910");
  const [otpSent, setOtpSent] = useState(false);

  const [bizName, setBizName] = useState("");
  const [industry, setIndustry] = useState("Retail & Wholesale");
  const [gstin, setGstin] = useState("");
  const [city, setCity] = useState("Pune, MH");
  const [fy, setFy] = useState("2026-27");
  const [prefix, setPrefix] = useState("BNV/26-27/");
  const [branchName, setBranchName] = useState("Main Store & Godown");

  const handleFinish = () => {
    const newBiz: BusinessProfile = {
      id: `biz-${Date.now()}`,
      name: bizName.trim() || "New Bizniva Business",
      category: industry,
      gstin: gstin.trim() || "27AABCN1234F1Z2",
      branchCount: 1,
      city,
      plan: "Business",
      invoicePrefix: prefix,
      financialYear: fy,
      phone: contact,
      email: "owner@bizniva.in",
    };
    onComplete(newBiz);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <BiznivaLogo size="sm" compact />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Module A — Business Registration & Setup
              </h2>
              <p className="text-[11px] text-slate-500">
                Step {step} of 4 • First-time customer onboarding flow
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Progress */}
        <div className="grid grid-cols-4 border-b border-slate-100 bg-white text-[11px] font-semibold">
          {[
            { n: 1, label: "1. OTP Verify" },
            { n: 2, label: "2. Business" },
            { n: 3, label: "3. Tax & FY" },
            { n: 4, label: "4. Branch" },
          ].map((s) => (
            <div
              key={s.n}
              className={`py-2.5 text-center border-b-2 transition ${
                step === s.n
                  ? "border-indigo-600 text-indigo-700 bg-indigo-50/40"
                  : step > s.n
                  ? "border-emerald-500 text-emerald-700"
                  : "border-transparent text-slate-400"
              }`}
            >
              {s.label}
            </div>
          ))}
        </div>

        <div className="p-6 space-y-4">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Smartphone className="h-4 w-4 text-indigo-600" />
                Mobile / Email Registration & OTP Verification
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Mobile Number or Email
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setOtpSent(true)}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    {otpSent ? "OTP Sent ✓" : "Send OTP"}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Enter 6-Digit OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono tracking-widest text-center"
                />
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-[11px] text-emerald-800 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Secure JWT/session + multi-tenant business isolation enabled.
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Building2 className="h-4 w-4 text-indigo-600" />
                Create Business Profile & Industry Selection
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="e.g., Patel Hardware & Paints"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Business Category
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <option>Retail & Wholesale</option>
                    <option>Distributor</option>
                    <option>Service business</option>
                    <option>Manufacturing</option>
                    <option>Restaurant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    City & State
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <FileText className="h-4 w-4 text-indigo-600" />
                GSTIN, Financial Year & Invoice Numbering
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  GSTIN (15-digit)
                </label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  placeholder="27AABCP1234M1Z5"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Financial Year
                  </label>
                  <select
                    value={fy}
                    onChange={(e) => setFy(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <option>2026-27</option>
                    <option>2025-26</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Invoice Prefix
                  </label>
                  <input
                    type="text"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <MapPin className="h-4 w-4 text-indigo-600" />
                Primary Branch / Warehouse Setup
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Primary Location Name
                </label>
                <input
                  type="text"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3.5 text-xs text-indigo-900">
                Setup complete hone ke baad aap <strong>Products, Customers</strong>{" "}
                Excel/CSV se bulk import kar sakte hain aur staff ko roles assign
                kar sakte hain.
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Back
          </button>
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => ((s + 1) as 1 | 2 | 3 | 4))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Continue <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" /> Launch Business Workspace
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
