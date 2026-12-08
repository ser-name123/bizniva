export type NavSection =
  | "dashboard"
  | "sales"
  | "invoices"
  | "quotations"
  | "products"
  | "inventory"
  | "purchases"
  | "customers"
  | "suppliers"
  | "expenses"
  | "payments"
  | "reports"
  | "ai"
  | "automations"
  | "staff"
  | "industry"
  | "profile"
  | "settings";

export interface BusinessProfile {
  id: string;
  name: string;
  category: string;
  gstin: string;
  branchCount: number;
  city: string;
  plan: "Starter" | "Growth" | "Business" | "Enterprise";
  invoicePrefix: string;
  financialYear: string;
  phone: string;
  email: string;
  /** Business logo shown on invoices, header & settings (data-URL). */
  logo?: string;
}

export const INITIAL_BUSINESSES: BusinessProfile[] = [
  {
    id: "biz-1",
    name: "Sharma Electronics & Traders",
    category: "Retail & Wholesale",
    gstin: "27AABCS1429B1Z5",
    branchCount: 2,
    city: "Pune, MH",
    plan: "Business",
    invoicePrefix: "BNV/26-27/",
    financialYear: "2026-27",
    phone: "+91 98230 11223",
    email: "billing@sharmaelectronics.in",
  },
  {
    id: "biz-2",
    name: "Niva Distributors Pvt Ltd",
    category: "Distributor",
    gstin: "07AAACN8821K1Z2",
    branchCount: 3,
    city: "Delhi NCR",
    plan: "Growth",
    invoicePrefix: "NIVA/26-27/",
    financialYear: "2026-27",
    phone: "+91 98110 44556",
    email: "accounts@nivadistributors.in",
  },
];

export interface BranchItem {
  id: string;
  name: string;
  type: "Branch + Store" | "Warehouse" | "Head Office";
  city: string;
  manager: string;
  active: boolean;
}

export const INITIAL_BRANCHES: BranchItem[] = [
  {
    id: "br-1",
    name: "Pune Main",
    type: "Head Office",
    city: "Pune, MH",
    manager: "Rajesh Sharma",
    active: true,
  },
  {
    id: "br-2",
    name: "Pimpri Branch",
    type: "Branch + Store",
    city: "Pimpri-Chinchwad, MH",
    manager: "Amit Kulkarni",
    active: true,
  },
  {
    id: "br-3",
    name: "Chakan Godown",
    type: "Warehouse",
    city: "Chakan, MH",
    manager: "Amit Kulkarni",
    active: true,
  },
];

export interface InvoiceLine {
  productId: string;
  name: string;
  hsn: string;
  qty: number;
  unit?: string;
  rate: number;
  gstRate: number;
  taxable: number;
  taxAmount: number;
  image?: string;
}

export interface InvoiceItem {
  id: string;
  invoiceNo: string;
  customer: string;
  gstType: "CGST + SGST" | "IGST" | "Non-GST";
  taxInclusive: boolean;
  discount: number;
  date: string;
  dueDate: string;
  subtotal: number;
  tax: number;
  total: number;
  paid: number;
  status: "Paid" | "Partial" | "Overdue" | "Draft" | "Cancelled";
  paymentMode: "UPI" | "Bank Transfer" | "Cash" | "Card" | "Pending";
  auditNote?: string;
  /** Itemized line items (added when created via Smart Billing). */
  items?: InvoiceLine[];
}

