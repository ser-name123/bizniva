"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Send,
  ShieldCheck,
  CheckCircle2,
  X,
  FileText,
  Package,
  TrendingUp,
  BellRing,
  ShoppingCart,
  Mic,
  History,
  Lock,
} from "lucide-react";
import type { ProductItem, InvoiceItem, CustomerItem } from "@/data/mockData";

type ReorderDraft = {
  supplier: string;
  itemsSummary: string;
  amount: number;
  items?: { productId: string; name: string; sku: string; qty: number; rate: number }[];
};

type AiActionPayload =
  | { kind: "invoice"; invoice: InvoiceItem }
  | { kind: "reorder"; draft: ReorderDraft }
  | { kind: "navigate"; nav: string }
  | { kind: "reminder"; count: number };

interface AiContext {
  products: ProductItem[];
  invoices: InvoiceItem[];
  customers: CustomerItem[];
}

interface AiMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  previewCard?: {
    title: string;
    tool: string;
    details: { label: string; value: string }[];
    actionLabel: string;
    status?: "pending" | "confirmed" | "rejected";
    payload?: AiActionPayload;
  };
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Pull the first money-like number (3+ digits, commas allowed) from the prompt. */
function parseAmount(s: string): number | null {
  const m = s.replace(/,/g, "").match(/(\d{3,})(?:\.\d+)?/);
  return m ? Number(m[1]) : null;
}

/** Try to match a known customer, else the token before "ke naam"/"ko"/"for". */
function findCustomer(s: string, customers: CustomerItem[]): string | null {
  const lower = s.toLowerCase();
  for (const c of customers) {
    if (lower.includes(c.name.toLowerCase())) return c.name;
    const first = c.name.split(" ")[0].toLowerCase();
    if (first.length >= 3 && lower.includes(first)) return c.name;
  }
  const m =
    s.match(/([A-Za-z][A-Za-z\s]+?)\s+(?:ke naam|k naam|ke liye|ko)\b/i) ||
    s.match(/\bfor\s+([A-Za-z][A-Za-z\s]+)/i);
  return m ? m[1].trim() : null;
}

const SAMPLE_PROMPTS = [
  { label: "Rahul ke naam se 25,000 ka invoice bana do", icon: FileText },
  { label: "Kaunse products ka stock 10 se kam hai?", icon: Package },
  { label: "Meri is month ki sales kitni hui?", icon: TrendingUp },
  { label: "Low-stock products ki purchase list bana do", icon: ShoppingCart },
  { label: "Jinke payment pending hain unko reminder bhejo", icon: BellRing },
];

