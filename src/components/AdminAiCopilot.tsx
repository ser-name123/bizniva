"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Send,
  ShieldCheck,
  X,
  CheckCircle2,
  Building2,
  CreditCard,
  Cpu,
  CalendarPlus,
  PauseCircle,
} from "lucide-react";
import type { TenantRecord } from "./SuperAdminView";

type AdminPayload =
  | { kind: "suspend"; id: string }
  | { kind: "activate"; id: string }
  | { kind: "extend"; ids: string[] }
  | { kind: "quota"; ids: string[] }
  | { kind: "navigate"; tab: string };

interface AdminMsg {
  id: string;
  sender: "user" | "ai";
  text: string;
  card?: {
    title: string;
    tool: string;
    details: { label: string; value: string }[];
    actionLabel: string;
    status?: "pending" | "confirmed" | "rejected";
    payload?: AdminPayload;
  };
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const SAMPLE = [
  { label: "Kaunse tenants ke trial expire ho rahe hain?", icon: CalendarPlus },
  { label: "Kaunse tenants AI quota se over hain?", icon: Cpu },
  { label: "Total MRR aur revenue summary dikhao", icon: CreditCard },
  { label: "Sai Kirana ko suspend karo", icon: PauseCircle },
];

function findTenant(s: string, tenants: TenantRecord[]): TenantRecord | null {
  const lower = s.toLowerCase();
  for (const t of tenants) {
    if (lower.includes(t.business.toLowerCase())) return t;
    const first = t.business.split(" ")[0].toLowerCase();
    if (first.length >= 3 && lower.includes(first)) return t;
    const ownerFirst = t.owner.split(" ")[0].toLowerCase();
    if (ownerFirst.length >= 3 && lower.includes(ownerFirst)) return t;
  }
  return null;
}

function buildAdminResponse(prompt: string, tenants: TenantRecord[]): AdminMsg {
  const lower = prompt.toLowerCase();
  const id = `aa-${Date.now()}`;

  // SUSPEND / ACTIVATE a named tenant
  if (lower.includes("suspend") || lower.includes("block") || lower.includes("band")) {
    const t = findTenant(prompt, tenants);
    if (!t)
      return { id, sender: "ai", text: "Kis tenant ko suspend karna hai? Business ka naam batayein." };
    return {
      id,
      sender: "ai",
      text: `${t.business} ko suspend karne ke liye ready. Confirm karne par login & writes block ho jayenge (data preserved).`,
      card: {
        title: "Suspend Tenant",
        tool: "tenants.suspend",
        details: [
          { label: "Business", value: t.business },
          { label: "Plan", value: t.plan },
          { label: "Current Status", value: t.status },
        ],
        actionLabel: "Confirm Suspend",
        status: "pending",
        payload: { kind: "suspend", id: t.id },
      },
    };
  }
  if (lower.includes("activate") || lower.includes("restore") || lower.includes("unblock")) {
    const t = findTenant(prompt, tenants);
    if (!t) return { id, sender: "ai", text: "Kis tenant ko activate karna hai? Naam batayein." };
    return {
      id,
      sender: "ai",
      text: `${t.business} ko activate karne ke liye ready.`,
      card: {
        title: "Activate Tenant",
        tool: "tenants.activate",
        details: [
          { label: "Business", value: t.business },
          { label: "Current Status", value: t.status },
        ],
        actionLabel: "Confirm Activate",
        status: "pending",
        payload: { kind: "activate", id: t.id },
      },
    };
  }

  // EXPIRING TRIALS / RENEWALS
  if (lower.includes("trial") || lower.includes("expire") || lower.includes("expiring") || lower.includes("renew")) {
    const expiring = tenants.filter(
      (t) => t.status === "Trial" || /left|d\)/i.test(t.expiry)
    );
    if (expiring.length === 0)
      return { id, sender: "ai", text: "Abhi koi trial/renewal expire hone wala nahi hai ✅" };
    return {
      id,
      sender: "ai",
      text: `${expiring.length} tenant(s) trial/renewal ke kagaar par hain. Confirm karne par sabko +14 din mil jayenge:`,
      card: {
        title: "Expiring Trials / Renewals",
        tool: "tenants.extend_expiring",
        details: expiring.slice(0, 6).map((t) => ({ label: t.business, value: `${t.status} • ${t.expiry}` })),
        actionLabel: "Extend All +14 Days",
        status: "pending",
        payload: { kind: "extend", ids: expiring.map((t) => t.id) },
      },
    };
  }

  // OVER AI QUOTA
  if (lower.includes("quota") || (lower.includes("ai") && (lower.includes("over") || lower.includes("limit")))) {
    const over = tenants.filter((t) => t.aiQueries >= t.aiQuota);
    if (over.length === 0)
      return { id, sender: "ai", text: "Koi bhi tenant AI quota se over nahi hai ✅" };
    return {
      id,
      sender: "ai",
      text: `${over.length} tenant(s) AI quota cross kar chuke hain. Confirm karne par sabko +500 quota milega:`,
      card: {
        title: "Tenants Over AI Quota",
        tool: "tenants.topup_quota",
        details: over.slice(0, 6).map((t) => ({ label: t.business, value: `${t.aiQueries}/${t.aiQuota} calls` })),
        actionLabel: "Add +500 Quota to All",
        status: "pending",
        payload: { kind: "quota", ids: over.map((t) => t.id) },
      },
    };
  }