export const INITIAL_INVOICES: InvoiceItem[] = [
  {
    id: "inv-101",
    invoiceNo: "BNV/26-27/0418",
    customer: "Rahul Enterprises",
    gstType: "CGST + SGST",
    taxInclusive: false,
    discount: 0,
    date: "08 Dec 2026",
    dueDate: "15 Dec 2026",
    subtotal: 21186.44,
    tax: 3813.56,
    total: 25000,
    paid: 25000,
    status: "Paid",
    paymentMode: "UPI",
    auditNote: "Created via Web Dashboard • Stock deducted",
  },
  {
    id: "inv-102",
    invoiceNo: "BNV/26-27/0417",
    customer: "Mehta Electricals",
    gstType: "CGST + SGST",
    taxInclusive: false,
    discount: 500,
    date: "07 Dec 2026",
    dueDate: "14 Dec 2026",
    subtotal: 38500,
    tax: 6930,
    total: 45430,
    paid: 20000,
    status: "Partial",
    paymentMode: "Bank Transfer",
    auditNote: "Partial payment ₹20,000 recorded on 07 Dec",
  },
  {
    id: "inv-103",
    invoiceNo: "BNV/26-27/0416",
    customer: "Kiran Hardware Mart",
    gstType: "IGST",
    taxInclusive: false,
    discount: 0,
    date: "28 Nov 2026",
    dueDate: "05 Dec 2026",
    subtotal: 15254.24,
    tax: 2745.76,
    total: 18000,
    paid: 0,
    status: "Overdue",
    paymentMode: "Pending",
    auditNote: "Overdue reminder queued",
  },
  {
    id: "inv-104",
    invoiceNo: "BNV/26-27/0415",
    customer: "Walk-in Counter #42",
    gstType: "CGST + SGST",
    taxInclusive: true,
    discount: 0,
    date: "07 Dec 2026",
    dueDate: "07 Dec 2026",
    subtotal: 4152.54,
    tax: 747.46,
    total: 4900,
    paid: 4900,
    status: "Paid",
    paymentMode: "Cash",
    auditNote: "POS Cash Counter",
  },
  {
    id: "inv-105",
    invoiceNo: "BNV/26-27/0414",
    customer: "Apex Interiors Pune",
    gstType: "CGST + SGST",
    taxInclusive: false,
    discount: 1200,
    date: "06 Dec 2026",
    dueDate: "20 Dec 2026",
    subtotal: 64000,
    tax: 11520,
    total: 75520,
    paid: 75520,
    status: "Paid",
    paymentMode: "Bank Transfer",
    auditNote: "Verified by Accountant",
  },
];

export interface QuotationDoc {
  id: string;
  docNo: string;
  docType: "Quotation" | "Sales Order" | "Delivery Challan" | "Credit Note" | "Debit Note";
  customer: string;
  date: string;
  validUntil: string;
  amount: number;
  status: "Open" | "Approved" | "Converted" | "Issued";
  /** Optional itemized lines (carried into the invoice on conversion). */
  items?: InvoiceLine[];
}