function buildAiResponse(prompt: string, ctx: AiContext): AiMessage {
  const lower = prompt.toLowerCase();
  const id = `ai-${Date.now()}`;
  const activeInv = ctx.invoices.filter((i) => i.status !== "Cancelled");

  // ---- INTENT: create invoice ----
  const amount = parseAmount(prompt);
  const wantsInvoice =
    lower.includes("invoice") || lower.includes("bill") || lower.includes("bana");
  if (wantsInvoice && amount && amount >= 100) {
    const customer = findCustomer(prompt, ctx.customers) || "Walk-in Customer";
    const match = ctx.customers.find((c) => c.name === customer);
    const total = amount;
    const taxable = Math.round((total / 1.18) * 100) / 100;
    const tax = Math.round((total - taxable) * 100) / 100;
    const invoice: InvoiceItem = {
      id: `inv-ai-${Date.now()}`,
      invoiceNo: `BNV/26-27/AI${Math.floor(100 + Math.random() * 899)}`,
      customer,
      gstType: "CGST + SGST",
      taxInclusive: true,
      discount: 0,
      date: "08 Dec 2026",
      dueDate: "22 Dec 2026",
      subtotal: taxable,
      tax,
      total,
      paid: 0,
      status: "Draft",
      paymentMode: "Pending",
      auditNote: "Drafted by Bizniva AI (confirmed by user)",
    };
    return {
      id,
      sender: "ai",
      text: `Maine ${customer}${match?.gstin ? ` (GSTIN: ${match.gstin})` : ""} ke liye ₹${total.toLocaleString(
        "en-IN"
      )} ka GST invoice draft taiyaar kiya hai (tax-inclusive). Confirm karne par invoice sach me generate hoga.`,
      previewCard: {
        title: "Draft GST Invoice",
        tool: "billing.create_invoice_draft",
        details: [
          { label: "Customer", value: customer },
          { label: "Taxable Value", value: inr(taxable) },
          { label: "CGST (9%) + SGST (9%)", value: inr(tax) },
          { label: "Total Invoice Amount", value: inr(total) },
        ],
        actionLabel: "Confirm & Generate Invoice",
        status: "pending",
        payload: { kind: "invoice", invoice },
      },
    };
  }

  // ---- INTENT: low-stock / purchase draft ----
  if (
    (lower.includes("stock") && (lower.includes("kam") || lower.includes("low") || /\b\d{1,3}\b/.test(lower))) ||
    lower.includes("low-stock") ||
    lower.includes("purchase") ||
    lower.includes("reorder")
  ) {
    const low = ctx.products.filter(
      (p) => p.itemType === "Product" && p.stock < p.minStock
    );
    if (low.length === 0) {
      return {
        id,
        sender: "ai",
        text: "Abhi koi bhi product minimum stock level se neeche nahi hai. Sab kuch healthy hai ✅",
      };
    }
    const details = low.slice(0, 6).map((p) => ({
      label: p.name,
      value: `${p.stock} ${p.unit || "pcs"} • Min: ${p.minStock}`,
    }));
    const suggest = (p: ProductItem) => Math.max(p.maxStock - p.stock, p.minStock * 2 - p.stock, 1);
    const poAmount = low.reduce((a, p) => a + suggest(p) * p.purchasePrice, 0);
    const itemsSummary = low
      .map((p) => `${p.name} x${suggest(p)}`)
      .join(", ");
    const wantsPO = lower.includes("purchase") || lower.includes("reorder") || lower.includes("list bana");
    return {
      id,
      sender: "ai",
      text: `${low.length} product(s) ka stock minimum level se kam hai. ${
        wantsPO ? "Inka reorder Purchase Order draft ready hai:" : "Details neeche:"
      }`,
      previewCard: {
        title: wantsPO ? "Draft Reorder Purchase Order" : "Low-Stock Products",
        tool: wantsPO ? "purchases.prepare_po_draft" : "inventory.get_low_stock",
        details: wantsPO
          ? [
              ...details,
              { label: "Est. PO Value (excl. GST)", value: inr(poAmount) },
            ]
          : details,
        actionLabel: wantsPO ? "Approve & Save PO Draft" : "Create Purchase Draft",
        status: "pending",
        payload: {
          kind: "reorder",
          draft: {
            supplier: "Assorted Suppliers",
            itemsSummary,
            amount: Math.round(poAmount),
            items: low.map((p) => ({
              productId: p.id,
              name: p.name,
              sku: p.sku,
              qty: suggest(p),
              rate: p.purchasePrice,
            })),
          },
        },
      },
    };
  }

  // ---- INTENT: payment reminders ----
  if (lower.includes("reminder") || lower.includes("pending") || lower.includes("overdue") || lower.includes("due")) {
    const due = activeInv.filter((i) => i.total - i.paid > 0);
    if (due.length === 0) {
      return {
        id,
        sender: "ai",
        text: "Koi bhi customer payment pending nahi hai. Saare invoices settled hain ✅",
      };
    }
    const details = due.slice(0, 6).map((i) => ({
      label: i.customer,
      value: `${inr(i.total - i.paid)} ${i.status === "Overdue" ? "overdue" : "pending"} • ${i.invoiceNo}`,
    }));
    const totalDue = due.reduce((a, i) => a + (i.total - i.paid), 0);
    return {
      id,
      sender: "ai",
      text: `${due.length} invoice(s) ka payment pending hai (total ${inr(
        totalDue
      )}). WhatsApp + Email reminder taiyaar hai — confirm karne par queue ho jayega.`,
      previewCard: {
        title: "Pending Payment Reminders",
        tool: "crm.prepare_payment_reminders",
        details: [...details, { label: "Channel", value: "WhatsApp Business + Email" }],
        actionLabel: "Send Approved Reminders",
        status: "pending",
        payload: { kind: "reminder", count: due.length },
      },
    };
  }

  // ---- INTENT: sales analysis ----
  if (lower.includes("sales") || lower.includes("month") || lower.includes("revenue") || lower.includes("kitni")) {
    const totalSales = activeInv.reduce((a, i) => a + i.total, 0);
    const collected = activeInv.reduce((a, i) => a + i.paid, 0);
    const pct = totalSales > 0 ? Math.round((collected / totalSales) * 100) : 0;
    return {
      id,
      sender: "ai",
      text: `Aapke records ke hisaab se ab tak ki sales summary (${activeInv.length} active invoices):`,
      previewCard: {
        title: "Sales Analysis",
        tool: "reports.sales_summary",
        details: [
          { label: "Total Sales", value: inr(totalSales) },
          { label: "Invoices", value: `${activeInv.length}` },
          { label: "Collected", value: `${inr(collected)} (${pct}%)` },
          { label: "Outstanding", value: inr(Math.max(0, totalSales - collected)) },
        ],
        actionLabel: "Open Reports",
        status: "pending",
        payload: { kind: "navigate", nav: "reports" },
      },
    };
  }

  return {
    id,
    sender: "ai",
    text: `Maine aapka request samajhne ki koshish ki. Main abhi inme madad kar sakta hoon: invoice banana, low-stock dekhna, reorder PO draft, payment reminders, aur sales summary. Upar diye commands try karein.`,
  };
}

