// Enum values modelled as string unions so the schema stays portable across
// SQLite (dev) and Postgres (prod). Use these constants instead of raw strings.

export const CATEGORY_KINDS = ["TRANSPORTATION", "THINGS_TO_DO", "ATTRACTIONS", "TOURS"] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const PRODUCT_TYPES = ["TOUR", "ATTRACTION", "TRANSPORT", "THING_TO_DO"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const PRODUCT_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const AUDIENCES = ["RETAIL", "NET"] as const;
export type Audience = (typeof AUDIENCES)[number];

export const AGENT_TIERS = ["STANDARD", "GOLD", "PLATINUM"] as const;
export type AgentTier = (typeof AGENT_TIERS)[number];

export const USER_ROLES = ["CUSTOMER", "AGENT", "ADMIN", "STAFF"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const AGENT_STATUSES = ["PENDING", "APPROVED", "SUSPENDED"] as const;
export type AgentStatus = (typeof AGENT_STATUSES)[number];

export const ORDER_CHANNELS = ["B2C", "B2B"] as const;
export type OrderChannel = (typeof ORDER_CHANNELS)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "AWAITING_PAYMENT",
  "PAID",
  "CONFIRMED",
  "ON_ACCOUNT",
  "CANCELLED",
  "REFUNDED",
  "FAILED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["ONLINE_2C2P", "ON_ACCOUNT"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["INITIATED", "SUCCESS", "FAILED", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const LEDGER_TYPES = ["DEBIT", "CREDIT", "PAYMENT", "ADJUSTMENT"] as const;
export type LedgerType = (typeof LEDGER_TYPES)[number];

// Human-readable labels for the category axis used in navigation/URLs.
export const CATEGORY_KIND_LABELS: Record<CategoryKind, string> = {
  TRANSPORTATION: "Transportation",
  THINGS_TO_DO: "Things to do",
  ATTRACTIONS: "Attractions",
  TOURS: "Tours",
};