export const INITIAL_QUOTATIONS: QuotationDoc[] = [
  {
    id: "qt-1",
    docNo: "QTN/26-27/0109",
    docType: "Quotation",
    customer: "Apex Interiors Pune",
    date: "08 Dec 2026",
    validUntil: "22 Dec 2026",
    amount: 84500,
    status: "Open",
  },
  {
    id: "qt-2",
    docNo: "SO/26-27/0054",
    docType: "Sales Order",
    customer: "Mehta Electricals",
    date: "07 Dec 2026",
    validUntil: "14 Dec 2026",
    amount: 32000,
    status: "Approved",
  },
  {
    id: "qt-3",
    docNo: "DC/26-27/0081",
    docType: "Delivery Challan",
    customer: "Rahul Enterprises",
    date: "06 Dec 2026",
    validUntil: "06 Dec 2026",
    amount: 25000,
    status: "Issued",
  },
  {
    id: "qt-4",
    docNo: "CN/26-27/0012",
    docType: "Credit Note",
    customer: "Kiran Hardware Mart",
    date: "04 Dec 2026",
    validUntil: "—",
    amount: 2400,
    status: "Issued",
  },
];

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  itemType: "Product" | "Service" | "Bundle";
  category: string;
  hsn: string;
  gstRate: number;
  purchasePrice: number;
  sellingPrice: number;
  wholesalePrice: number;
  stock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  warehouse: string;
  variant?: string;
  active: boolean;
  /** Primary product image (data-URL). */
  image?: string;
  /** Additional product photos (data-URLs). */
  gallery?: string[];
  /** Rich description shown on the product detail / invoice. */
  description?: string;
  brand?: string;
  barcode?: string;
  /** Free-form labels (e.g. "Featured", "Fast-moving"). */
  tags?: string[];
}

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: "prd-1",
    sku: "EL-LED-18W",
    name: "Philips 18W LED Batten (Cool White)",
    itemType: "Product",
    category: "Lighting",
    hsn: "8539",
    gstRate: 18,
    purchasePrice: 185,
    sellingPrice: 260,
    wholesalePrice: 235,
    stock: 6,
    minStock: 15,
    maxStock: 100,
    unit: "pcs",
    warehouse: "Pune Main",
    variant: "6500K / 4ft",
    active: true,
    brand: "Philips",
    description:
      "Energy-efficient 18W LED batten, cool white 6500K, 4ft. Ideal for shops, offices & homes. 2-year replacement warranty.",
    tags: ["Fast-moving", "Low Stock"],
  },
  {
    id: "prd-2",
    sku: "WR-CU-25M",
    name: "Polycab 2.5 sqmm FR Wire (90m Coil)",
    itemType: "Product",
    category: "Cables & Wires",
    hsn: "8544",
    gstRate: 18,
    purchasePrice: 1620,
    sellingPrice: 2050,
    wholesalePrice: 1890,
    stock: 42,
    minStock: 12,
    maxStock: 80,
    unit: "coil",
    warehouse: "Pune Main",
    variant: "Red / FR-LSH",
    active: true,
    brand: "Polycab",
    description: "Flame-retardant 2.5 sqmm copper wire, 90m coil. ISI-marked, house-wiring grade.",
    tags: ["Bestseller"],
  },
  {
    id: "prd-3",
    sku: "SW-MOD-6A",
    name: "Anchor Roma 6A Modular Switch",
    itemType: "Product",
    category: "Switchgear",
    hsn: "8536",
    gstRate: 18,
    purchasePrice: 24,
    sellingPrice: 42,
    wholesalePrice: 34,
    stock: 8,
    minStock: 30,
    maxStock: 200,
    unit: "pcs",
    warehouse: "Pimpri Branch",
    variant: "Classic White",
    active: true,
  },
  {
    id: "prd-4",
    sku: "FN-BLD-48",
    name: "Atomberg Renesa 1200mm BLDC Fan",
    itemType: "Product",
    category: "Appliances",
    hsn: "8414",
    gstRate: 18,
    purchasePrice: 2680,
    sellingPrice: 3490,
    wholesalePrice: 3150,
    stock: 19,
    minStock: 10,
    maxStock: 50,
    unit: "pcs",
    warehouse: "Pune Main",
    variant: "Matte Black",
    active: true,
  },
  {
    id: "prd-5",
    sku: "MC-32A-DP",
    name: "Schneider 32A Double Pole MCB",
    itemType: "Product",
    category: "Switchgear",
    hsn: "8536",
    gstRate: 18,
    purchasePrice: 310,
    sellingPrice: 445,
    wholesalePrice: 395,
    stock: 5,
    minStock: 12,
    maxStock: 60,
    unit: "pcs",
    warehouse: "Pimpri Branch",
    variant: "C-Curve",
    active: true,
  },
  {
    id: "prd-6",
    sku: "SRV-AMC-01",
    name: "Inverter & Electrical Annual Maintenance",
    itemType: "Service",
    category: "Services",
    hsn: "9987",
    gstRate: 18,
    purchasePrice: 0,
    sellingPrice: 1500,
    wholesalePrice: 1200,
    stock: 999,
    minStock: 0,
    maxStock: 999,
    unit: "visit",
    warehouse: "Pune Main",
    variant: "On-site",
    active: true,
  },
];

export interface StockMovement {
  id: string;
  date: string;
  sku: string;
  productName: string;
  type: "Opening" | "Purchase Inward" | "Sales Outward" | "Sales Return" | "Damage Adjustment" | "Transfer";
  qtyChange: number;
  warehouse: string;
  unitCost: number;
  refNo: string;
}

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: "stk-1",
    date: "08 Dec 2026",
    sku: "EL-LED-18W",
    productName: "Philips 18W LED Batten",
    type: "Sales Outward",
    qtyChange: -10,
    warehouse: "Pune Main",
    unitCost: 185,
    refNo: "BNV/26-27/0418",
  },
  {
    id: "stk-2",
    date: "07 Dec 2026",
    sku: "WR-CU-25M",
    productName: "Polycab 2.5 sqmm FR Wire",
    type: "Purchase Inward",
    qtyChange: +20,
    warehouse: "Pune Main",
    unitCost: 1620,
    refNo: "GRN-2026-041",
  },
  {
    id: "stk-3",
    date: "06 Dec 2026",
    sku: "MC-32A-DP",
    productName: "Schneider 32A Double Pole MCB",
    type: "Damage Adjustment",
    qtyChange: -1,
    warehouse: "Pimpri Branch",
    unitCost: 310,
    refNo: "ADJ-2026-009",
  },
  {
    id: "stk-4",
    date: "05 Dec 2026",
    sku: "FN-BLD-48",
    productName: "Atomberg Renesa 1200mm BLDC Fan",
    type: "Transfer",
    qtyChange: -4,
    warehouse: "Pune Main → Pimpri Branch",
    unitCost: 2680,
    refNo: "TRF-2026-014",
  },
];

