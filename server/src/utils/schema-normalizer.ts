/**
 * schema-normalizer.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Deterministic multi-schema detection & normalization.
 *
 * Converts any CSV row (from product or orders datasets) into a unified
 * NormalizedRecord that the analytics pipeline can consume safely.
 *
 * Design principles:
 *  - Zero dependencies on MongoDB or Express
 *  - Every numeric operation goes through parseNumeric() — never produces NaN
 *  - Dataset detection is scoring-based, not brittle exact-match
 *  - Fully typed — TypeScript strict-compatible
 */

export type DatasetType = 'product' | 'orders' | 'unknown';

export interface NormalizedRecord {
  date:        Date;
  revenue:     number;   // always a finite number ≥ 0
  orders:      number;   // always a finite integer ≥ 1
  category:    string;
  region:      string;
  product:     string;
  quantity:    number;
  orderId:     string;
  datasetType: DatasetType;
}

// ─── Safe Numeric Helpers ────────────────────────────────────────────────────

/** Strip currency symbols, commas, whitespace. Returns 0 on any non-numeric input. */
export function parseNumeric(val: unknown): number {
  if (val === null || val === undefined) return 0;
  const cleaned = String(val).replace(/[^0-9.-]+/g, '').trim();
  if (cleaned === '' || cleaned === '-') return 0;
  const n = parseFloat(cleaned);
  return isFinite(n) ? n : 0;
}

/** Safe integer parse — returns minimum 1 for quantity/order counts. */
export function parseQty(val: unknown, min = 1): number {
  const n = Math.round(parseNumeric(val));
  return n >= min ? n : min;
}

/** Robust date parser — handles ISO, DD-MM-YYYY, MM/DD/YYYY, and more. */
export function parseDateSafe(val: unknown): Date {
  if (!val) return new Date();
  const d = new Date(String(val));
  if (!isNaN(d.getTime())) return d;

  const str = String(val).trim();

  // Handle YYYY-MM (e.g., "2025-01")
  if (/^\d{4}-\d{2}$/.test(str)) {
    const d2 = new Date(`${str}-01`);
    if (!isNaN(d2.getTime())) return d2;
  }

  // Try DD-MM-YYYY or DD/MM/YYYY
  const parts = str.split(/[-\/]/);
  if (parts.length === 3) {
    const [p1, p2, p3] = parts.map(Number);
    if (p3 > 1000) {
      const pd = new Date(p3, p2 - 1, p1);
      if (!isNaN(pd.getTime())) return pd;
    } else if (p1 > 1000) {
      const pd = new Date(p1, p2 - 1, p3);
      if (!isNaN(pd.getTime())) return pd;
    }
  }

  return new Date(); // absolute fallback
}

// ─── Dataset Type Detection ──────────────────────────────────────────────────

const PRODUCT_SIGNALS = [
  'discounted_price', 'actual_price', 'rating', 'rating_count',
  'product_id', 'product_name', 'about_product', 'img_link', 'product_link',
  'discount_percentage', 'review_content',
];

const ORDERS_SIGNALS = [
  'order id', 'order_id', 'total sales', 'payment method', 'payment_method',
  'customer name', 'customer_name', 'status', 'transaction',
];

/** Score-based dataset type detection from CSV headers. */
export function detectDatasetType(headers: string[]): DatasetType {
  const lower = headers.map(h => h.toLowerCase().trim());

  let productScore = 0;
  let ordersScore  = 0;

  for (const h of lower) {
    if (PRODUCT_SIGNALS.some(s => h === s || h.includes(s))) productScore++;
    if (ORDERS_SIGNALS.some(s => h === s || h.includes(s)))  ordersScore++;
  }

  if (productScore === 0 && ordersScore === 0) return 'unknown';
  if (productScore > ordersScore) return 'product';
  if (ordersScore > productScore) return 'orders';
  // tie-break: look for the most distinctive single signal
  if (lower.some(h => h.includes('discounted_price') || h.includes('rating_count'))) return 'product';
  if (lower.some(h => h.includes('order id') || h.includes('payment method')))       return 'orders';
  return 'unknown';
}

// ─── Field Lookup Helper ─────────────────────────────────────────────────────

/**
 * Returns the first non-empty string value from the row matching any of the
 * provided field name aliases (case-insensitive) or keywords.
 */
function pick(row: Record<string, unknown>, ...aliases: string[]): string {
  const keys = Object.keys(row);
  const lowerAliases = aliases.map(a => a.toLowerCase().trim());
  
  // 1. Try exact/alias matches first
  for (const alias of lowerAliases) {
    const match = keys.find(k => k.toLowerCase().trim() === alias);
    if (match && row[match] !== undefined && row[match] !== null && String(row[match]).trim() !== '') {
      return String(row[match]).trim();
    }
  }

  // 2. Try partial keyword matches if no exact match found
  // Keywords for Date and Revenue
  const dateKeywords = ["date", "time", "created", "order"];
  const revKeywords = ["revenue", "sales", "amount", "price", "total"];
  
  const isDateSearch = lowerAliases.some(a => dateKeywords.includes(a));
  const isRevSearch = lowerAliases.some(a => revKeywords.includes(a));

  if (isDateSearch || isRevSearch) {
    const keywords = isDateSearch ? dateKeywords : revKeywords;
    for (const k of keys) {
      const lowerKey = k.toLowerCase();
      if (keywords.some(kw => lowerKey.includes(kw))) {
        const val = String(row[k]).trim();
        if (val !== '' && val !== 'undefined' && val !== 'null') return val;
      }
    }
  }

  return '';
}

