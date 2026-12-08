"use client";

import React, { useMemo, useState } from "react";
import {
  X,
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Package,
  CheckCircle2,
  Printer,
  Store,
} from "lucide-react";
import {
  ProductItem,
  CustomerItem,
  BusinessProfile,
  InvoiceItem,
  InvoiceLine,
} from "@/data/mockData";
import { formatINR } from "./ModuleViews";
import { mergeOptions, pluck } from "@/lib/lookups";

type CartLine = { product: ProductItem; qty: number };
const PAY_MODES = ["Cash", "UPI", "Card", "Bank Transfer"] as const;

export function PosTerminal({
  products,
  customers,
  business,
  onCheckout,
  onClose,
}: {
  products: ProductItem[];
  customers: CustomerItem[];
  business: BusinessProfile;
  onCheckout: (inv: InvoiceItem) => void;
  onClose: () => void;
}) {
  const sellable = useMemo(
    () => products.filter((p) => p.itemType !== "Bundle" && p.active),
    [products]
  );
  const categories = useMemo(
    () => ["All", ...mergeOptions([], pluck(sellable, "category"))],
    [sellable]
  );

  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customer, setCustomer] = useState("Walk-in Customer");
  const [payMode, setPayMode] = useState<(typeof PAY_MODES)[number]>("Cash");
  const [discount, setDiscount] = useState<number>(0);
  const [tendered, setTendered] = useState<number | "">("");
  const [receipt, setReceipt] = useState<InvoiceItem | null>(null);
  const [held, setHeld] = useState<{ id: string; customer: string; cart: CartLine[] }[]>([]);

  const filtered = sellable.filter((p) => {
    const mc = cat === "All" || p.category === cat;
    const ms =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode || "").includes(search);
    return mc && ms;
  });

  const addToCart = (product: ProductItem) => {
    setCart((prev) => {
      const found = prev.find((l) => l.product.id === product.id);
      if (found) {
        return prev.map((l) =>
          l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const setQty = (id: string, qty: number) =>
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => l.product.id !== id)
        : prev.map((l) => (l.product.id === id ? { ...l, qty } : l))
    );

  // Tax-exclusive totals.
  const lines = cart.map((l) => {
    const taxable = l.product.sellingPrice * l.qty;
    const taxAmount = (taxable * l.product.gstRate) / 100;
    return { ...l, taxable, taxAmount };
  });
  const grossTaxable = lines.reduce((a, l) => a + l.taxable, 0);
  const subtotal = Math.max(0, grossTaxable - discount);
  const tax = lines.reduce((a, l) => a + l.taxAmount, 0);
  const total = Math.round((subtotal + tax) * 100) / 100;
  const cartCount = cart.reduce((a, l) => a + l.qty, 0);
  const change = tendered === "" ? 0 : Math.max(0, Number(tendered) - total);

  const doCheckout = () => {
    if (cart.length === 0) return;
    const items: InvoiceLine[] = lines.map((l) => ({
      productId: l.product.id,
      name: l.product.name,
      hsn: l.product.hsn,
      qty: l.qty,
      unit: l.product.unit,
      rate: l.product.sellingPrice,
      gstRate: l.product.gstRate,
      taxable: Math.round(l.taxable * 100) / 100,
      taxAmount: Math.round(l.taxAmount * 100) / 100,
      image: l.product.image,
    }));
    const inv: InvoiceItem = {
      id: `inv-pos-${Date.now()}`,
      invoiceNo: `POS/26-27/${Math.floor(1000 + Math.random() * 8999)}`,
      customer: customer.trim() || "Walk-in Customer",
      gstType: "CGST + SGST",
      taxInclusive: false,
      discount,
      date: "08 Dec 2026",
      dueDate: "08 Dec 2026",
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total,
      paid: total,
      status: "Paid",
      paymentMode: payMode === "Bank Transfer" ? "Bank Transfer" : payMode,
      auditNote: `Counter sale via POS • ${payMode}`,
      items,
    };
    onCheckout(inv);
    setReceipt(inv);
  };

  const newSale = () => {
    setCart([]);
    setDiscount(0);
    setTendered("");
    setCustomer("Walk-in Customer");
    setReceipt(null);
    setSearch("");
  };

  const holdSale = () => {
    if (cart.length === 0) return;
    setHeld((prev) => [
      ...prev,
      { id: `hold-${Date.now()}`, customer: customer.trim() || "Walk-in", cart },
    ]);
    newSale();
  };

  const resumeSale = (id: string) => {
    const h = held.find((x) => x.id === id);
    if (!h) return;
    setCart(h.cart);
    setCustomer(h.customer);
    setHeld((prev) => prev.filter((x) => x.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-100">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Store className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Store POS — Quick Counter Sale</h2>
            <p className="text-[11px] text-slate-500">{business.name} • Cashier mode</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {held.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Parked:</span>
              {held.map((h) => (
                <button
                  key={h.id}
                  onClick={() => resumeSale(h.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                  title="Resume this parked sale"
                >
                  {h.customer} · {h.cart.reduce((a, l) => a + l.qty, 0)}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <X className="h-4 w-4" /> Close POS
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Catalog */}
        <div className="flex flex-1 flex-col min-w-0 p-4">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 flex-1 min-w-[200px]">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  const q = search.trim();
                  if (!q) return;
                  // Barcode scanners send the code + Enter — exact barcode/SKU wins.
                  const exact =
                    sellable.find((p) => p.barcode && p.barcode === q) ||
                    sellable.find((p) => p.sku.toLowerCase() === q.toLowerCase());
                  const hit = exact || (filtered.length === 1 ? filtered[0] : null);
                  if (hit && !(hit.itemType === "Product" && hit.stock <= 0)) {
                    addToCart(hit);
                    setSearch("");
                  }
                }}
                placeholder="Search name, SKU or scan barcode…"
                className="w-full text-xs focus:outline-none"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                  cat === c
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No products match.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {filtered.map((p) => {
                  const out = p.itemType === "Product" && p.stock <= 0;
                  return (
                    <button
                      key={p.id}
                      disabled={out}
                      onClick={() => addToCart(p)}
                      className={`group text-left rounded-xl border bg-white overflow-hidden transition ${
                        out
                          ? "border-slate-200 opacity-50 cursor-not-allowed"
                          : "border-slate-200 hover:border-indigo-400 hover:shadow-md cursor-pointer"
                      }`}
                    >
                      <div className="aspect-square w-full bg-slate-50 flex items-center justify-center overflow-hidden">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                        ) : (
                          <Package className="h-7 w-7 text-slate-300" />
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="line-clamp-2 text-[11px] font-semibold text-slate-800 leading-snug">
                          {p.name}
                        </p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-xs font-bold text-indigo-700">
                            {formatINR(p.sellingPrice)}
                          </span>
                          {p.itemType === "Product" && (
                            <span
                              className={`text-[10px] font-semibold ${
                                p.stock <= p.minStock ? "text-rose-600" : "text-slate-400"
                              }`}
                            >
                              {out ? "Out" : `${p.stock} ${p.unit}`}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Cart */}
        <div className="w-full max-w-sm shrink-0 border-l border-slate-200 bg-white flex flex-col">
          <div className="border-b border-slate-100 p-4">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Customer</label>
            <input
              list="pos-term-customers"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <datalist id="pos-term-customers">
              {customers.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>

          <div className="flex items-center justify-between px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShoppingCart className="h-3.5 w-3.5" /> Cart ({cartCount})
            </span>
            {cart.length > 0 && (
              <button onClick={() => setCart([])} className="text-rose-500 hover:text-rose-700">
                Clear
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-4 divide-y divide-slate-100">
            {cart.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 py-10 text-center text-slate-400">
                <ShoppingCart className="h-8 w-8" />
                <p className="text-xs">Tap products to add them to the sale.</p>
              </div>
            ) : (
              lines.map((l) => (
                <div key={l.product.id} className="flex items-center gap-2 py-2.5">
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center">
                    {l.product.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.product.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Package className="h-4 w-4 text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-slate-800">{l.product.name}</p>
                    <p className="text-[10px] text-slate-400">
                      {formatINR(l.product.sellingPrice)} · {l.product.gstRate}% GST
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setQty(l.product.id, l.qty - 1)}
                      className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold">{l.qty}</span>
                    <button
                      onClick={() => setQty(l.product.id, l.qty + 1)}
                      className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="w-16 shrink-0 text-right text-xs font-bold text-slate-900">
                    {formatINR(Math.round((l.taxable + l.taxAmount) * 100) / 100)}
                  </div>
                  <button
                    onClick={() => setQty(l.product.id, 0)}
                    className="text-slate-300 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Totals + checkout */}
          <div className="border-t border-slate-200 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Discount (₹)</span>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right text-xs"
              />
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Taxable</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>GST</span>
              <span>{formatINR(Math.round(tax * 100) / 100)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-extrabold text-slate-900">
              <span>Total</span>
              <span className="text-indigo-700">{formatINR(total)}</span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {PAY_MODES.map((m) => (
                <button
                  key={m}
                  onClick={() => setPayMode(m)}
                  className={`rounded-lg py-1.5 text-[10px] font-bold transition ${
                    payMode === m
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {m === "Bank Transfer" ? "Bank" : m}
                </button>
              ))}
            </div>

            {payMode === "Cash" && (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                <span className="text-slate-500">Cash tendered</span>
                <input
                  type="number"
                  min={0}
                  value={tendered}
                  onChange={(e) => setTendered(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder={`${Math.ceil(total)}`}
                  className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right"
                />
              </div>
            )}
            {payMode === "Cash" && tendered !== "" && (
              <div className="flex justify-between text-xs font-semibold text-emerald-700">
                <span>Change to return</span>
                <span>{formatINR(change)}</span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={holdSale}
                disabled={cart.length === 0}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Hold
              </button>
              <button
                onClick={doCheckout}
                disabled={cart.length === 0}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer"
              >
                Charge {formatINR(total)}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt */}
      {receipt && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
            <div className="bg-emerald-600 p-5 text-center text-white">
              <CheckCircle2 className="mx-auto h-10 w-10" />
              <p className="mt-2 text-sm font-bold">Sale Completed</p>
              <p className="text-xs opacity-90">{receipt.invoiceNo}</p>
            </div>
            <div className="p-5 space-y-2 text-xs">
              <div className="max-h-48 overflow-y-auto divide-y divide-slate-100">
                {receipt.items?.map((it, i) => (
                  <div key={i} className="flex justify-between py-1.5">
                    <span className="text-slate-600">
                      {it.name} × {it.qty}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatINR(Math.round((it.taxable + it.taxAmount) * 100) / 100)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold">
                <span>Total Paid ({receipt.paymentMode})</span>
                <span className="text-emerald-700">{formatINR(receipt.total)}</span>
              </div>
              <p className="text-center text-[11px] text-slate-400 pt-1">
                Customer: {receipt.customer} • Stock auto-updated
              </p>
            </div>
            <div className="flex gap-2 border-t border-slate-100 p-4">
              <button
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
              <button
                onClick={newSale}
                className="flex-1 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                New Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