export function AiAssistantPanel({
  isDrawer = false,
  onClose,
  products = [],
  invoices = [],
  customers = [],
  onCreateInvoice,
  onCreateReorderPO,
  onNavigate,
  onNotify,
}: {
  isDrawer?: boolean;
  onClose?: () => void;
  products?: ProductItem[];
  invoices?: InvoiceItem[];
  customers?: CustomerItem[];
  onCreateInvoice?: (inv: InvoiceItem) => void;
  onCreateReorderPO?: (draft: ReorderDraft) => void;
  onNavigate?: (nav: string) => void;
  onNotify?: (msg: string) => void;
}) {
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("Hinglish / हिंदी");
  const [listening, setListening] = useState(false);
  const [auditTrail, setAuditTrail] = useState([
    { time: "14:12", tool: "reports.sales_summary", outcome: "Approved by Rajesh Sharma" },
    { time: "11:45", tool: "inventory.get_low_stock", outcome: "Read-only check passed" },
  ]);
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: "welcome-1",
      sender: "ai",
      text: "Namaste! Main Bizniva AI hoon. Aap English ya Hinglish mein billing, stock, purchases, ya payment reminders ke liye command de sakte hain. Har sensitive action se pehle main aapse confirmation lunga.",
    },
  ]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    const userMsg: AiMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: query,
    };
    const aiReply = buildAiResponse(query, { products, invoices, customers });

    setMessages((prev) => [...prev, userMsg, aiReply]);
    if (!textToSend) setInput("");
  };

  const handleDecision = (
    msgId: string,
    decision: "confirmed" | "rejected",
    toolName: string,
    payload?: AiActionPayload
  ) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.previewCard
          ? { ...m, previewCard: { ...m.previewCard, status: decision } }
          : m
      )
    );

    let outcome = decision === "confirmed" ? "Confirmed & Executed ✓" : "Cancelled by User";

    if (decision === "confirmed" && payload) {
      switch (payload.kind) {
        case "invoice":
          onCreateInvoice?.(payload.invoice);
          outcome = `Invoice ${payload.invoice.invoiceNo} generated`;
          onClose?.();
          break;
        case "reorder":
          onCreateReorderPO?.(payload.draft);
          outcome = "Reorder PO draft created";
          onClose?.();
          break;
        case "navigate":
          onNavigate?.(payload.nav);
          outcome = `Opened ${payload.nav}`;
          onClose?.();
          break;
        case "reminder":
          onNotify?.(`Queued ${payload.count} payment reminder(s) via WhatsApp + Email`);
          outcome = `${payload.count} reminder(s) queued`;
          break;
      }
    }

    setAuditTrail((prev) => [{ time: "Just now", tool: toolName, outcome }, ...prev]);
  };

  const simulateVoice = () => {
    setListening(true);
    setTimeout(() => {
      setListening(false);
      setInput("Rahul ke naam se 25,000 ka invoice bana do");
    }, 900);
  };

  const chatCore = (
    <div
      className={`flex flex-col bg-white ${
        isDrawer
          ? "h-full"
          : "h-[calc(100vh-8.5rem)] rounded-2xl border border-slate-200 shadow-2xs"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 bg-gradient-to-r from-indigo-50/70 via-white to-emerald-50/50 rounded-t-2xl">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">Bizniva AI Copilot</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                <ShieldCheck className="h-3 w-3" /> Permission Guarded
              </span>
            </div>
            <p className="text-xs text-slate-500">Controlled Backend Tool Calling • Zero Direct DB Access</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
          >
            <option>Hinglish / हिंदी</option>
            <option>English (India)</option>
            <option>Marathi (Beta)</option>
          </select>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              aria-label="Close AI Drawer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Try Hinglish / Business Commands
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_PROMPTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => handleSend(item.label)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 transition cursor-pointer"
              >
                <Icon className="h-3.5 w-3.5 text-indigo-500" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.sender === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-slate-100 text-slate-800 rounded-bl-sm"
              }`}
            >
              <p>{msg.text}</p>

              {msg.previewCard && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5 text-slate-800 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
                    <span className="text-xs font-bold text-slate-900">
                      {msg.previewCard.title}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                      {msg.previewCard.tool}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {msg.previewCard.details.map((d) => (
                      <div key={d.label} className="flex items-center justify-between gap-4">
                        <span className="text-slate-500">{d.label}</span>
                        <span className="font-semibold text-slate-900 text-right">{d.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-2">
                    {msg.previewCard.status === "confirmed" ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" /> Approved & Logged in Audit Trail
                      </span>
                    ) : msg.previewCard.status === "rejected" ? (
                      <span className="text-xs font-semibold text-slate-400">
                        Cancelled — No changes made
                      </span>
                    ) : (
                      <>
                        <button
                          onClick={() =>
                            handleDecision(msg.id, "confirmed", msg.previewCard!.tool, msg.previewCard!.payload)
                          }
                          className="flex-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
                        >
                          {msg.previewCard.actionLabel}
                        </button>
                        <button
                          onClick={() =>
                            handleDecision(msg.id, "rejected", msg.previewCard!.tool, msg.previewCard!.payload)
                          }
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

      {/* Input with Mic */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="border-t border-slate-200 p-3 bg-white rounded-b-2xl"
      >
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition">
          <button
            type="button"
            onClick={simulateVoice}
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              listening
                ? "bg-rose-100 text-rose-600 animate-pulse"
                : "text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            }`}
            title="Voice Command (English / Hindi)"
          >
            <Mic className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='Type or speak in English / Hinglish (e.g., "Rahul ke naam se 25,000 ka invoice bana do")...'
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
          >
            <span>Send</span>
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </div>
  );

  if (isDrawer) return chatCore;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2">{chatCore}</div>

      {/* Right Governance & Audit Sidebar */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Lock className="h-4 w-4 text-indigo-600" />
            AI Technical Architecture (Section 3)
          </div>
          <div className="space-y-2 text-[11px]">
            {[
              { layer: "1. AI Interface", desc: "Text & Voice (English / Hinglish)" },
              { layer: "2. Intent & LLM", desc: "Understands business request" },
              { layer: "3. Tool Layer", desc: "Calls approved backend APIs only" },
              { layer: "4. Permission Layer", desc: "Checks user role & tenant scope" },
              { layer: "5. Confirmation Layer", desc: "Requires approval before billing" },
              { layer: "6. Audit Layer", desc: "Immutable AI action & outcome log" },
            ].map((l) => (
              <div key={l.layer} className="rounded-xl bg-slate-50 px-3 py-2 flex justify-between gap-2">
                <span className="font-bold text-slate-800">{l.layer}</span>
                <span className="text-slate-500 text-right">{l.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <History className="h-4 w-4 text-emerald-600" />
            Live AI Action Audit Log
          </div>
          <div className="space-y-2 text-[11px] max-h-56 overflow-y-auto">
            {auditTrail.map((a, idx) => (
              <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                <div className="flex justify-between font-mono text-[10px] text-slate-400">
                  <span>{a.tool}</span>
                  <span>{a.time}</span>
                </div>
                <p className="font-semibold text-slate-800 mt-0.5">{a.outcome}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