// ─── Per-Schema Normalizers ──────────────────────────────────────────────────

function normalizeProductRow(row: Record<string, unknown>): Omit<NormalizedRecord, 'datasetType'> {
  const priceRaw   = pick(row, 'discounted_price', 'actual_price', 'price', 'selling_price', 'amount', 'revenue');
  const countRaw   = pick(row, 'rating_count', 'review_count', 'no_of_ratings', 'orders', 'quantity');
  const revenue    = parseNumeric(priceRaw);
  const orders     = parseQty(countRaw);

  return {
    date:     parseDateSafe(pick(row, 'date', 'created_at', 'updated_at', 'order date', 'time')),
    revenue,
    orders,
    category: pick(row, 'category', 'main_category', 'sub_category', 'type') || 'Uncategorized',
    region:   pick(row, 'region', 'ship_state', 'ship_city', 'location', 'city', 'country') || '',
    product:  pick(row, 'product_name', 'product', 'name', 'item', 'title') || '',
    quantity: parseQty(pick(row, 'quantity', 'qty', 'units_sold'), 1),
    orderId:  pick(row, 'product_id', 'asin', 'sku', 'order_id', 'id') || '',
  };
}

function normalizeOrdersRow(row: Record<string, unknown>): Omit<NormalizedRecord, 'datasetType'> {
  // Revenue: prefer 'Total Sales', fall back to Price × Quantity
  const totalSalesRaw = pick(row, 'total sales', 'total_sales', 'revenue', 'amount', 'subtotal', 'grand_total', 'sales', 'price');
  const priceRaw      = pick(row, 'price', 'unit_price', 'item_price');
  const qtyRaw        = pick(row, 'quantity', 'qty', 'units', 'count', 'no_of_items');
  const qty           = parseQty(qtyRaw);

  let revenue: number;
  if (totalSalesRaw) {
    revenue = parseNumeric(totalSalesRaw);
  } else if (priceRaw) {
    revenue = parseNumeric(priceRaw) * qty;
  } else {
    revenue = 0;
  }

  return {
    date:     parseDateSafe(pick(row, 'date', 'order date', 'order_date', 'transaction_date', 'timestamp', 'created_at', 'time')),
    revenue,
    orders:   parseQty(pick(row, 'quantity', 'qty', 'units', 'orders'), 1),
    category: pick(row, 'category', 'product_category', 'type', 'segment', 'item_type') || 'Uncategorized',
    region:   pick(row, 'location', 'region', 'city', 'state', 'ship_state', 'ship_city', 'country') || '',
    product:  pick(row, 'product', 'product_name', 'item', 'item_name', 'description', 'name') || '',
    quantity: qty,
    orderId:  pick(row, 'order id', 'order_id', 'transaction_id', 'amazon-order-id', 'invoice_no') || '',
  };
}

function normalizeUnknownRow(row: Record<string, unknown>): Omit<NormalizedRecord, 'datasetType'> {
  // Best-effort: try every known alias group
  const revenueRaw = pick(
    row,
    'total sales', 'total_sales', 'revenue', 'discounted_price', 'price',
    'amount', 'sales', 'subtotal', 'grand_total', 'actual_price',
  );
  const qtyRaw = pick(row, 'quantity', 'qty', 'rating_count', 'units', 'count', 'orders');

  return {
    date:     parseDateSafe(pick(row, 'date', 'order date', 'order_date', 'timestamp', 'created_at', 'updated_at')),
    revenue:  parseNumeric(revenueRaw),
    orders:   parseQty(qtyRaw),
    category: pick(row, 'category', 'main_category', 'type', 'segment') || 'Uncategorized',
    region:   pick(row, 'region', 'location', 'city', 'state', 'country') || '',
    product:  pick(row, 'product', 'product_name', 'item', 'name', 'title') || '',
    quantity: parseQty(qtyRaw),
    orderId:  pick(row, 'order id', 'order_id', 'product_id', 'asin', 'sku', 'id') || '',
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Normalize a single CSV row into a NormalizedRecord.
 * The datasetType must be pre-detected once per upload and passed in.
 *
 * @param row         Raw key-value object from csv-parse
 * @param datasetType Detected dataset type for this upload batch
 */
export function normalizeRecord(
  row: Record<string, unknown>,
  datasetType: DatasetType,
): NormalizedRecord {
  let base: Omit<NormalizedRecord, 'datasetType'>;

  switch (datasetType) {
    case 'product': base = normalizeProductRow(row); break;
    case 'orders':  base = normalizeOrdersRow(row);  break;
    default:        base = normalizeUnknownRow(row);  break;
  }

  return { ...base, datasetType };
}