export interface CustomerItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  gstin: string;
  // Free-form, user-manageable lookup (seed values in CUSTOMER_GROUPS).
  group: string;
  city: string;
  totalSales: number;
  outstanding: number;
  creditLimit: number;
  notes: string;
  /** Customer photo / company logo (data-URL). */
  image?: string;
  tags?: string[];
}

export const INITIAL_CUSTOMERS: CustomerItem[] = [
  {
    id: "cus-1",
    name: "Rahul Enterprises",
    phone: "+91 98230 44120",
    email: "rahul@rahulent.in",
    gstin: "27AABCR5512M1Z8",
    group: "Wholesale",
    city: "Pune",
    totalSales: 245000,
    outstanding: 0,
    creditLimit: 100000,
    notes: "Prefers UPI payment & WhatsApp PDF",
  },
  {
    id: "cus-2",
    name: "Mehta Electricals",
    phone: "+91 98221 77410",
    email: "accounts@mehtaelec.com",
    gstin: "27AAACM9104P1Z1",
    group: "Wholesale",
    city: "Pune",
    totalSales: 189400,
    outstanding: 25430,
    creditLimit: 75000,
    notes: "15-day credit cycle",
  },
  {
    id: "cus-3",
    name: "Kiran Hardware Mart",
    phone: "+91 97654 11209",
    email: "kiran.hw@gmail.com",
    gstin: "24AAACK4410R1Z3",
    group: "Retail",
    city: "Surat",
    totalSales: 112000,
    outstanding: 18000,
    creditLimit: 50000,
    notes: "Inter-state IGST billing",
  },
  {
    id: "cus-4",
    name: "Apex Interiors Pune",
    phone: "+91 99210 66300",
    email: "procure@apexinteriors.in",
    gstin: "27AABCA8831H1Z9",
    group: "VIP",
    city: "Pune",
    totalSales: 410500,
    outstanding: 0,
    creditLimit: 200000,
    notes: "Bulk project orders",
  },
];

export interface SupplierItem {
  id: string;
  name: string;
  phone: string;
  gstin: string;
  category: string;
  pendingPayable: number;
  lastPO: string;
  status: "GRN Pending" | "Settled" | "Invoice Received";
  /** Supplier logo (data-URL). */
  image?: string;
}

export const INITIAL_SUPPLIERS: SupplierItem[] = [
  {
    id: "sup-1",
    name: "Signify India Distributors",
    phone: "+91 98201 33445",
    gstin: "27AAACS1102K1Z4",
    category: "Lighting",
    pendingPayable: 34200,
    lastPO: "PO-2026-089",
    status: "GRN Pending",
  },
  {
    id: "sup-2",
    name: "Polycab Regional Depot",
    phone: "+91 98209 77881",
    gstin: "27AAACP3390D1Z6",
    category: "Cables & Wires",
    pendingPayable: 0,
    lastPO: "PO-2026-086",
    status: "Settled",
  },
  {
    id: "sup-3",
    name: "Schneider Electric Partner",
    phone: "+91 97640 22990",
    gstin: "27AAACS9912E1Z1",
    category: "Switchgear",
    pendingPayable: 18500,
    lastPO: "PO-2026-088",
    status: "Invoice Received",
  },
];

export interface POLine {
  productId: string;
  name: string;
  sku: string;
  qty: number;
  rate: number;
}

export interface PurchaseOrder {
  id: string;
  poNo: string;
  supplier: string;
  date: string;
  itemsSummary: string;
  amount: number;
  stage: "PO Created" | "GRN Received" | "Stock Updated" | "Paid";
  /** Supplier bill / GRN document image (data-URL). */
  attachment?: string;
  /** Structured line items — drive the GRN stock-inward posting. */
  items?: POLine[];
  /** Guards against posting stock inward more than once. */
  stockPosted?: boolean;
}

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: "po-1",
    poNo: "PO-2026-089",
    supplier: "Signify India Distributors",
    date: "07 Dec 2026",
    itemsSummary: "18W LED Batten (100 pcs)",
    amount: 34200,
    stage: "PO Created",
  },
  {
    id: "po-2",
    poNo: "PO-2026-088",
    supplier: "Schneider Electric Partner",
    date: "05 Dec 2026",
    itemsSummary: "32A DP MCB (50 pcs)",
    amount: 18500,
    stage: "GRN Received",
  },
  {
    id: "po-3",
    poNo: "PO-2026-086",
    supplier: "Polycab Regional Depot",
    date: "02 Dec 2026",
    itemsSummary: "2.5 sqmm Wire (20 coils)",
    amount: 32400,
    stage: "Paid",
  },
];

