"use client";

import React, { createContext, useContext } from "react";
import type { NavSection } from "@/data/mockData";

export type Role =
  | "Business Owner"
  | "Admin"
  | "Accountant"
  | "Sales Staff"
  | "Inventory Manager"
  | "Cashier"
  | "Viewer";

/** full = read + write, read = view only, none = hidden/blocked. */
export type Access = "full" | "read" | "none";

export const ALL_ROLES: Role[] = [
  "Business Owner",
  "Admin",
  "Accountant",
  "Sales Staff",
  "Inventory Manager",
  "Cashier",
  "Viewer",
];

/** One-line summary of each role, shown in the permission banner. */
export const ROLE_SUMMARY: Record<Role, string> = {
  "Business Owner": "Full access to every module, financials and approvals.",
  Admin: "Manage all operations, staff, automations and settings.",
  Accountant: "Billing, expenses, payments, GST reports (read-only catalog).",
  "Sales Staff": "Customers, quotations, invoices and counter sales.",
  "Inventory Manager": "Products, stock ledger, purchases, suppliers and transfers.",
  Cashier: "Quick billing and payment collection only.",
  Viewer: "Read-only access to permitted information.",
};

const FULL_ALL: Record<NavSection, Access> = {
  dashboard: "full",
  sales: "full",
  invoices: "full",
  quotations: "full",
  products: "full",
  inventory: "full",
  purchases: "full",
  customers: "full",
  suppliers: "full",
  expenses: "full",
  payments: "full",
  reports: "full",
  ai: "full",
  automations: "full",
  staff: "full",
  industry: "full",
  profile: "full",
  settings: "full",
};

export const ACCESS_MATRIX: Record<Role, Record<NavSection, Access>> = {
  "Business Owner": FULL_ALL,
  Admin: FULL_ALL,
  Accountant: {
    dashboard: "read",
    sales: "full",
    invoices: "full",
    quotations: "full",
    products: "read",
    inventory: "read",
    purchases: "read",
    customers: "read",
    suppliers: "read",
    expenses: "full",
    payments: "full",
    reports: "full",
    ai: "full",
    automations: "read",
    staff: "none",
    industry: "read",
    profile: "read",
    settings: "none",
  },
  "Sales Staff": {
    dashboard: "read",
    sales: "full",
    invoices: "full",
    quotations: "full",
    products: "read",
    inventory: "read",
    purchases: "none",
    customers: "full",
    suppliers: "none",
    expenses: "none",
    payments: "read",
    reports: "read",
    ai: "full",
    automations: "none",
    staff: "none",
    industry: "none",
    profile: "read",
    settings: "none",
  },
  "Inventory Manager": {
    dashboard: "read",
    sales: "read",
    invoices: "read",
    quotations: "read",
    products: "full",
    inventory: "full",
    purchases: "full",
    customers: "read",
    suppliers: "full",
    expenses: "none",
    payments: "none",
    reports: "read",
    ai: "full",
    automations: "read",
    staff: "none",
    industry: "read",
    profile: "read",
    settings: "none",
  },
  Cashier: {
    dashboard: "read",
    sales: "full",
    invoices: "full",
    quotations: "none",
    products: "read",
    inventory: "read",
    purchases: "none",
    customers: "read",
    suppliers: "none",
    expenses: "none",
    payments: "full",
    reports: "none",
    ai: "read",
    automations: "none",
    staff: "none",
    industry: "none",
    profile: "read",
    settings: "none",
  },
  Viewer: {
    dashboard: "read",
    sales: "read",
    invoices: "read",
    quotations: "read",
    products: "read",
    inventory: "read",
    purchases: "read",
    customers: "read",
    suppliers: "read",
    expenses: "read",
    payments: "read",
    reports: "read",
    ai: "none",
    automations: "read",
    staff: "none",
    industry: "read",
    profile: "read",
    settings: "none",
  },
};

export function getAccess(role: Role, module: NavSection): Access {
  return ACCESS_MATRIX[role]?.[module] ?? "none";
}

/** The full effective access matrix (defaults merged with any owner overrides). */
export type AccessMatrix = Record<Role, Record<NavSection, Access>>;

/** Live, per-role module overrides configured in Staff → Roles & Permissions. */
export type PermissionOverrides = Partial<Record<Role, Partial<Record<NavSection, Access>>>>;

/** Business Owner always keeps full access so the account can never lock itself out. */
export const LOCKED_ROLES: Role[] = ["Business Owner"];

/** Deep-merge saved overrides over the seed ACCESS_MATRIX to get the effective matrix. */
export function buildMatrix(overrides?: PermissionOverrides): AccessMatrix {
  const next = {} as AccessMatrix;
  for (const role of ALL_ROLES) {
    const base = ACCESS_MATRIX[role];
    if (LOCKED_ROLES.includes(role)) {
      next[role] = { ...base };
      continue;
    }
    const ov = overrides?.[role];
    next[role] = ov ? { ...base, ...ov } : { ...base };
  }
  return next;
}

/** Resolve one cell from an effective matrix. */
export function resolveAccess(matrix: AccessMatrix, role: Role, module: NavSection): Access {
  return matrix[role]?.[module] ?? "none";
}

type PermissionCtx = { role: Role; matrix: AccessMatrix };

const PermissionContext = createContext<PermissionCtx>({
  role: "Business Owner",
  matrix: ACCESS_MATRIX,
});

export function PermissionProvider({
  role,
  matrix = ACCESS_MATRIX,
  children,
}: {
  role: Role;
  matrix?: AccessMatrix;
  children: React.ReactNode;
}) {
  return (
    <PermissionContext.Provider value={{ role, matrix }}>
      {children}
    </PermissionContext.Provider>
  );
}

export function useRole(): Role {
  return useContext(PermissionContext).role;
}

/** Amber "read-only" strip shown at the top of a module when the role can view but not edit. */
export function ReadOnlyBanner({ module }: { module: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-[11px] font-semibold text-amber-800">
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
      Read-only access — your role can view {module} but not make changes. Contact the Business Owner or Admin for edit rights.
    </div>
  );
}

/**
 * Capability hook for a module. Views call this without prop threading:
 *   const { canWrite } = useCan("invoices");
 */
export function useCan(module: NavSection): {
  role: Role;
  level: Access;
  canView: boolean;
  canWrite: boolean;
  readOnly: boolean;
} {
  const { role, matrix } = useContext(PermissionContext);
  const level = resolveAccess(matrix, role, module);
  return {
    role,
    level,
    canView: level !== "none",
    canWrite: level === "full",
    readOnly: level === "read",
  };
}
