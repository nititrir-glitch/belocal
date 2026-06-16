// Order status state machine. All transitions funnel through here so illegal
// jumps are impossible and the rules live in one place.
import type { OrderStatus } from "@/lib/enums";

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["AWAITING_PAYMENT", "ON_ACCOUNT", "CANCELLED"],
  AWAITING_PAYMENT: ["PAID", "CONFIRMED", "FAILED", "CANCELLED"],
  PAID: ["CONFIRMED", "REFUNDED"],
  CONFIRMED: ["REFUNDED", "CANCELLED"],
  ON_ACCOUNT: ["CONFIRMED", "CANCELLED"],
  CANCELLED: [],
  REFUNDED: [],
  FAILED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (from === to) return;
  if (!canTransition(from, to)) {
    throw new Error(`Illegal order status transition: ${from} -> ${to}`);
  }
}
