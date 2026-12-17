"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react"
import { useStore } from "@/lib/store"
import { DEMO_COUPONS, formatINR, FREE_SHIPPING_THRESHOLD } from "@/lib/format"
import { SafeImage } from "@/components/safe-image"
import { mapCartItemToGa4Item, trackEcommerceEvent } from "@/lib/analytics"

export default function CartPage() {
  const {
    hydrated,
    cart,
    totals,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    updateCartQuantity,
    updateCartSize,
    removeFromCart,
    moveCartItemToWishlist,
  } = useStore()

  const [couponCode, setCouponCode] = React.useState("")
  const [couponMsg, setCouponMsg] = React.useState<{ ok: boolean; message: string } | null>(null)
  const trackedViewCartRef = React.useRef(false)

  React.useEffect(() => {
    if (!hydrated || trackedViewCartRef.current) return
    trackedViewCartRef.current = true
    const items = cart.map((item, idx) => mapCartItemToGa4Item(item, { index: idx }))
    trackEcommerceEvent("view_cart", {
      items,
      value: totals.sellingTotal,
    })
  }, [hydrated, cart, totals.sellingTotal])

  function handleCouponSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!couponCode.trim()) return
    const res = applyCoupon(couponCode)
    setCouponMsg(res)
    if (res.ok) setCouponCode("")
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14">
        <p className="text-xs text-muted-foreground">Loading shopping bag...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 pb-24 md:pb-16">
      <div className="border-b border-border pb-6 mb-8 flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Your Selection
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-medium mt-1">
            Shopping Bag ({totals.itemCount})
          </h1>
        </div>
        <Link
          href="/new-arrivals"
          className="text-xs underline underline-offset-4 hover:opacity-75"
        >
          Continue Shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="border border-border bg-card py-16 px-6 text-center">
          <ShoppingBag className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3 stroke-[1.25]" />
          <h2 className="font-heading text-2xl mb-2">Your shopping bag is empty</h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto mb-6">
            Add curated essentials or explore your saved wishlist to begin.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/men"
              className="bg-foreground text-background px-6 py-3 text-xs uppercase tracking-[0.14em] font-medium"
            >
              Shop Men
            </Link>
            <Link
              href="/women"
              className="border border-foreground px-6 py-3 text-xs uppercase tracking-[0.14em] font-medium hover:bg-secondary"
            >
              Shop Women
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {/* Free shipping indicator */}
            <div className="border border-border bg-secondary/50 p-4">
              <p className="text-xs mb-2">
                {totals.freeShippingRemaining > 0 ? (
                  <>
                    Add <span className="font-semibold">{formatINR(totals.freeShippingRemaining)}</span> more for
                    complimentary delivery (threshold {formatINR(FREE_SHIPPING_THRESHOLD)}).
                  </>
                ) : (
                  <span className="font-medium text-accent">
                    Your order qualifies for complimentary express delivery.
                  </span>
                )}
              </p>
              <div className="h-1.5 w-full bg-stone overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${totals.freeShippingProgress}%` }}
                />
              </div>
            </div>

            <div className="divide-y divide-border border border-border bg-card px-5">
              {cart.map((item) => (
                <div key={item.id} className="py-5 flex gap-4 sm:gap-6">
                  <Link
                    href={`/product/${item.slug}`}
                    className="h-32 w-24 sm:h-36 sm:w-28 shrink-0 overflow-hidden bg-secondary"
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                          {item.brandName}
                        </p>
                        <Link
                          href={`/product/${item.slug}`}
                          className="text-sm sm:text-base font-medium hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-muted-foreground mt-1">
                          Colour: {item.color.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted-foreground hover:text-destructive p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <label className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <span>Size:</span>
                          <select
                            value={item.size}
                            onChange={(e) => updateCartSize(item.id, e.target.value)}
                            className="border border-border bg-background px-2 py-1 text-xs text-foreground"
                          >
                            {item.availableSizes.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="inline-flex items-center border border-border">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 hover:bg-secondary"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-3 text-xs font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 hover:bg-secondary"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-semibold">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        {item.mrp > item.price && (
                          <span className="ml-2 text-xs text-muted-foreground line-through">
                            {formatINR(item.mrp * item.quantity)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => moveCartItemToWishlist(item)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground self-start"
                    >
                      <Heart className="h-3.5 w-3.5" /> Move to wishlist
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-4">
            <div className="border border-border bg-card p-6 space-y-5 sticky top-24">
              <h2 className="font-heading text-xl font-medium border-b border-border pb-3">
                Order Summary
              </h2>

              {/* Coupons */}
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" /> Promo Code
                </p>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-secondary px-3 py-2 text-xs">
                    <span className="font-medium text-accent">
                      {appliedCoupon} applied (−{formatINR(totals.couponDiscount)})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="underline text-muted-foreground hover:text-foreground"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCouponSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter code (EDIT15)"
                      className="flex-1 border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
                    />
                    <button
                      type="submit"
                      className="border border-foreground px-4 py-2 text-[11px] uppercase tracking-wider font-medium hover:bg-foreground hover:text-background transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponMsg && !appliedCoupon && (
                  <p className={`text-[11px] ${couponMsg.ok ? "text-accent" : "text-destructive"}`}>
                    {couponMsg.message}
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {Object.values(DEMO_COUPONS).map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCouponCode(c.code)}
                      className="border border-dashed border-border px-2 py-0.5 text-[10px] text-muted-foreground hover:border-foreground hover:text-foreground"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-border pt-4 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Total MRP</span>
                  <span>{formatINR(totals.totalMrp)}</span>
                </div>
                {totals.discountSavings > 0 && (
                  <div className="flex justify-between text-accent">
                    <span>Discount on MRP</span>
                    <span>−{formatINR(totals.discountSavings)}</span>
                  </div>
                )}
                {totals.couponDiscount > 0 && (
                  <div className="flex justify-between text-accent">
                    <span>Coupon Discount</span>
                    <span>−{formatINR(totals.couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Charges</span>
                  <span>{totals.shippingFee === 0 ? "FREE" : formatINR(totals.shippingFee)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                  <span>Final Payable</span>
                  <span>{formatINR(totals.finalTotal)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="flex w-full items-center justify-center gap-2 bg-[#FF3F6C] text-white py-3.5 text-xs uppercase tracking-[0.12em] font-bold hover:bg-[#e6345f] transition-colors"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
