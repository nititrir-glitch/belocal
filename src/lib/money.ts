// Money helpers. All amounts are stored as integers in VND (Vietnamese dong has
// no minor unit / decimals). Never use floats for money.

const VND = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

/** Format an integer VND amount, e.g. 1200000 -> "₫1,200,000". */
export function formatVnd(amount: number): string {
  return VND.format(amount);
}

/** Sum line totals safely as integers. */
export function sum(amounts: number[]): number {
  return amounts.reduce((a, b) => a + b, 0);
}
