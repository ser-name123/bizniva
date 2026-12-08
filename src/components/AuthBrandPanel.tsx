"use client";

import React from "react";
import { ShieldCheck, Sparkles, TrendingUp, CheckCircle2 } from "lucide-react";
import { BiznivaLogo } from "./BiznivaLogo";

export function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function MicrosoftIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

export function AuthLeftPanel() {
  return (
    <div className="hidden lg:flex lg:w-[44%] relative overflow-hidden flex-col justify-between bg-slate-950 p-10 text-white">
      {/* Ambient Radial Glows + Subtle Grid */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="relative z-10">
        <BiznivaLogo theme="dark" size="lg" />
        <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          One Business. One Platform. One AI Assistant.
        </div>
        <h1 className="mt-4 text-3xl xl:text-4xl font-extrabold leading-[1.15] tracking-tight">
          Run Your Entire Business on{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
            Autopilot
          </span>
        </h1>
        <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-md">
          GST billing, multi-warehouse AVCO inventory, purchases, CRM, and
          Hinglish AI automation — built for Indian SMBs.
        </p>
      </div>

      {/* Live Product Preview Glass Card */}
      <div className="relative z-10 my-6 rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-md shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="text-[11px] font-medium text-slate-400">
              Live Business Snapshot
            </p>
            <p className="text-lg font-extrabold text-white mt-0.5">
              ₹3,21,600{" "}
              <span className="text-xs font-bold text-emerald-400 ml-1">
                +14.2% MTD
              </span>
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>

        {/* Simulated Hinglish AI Command */}
        <div className="rounded-xl bg-slate-900/80 border border-indigo-400/25 p-3 space-y-2">
          <div className="flex items-center gap-2 text-[11px] text-indigo-300 font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>&quot;Rahul ke naam se 25,000 ka invoice bana do&quot;</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1 border-t border-white/10">
            <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" /> GST Invoice #BNV-0418 Ready
            </span>
            <span className="font-mono text-slate-400">CGST+SGST 18%</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="rounded-lg bg-white/5 py-2 px-1">
            <p className="font-extrabold text-white">7 Roles</p>
            <p className="text-[10px] text-slate-400">RBAC Control</p>
          </div>
          <div className="rounded-lg bg-white/5 py-2 px-1">
            <p className="font-extrabold text-white">AVCO</p>
            <p className="text-[10px] text-slate-400">Stock Ledger</p>
          </div>
          <div className="rounded-lg bg-white/5 py-2 px-1">
            <p className="font-extrabold text-white">Excel</p>
            <p className="text-[10px] text-slate-400">Import/Export</p>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Multi-Tenant Isolated & Encrypted
        </span>
        <span className="font-semibold text-slate-300">DPDP & GST Ready</span>
      </div>
    </div>
  );
}