export interface ExpenseItem {
  id: string;
  title: string;
  // Free-form, user-manageable lookups (seeds in EXPENSE_CATEGORIES / PAYMENT_MODES).
  category: string;
  date: string;
  mode: string;
  amount: number;
  recurring: boolean;
  /** Scanned bill / receipt image (data-URL). */
  attachment?: string;
}

export const INITIAL_EXPENSES: ExpenseItem[] = [
  {
    id: "exp-1",
    title: "Shop & Warehouse Rent (Dec)",
    category: "Rent & Utilities",
    date: "05 Dec 2026",
    mode: "Bank Transfer",
    amount: 28000,
    recurring: true,
  },
  {
    id: "exp-2",
    title: "Local Tempo Delivery Charges",
    category: "Logistics",
    date: "07 Dec 2026",
    mode: "UPI",
    amount: 1450,
    recurring: false,
  },
  {
    id: "exp-3",
    title: "MSEDCL Electricity Bill",
    category: "Rent & Utilities",
    date: "04 Dec 2026",
    mode: "UPI",
    amount: 4280,
    recurring: true,
  },
  {
    id: "exp-4",
    title: "Staff Tea & Packaging Tape",
    category: "Office & Misc",
    date: "08 Dec 2026",
    mode: "Cash",
    amount: 640,
    recurring: false,
  },
];

export interface PaymentEntry {
  id: string;
  refNo: string;
  party: string;
  type: "Receipt (In)" | "Payment (Out)";
  mode: string;
  account: string;
  date: string;
  amount: number;
  linkedDoc: string;
  /** Payment proof / receipt image (data-URL). */
  attachment?: string;
}

export const INITIAL_PAYMENTS: PaymentEntry[] = [
  {
    id: "pay-1",
    refNo: "RCPT-2026-301",
    party: "Rahul Enterprises",
    type: "Receipt (In)",
    mode: "UPI",
    account: "HDFC Current A/c",
    date: "08 Dec 2026",
    amount: 25000,
    linkedDoc: "BNV/26-27/0418",
  },
  {
    id: "pay-2",
    refNo: "RCPT-2026-300",
    party: "Mehta Electricals",
    type: "Receipt (In)",
    mode: "Bank Transfer",
    account: "HDFC Current A/c",
    date: "07 Dec 2026",
    amount: 20000,
    linkedDoc: "BNV/26-27/0417 (Partial)",
  },
  {
    id: "pay-3",
    refNo: "PAY-2026-119",
    party: "Polycab Regional Depot",
    type: "Payment (Out)",
    mode: "Bank Transfer",
    account: "HDFC Current A/c",
    date: "04 Dec 2026",
    amount: 32400,
    linkedDoc: "PO-2026-086",
  },
];

export type AutomationTrigger =
  | "low_stock"
  | "overdue_invoice"
  | "new_sale"
  | "payment_received"
  | "daily_close"
  | "monthly_close"
  | "expiry";

export interface AutomationRule {
  id: string;
  name: string;
  when: string;
  check: string;
  action: string;
  approval: string;
  runsThisMonth: number;
  active: boolean;
  /** Structured trigger the engine evaluates against live data. */
  trigger?: AutomationTrigger;
}

export const INITIAL_AUTOMATIONS: AutomationRule[] = [
  {
    id: "auto-1",
    name: "Low-Stock Purchase Draft",
    when: "Product stock falls below minimum level (e.g., < 10)",
    check: "Available warehouse stock & open purchase orders",
    action: "Notify owner & prepare supplier-grouped PO draft",
    approval: "Owner approves before PO is sent",
    runsThisMonth: 14,
    active: true,
    trigger: "low_stock",
  },
  {
    id: "auto-2",
    name: "Overdue Payment Reminder",
    when: "Invoice passes due date by 3 days",
    check: "Customer credit limit & partial payment history",
    action: "Prepare WhatsApp & Email reminder preview",
    approval: "Accountant / Owner 1-click confirm",
    runsThisMonth: 9,
    active: true,
    trigger: "overdue_invoice",
  },
  {
    id: "auto-3",
    name: "Daily Closing Sales Summary",
    when: "Every day at 9:00 PM IST",
    check: "Today's invoices, cashbook & UPI collections",
    action: "Send WhatsApp & App digest to Business Owner",
    approval: "Automatic (Read-only report)",
    runsThisMonth: 8,
    active: true,
    trigger: "daily_close",
  },
];

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role:
    | "Business Owner"
    | "Admin"
    | "Accountant"
    | "Sales Staff"
    | "Inventory Manager"
    | "Cashier"
    | "Viewer";
  branch: string;
  access: string;
  status: "Active" | "Invited";
  /** Staff profile photo (data-URL). */
  image?: string;
}

