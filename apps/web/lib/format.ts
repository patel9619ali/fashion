export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function calcDiscountPercent(price: number, mrp: number): number {
  if (mrp <= price || mrp === 0) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}

export const FREE_SHIPPING_THRESHOLD = 1499
export const STANDARD_SHIPPING_FEE = 99

export const DEMO_COUPONS: Record<
  string,
  { code: string; description: string; type: "percent" | "flat"; value: number; minOrder: number }
> = {
  EDIT15: {
    code: "EDIT15",
    description: "15% off on orders above ₹2,499",
    type: "percent",
    value: 15,
    minOrder: 2499,
  },
  FIRST500: {
    code: "FIRST500",
    description: "Flat ₹500 off on orders above ₹1,999",
    type: "flat",
    value: 500,
    minOrder: 1999,
  },
  NEWSEASON: {
    code: "NEWSEASON",
    description: "10% off sitewide on orders above ₹1,499",
    type: "percent",
    value: 10,
    minOrder: 1499,
  },
}