  // REVENUE / MRR SUMMARY
  if (lower.includes("mrr") || lower.includes("revenue") || lower.includes("sales") || lower.includes("summary")) {
    const activeT = tenants.filter((t) => t.status !== "Suspended");
    const mrr = activeT.reduce((a, t) => a + t.mrr, 0);
    return {
      id,
      sender: "ai",
      text: `Platform revenue summary (${tenants.length} tenants):`,
      card: {
        title: "Revenue & Subscription Summary",
        tool: "reports.platform_revenue",
        details: [
          { label: "Active Tenants", value: `${activeT.length}` },
          { label: "Monthly Recurring Revenue", value: inr(mrr) },
          { label: "Annual Run-Rate", value: inr(mrr * 12) },
          { label: "Trials", value: `${tenants.filter((t) => t.status === "Trial").length}` },
        ],
        actionLabel: "Open Tenants",
        status: "pending",
        payload: { kind: "navigate", tab: "tenants" },
      },
    };
  }

  return {
    id,
    sender: "ai",
    text: "Main platform par ye kar sakta hoon: expiring trials dekhna + extend, over-quota tenants ko quota top-up, kisi tenant ko suspend/activate, aur revenue/MRR summary. Upar diye commands try karein.",
  };
}

export function AdminAiCopilot({
  tenants,
  onSuspend,
  onActivate,
  onExtend,
  onAddQuota,
  onNavigate,
  onNotify,
  onClose,
}: {
  tenants: TenantRecord[];
  onSuspend: (id: string) => void;
  onActivate: (id: string) => void;
  onExtend: (ids: string[]) => void;
  onAddQuota: (ids: string[]) => void;
  onNavigate: (tab: string) => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AdminMsg[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Namaste! Main Bizniva Platform Copilot hoon. Tenants, trials, AI quota, suspensions aur revenue ke liye command dein — har sensitive action se pehle confirmation lunga.",
    },
  ]);

  const send = (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q) return;
    const userMsg: AdminMsg = { id: `u-${Date.now()}`, sender: "user", text: q };
    const reply = buildAdminResponse(q, tenants);
    setMessages((prev) => [...prev, userMsg, reply]);
    if (!textToSend) setInput("");
  };

  const decide = (msgId: string, decision: "confirmed" | "rejected", payload?: AdminPayload) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId && m.card ? { ...m, card: { ...m.card, status: decision } } : m))
    );
    if (decision !== "confirmed" || !payload) return;
    switch (payload.kind) {
      case "suspend":
        onSuspend(payload.id);
        break;
      case "activate":
        onActivate(payload.id);
        break;
      case "extend":
        onExtend(payload.ids);
        onNotify(`Extended ${payload.ids.length} tenant(s) by +14 days`);
        break;
      case "quota":
        onAddQuota(payload.ids);
        onNotify(`Added +500 AI quota to ${payload.ids.length} tenant(s)`);
        break;
      case "navigate":
        onNavigate(payload.tab);
        onClose();
        break;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 bg-gradient-to-r from-indigo-50/70 via-white to-emerald-50/50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-300 shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">Platform Copilot</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3 w-3" /> Confirmation Guarded
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Live tenant data • Controlled actions</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick prompts */}
        <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.label}
                  onClick={() => send(s.label)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 cursor-pointer"
                >
                  <Icon className="h-3.5 w-3.5 text-indigo-500" />
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.sender === "user" ? "bg-indigo-600 text-white rounded-br-sm" : "bg-slate-100 text-slate-800 rounded-bl-sm"
                }`}
              >
                <p>{m.text}</p>
                {m.card && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5 text-slate-800 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
                      <span className="text-xs font-bold text-slate-900">{m.card.title}</span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                        {m.card.tool}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {m.card.details.map((d, i) => (
                        <div key={i} className="flex items-center justify-between gap-4">
                          <span className="text-slate-500">{d.label}</span>
                          <span className="font-semibold text-slate-900 text-right">{d.value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-2">
                      {m.card.status === "confirmed" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                          <CheckCircle2 className="h-4 w-4" /> Executed & Logged
                        </span>
                      ) : m.card.status === "rejected" ? (
                        <span className="text-xs font-semibold text-slate-400">Cancelled — No changes</span>
                      ) : (
                        <>
                          <button
                            onClick={() => decide(m.id, "confirmed", m.card!.payload)}
                            className="flex-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                          >
                            {m.card.actionLabel}
                          </button>
                          <button
                            onClick={() => decide(m.id, "rejected", m.card!.payload)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="border-t border-slate-200 p-3 bg-white"
        >
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-indigo-500 focus-within:bg-white">
            <Building2 className="h-4 w-4 text-slate-400" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='e.g., "Sai Kirana ko suspend karo" ya "trial expire ho rahe hain?"'
              className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Send <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
