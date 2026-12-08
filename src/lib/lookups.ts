/**
 * Central, user-manageable lookup lists.
 *
 * These are *seed* values only. Every select that uses them is rendered as a
 * creatable combobox (see CrudModal `type: "combobox"`), so the user can type a
 * brand-new value inline — it is kept on the saved record and automatically
 * re-appears in the list next time (see `mergeOptions` + `pluck`).
 */

export const CUSTOMER_GROUPS = ["Retail", "Wholesale", "VIP", "Corporate", "Walk-in"];

export const EXPENSE_CATEGORIES = [
  "Rent & Utilities",
  "Logistics",
  "Office & Misc",
  "Salaries",
  "Marketing",
  "Repairs & Maintenance",
  "Bank Charges",
  "GST & Taxes",
];

export const PAYMENT_MODES = ["UPI", "Bank Transfer", "Cash", "Card", "Cheque", "NEFT/RTGS"];

export const BANK_ACCOUNTS = [
  "HDFC Current A/c",
  "Cash Counter",
  "ICICI Current A/c",
  "Petty Cash",
];

export const WAREHOUSES = ["Pune Main", "Pimpri Branch", "Chakan Godown"];

export const PRODUCT_CATEGORIES = [
  "Lighting",
  "Cables & Wires",
  "Switchgear",
  "Fans & Appliances",
  "Accessories",
];

export const PRODUCT_UNITS = ["Pcs", "Box", "Set", "Kg", "Mtr", "Coil", "Hour", "Dozen", "Pack"];

export const INDUSTRIES = [
  "Retail & Wholesale",
  "Distributor",
  "Service business",
  "Manufacturing",
  "Restaurant",
  "Wholesaler",
  "Retail shop",
];

export const SUPPLIER_CATEGORIES = [
  "Lighting",
  "Cables & Wires",
  "Switchgear",
  "Fans & Appliances",
  "General",
];

/**
 * Merge any number of option lists / single values into one de-duplicated list.
 * Seed values (passed first) keep their order; newly discovered values follow,
 * sorted alphabetically. Empty / blank entries are dropped.
 */
export function mergeOptions(
  ...lists: Array<ReadonlyArray<string> | string | undefined | null>
): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  const extras: string[] = [];
  let seedPhase = true;

  lists.forEach((list) => {
    const arr = Array.isArray(list) ? list : list ? [list] : [];
    arr.forEach((raw) => {
      const v = typeof raw === "string" ? raw.trim() : "";
      if (!v || seen.has(v)) return;
      seen.add(v);
      (seedPhase ? ordered : extras).push(v);
    });
    // After the first list (the seeds) everything else is "extra".
    seedPhase = false;
  });

  extras.sort((a, b) => a.localeCompare(b));
  return [...ordered, ...extras];
}

/** Pull one string field off a list of records (for building dynamic options). */
export function pluck<T>(records: ReadonlyArray<T>, key: keyof T): string[] {
  return records
    .map((r) => {
      const v = r[key];
      return typeof v === "string" ? v : "";
    })
    .filter(Boolean);
}