export const INITIAL_STAFF: StaffMember[] = [
  {
    id: "stf-1",
    name: "Rajesh Sharma",
    email: "rajesh@sharmaelectronics.in",
    role: "Business Owner",
    branch: "All Branches",
    access: "Full Access & Approvals",
    status: "Active",
  },
  {
    id: "stf-2",
    name: "Priya Deshmukh",
    email: "priya@sharmaelectronics.in",
    role: "Accountant",
    branch: "Pune Main",
    access: "Billing, Expenses, Payments, GST Reports",
    status: "Active",
  },
  {
    id: "stf-3",
    name: "Amit Kulkarni",
    email: "amit@sharmaelectronics.in",
    role: "Inventory Manager",
    branch: "Pune Main & Pimpri",
    access: "Products, Stock Ledger, Purchases, Transfers",
    status: "Active",
  },
  {
    id: "stf-4",
    name: "Sneha Patil",
    email: "sneha@sharmaelectronics.in",
    role: "Cashier",
    branch: "Pune Main Counter",
    access: "Quick Billing & Payment Collection",
    status: "Active",
  },
];

export const INDIA_INTEGRATIONS = [
  { name: "GST Tax Engine", purpose: "CGST, SGST, IGST & HSN/SAC rules", status: "Active", phase: "MVP" },
  { name: "Email / SMS OTP", purpose: "Login OTP, alerts & invoice links", status: "Active", phase: "MVP" },
  { name: "Excel / CSV Import-Export", purpose: "Bulk migration & financial exports", status: "Active", phase: "MVP" },
  { name: "UPI Payments & QR", purpose: "Instant collection & auto-reconcile", status: "Ready", phase: "Phase 2" },
  { name: "WhatsApp Business API", purpose: "1-click PDF invoice & reminders", status: "Ready", phase: "Phase 2" },
  { name: "GST e-Invoice (IRP)", purpose: "Eligible B2B IRN generation", status: "Planned", phase: "Phase 2" },
  { name: "E-Way Bill", purpose: "Goods transportation compliance", status: "Planned", phase: "Phase 2" },
];

export const SUPER_ADMIN_TENANTS = [
  {
    id: "t-1",
    business: "Sharma Electronics & Traders",
    owner: "Rajesh Sharma",
    city: "Pune",
    plan: "Business (₹1,999/mo)",
    aiQueries: 412,
    mrr: 1999,
    status: "Active",
  },
  {
    id: "t-2",
    business: "Niva Distributors Pvt Ltd",
    owner: "Vikram Malhotra",
    city: "Delhi NCR",
    plan: "Growth (₹999/mo)",
    aiQueries: 198,
    mrr: 999,
    status: "Active",
  },
  {
    id: "t-3",
    business: "Sai Kirana & General Store",
    owner: "Suresh Jadhav",
    city: "Nashik",
    plan: "Starter (₹499/mo)",
    aiQueries: 44,
    mrr: 499,
    status: "Trial (11d left)",
  },
  {
    id: "t-4",
    business: "Deccan Spice & Foods",
    owner: "Ananya Rao",
    city: "Hyderabad",
    plan: "Enterprise (Custom)",
    aiQueries: 1290,
    mrr: 4999,
    status: "Active",
  },
];

export const SALES_TREND = [
  { day: "Mon", sales: 32000, purchases: 18000 },
  { day: "Tue", sales: 44500, purchases: 12000 },
  { day: "Wed", sales: 38200, purchases: 25000 },
  { day: "Thu", sales: 56000, purchases: 21000 },
  { day: "Fri", sales: 49800, purchases: 15000 },
  { day: "Sat", sales: 71200, purchases: 30000 },
  { day: "Sun", sales: 29900, purchases: 8000 },
];
