"use client"

import * as React from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { Heart, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react"
import { useStore } from "@/lib/store"
import { formatINR, FREE_SHIPPING_THRESHOLD } from "@/lib/format"
import { SafeImage } from "./safe-image"
import { mapCartItemToGa4Item, trackEcommerceEvent } from "@/lib/analytics"

export function CartDrawer() {
  const {
    isCartOpen,
    setCartOpen,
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

  const [couponInput, setCouponInput] = React.useState("")
  const [couponFeedback, setCouponFeedback] = React.useState<{
    ok: boolean
    message: string
  } | null>(null)

  const wasOpenRef = React.useRef(false)

  React.useEffect(() => {
    if (isCartOpen && !wasOpenRef.current) {
      const items = cart.map((item, idx) => mapCartItemToGa4Item(item, { index: idx }))
      trackEcommerceEvent("view_cart", {
        items,
        value: totals.sellingTotal,
      })
    }
    wasOpenRef.current = isCartOpen
  }, [isCartOpen, cart, totals.sellingTotal])

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isCartOpen) setCartOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isCartOpen, setCartOpen])

  function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault()
    if (!couponInput.trim()) return
    const res = applyCoupon(couponInput)
    setCouponFeedback(res)
    if (res.ok) setCouponInput("")
  }

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-foreground/45 backdrop-blur-xs"
          onClick={() => setCartOpen(false)}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.26, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Shopping Bag"
            className="flex h-full w-full max-w-md flex-col bg-background border-l border-border shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" />
                <h2 className="font-heading text-lg font-medium">
                  Shopping Bag ({totals.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {cart.length > 0 && (
              <div className="border-b border-border bg-secondary/60 px-5 py-3">
                <p className="text-xs text-foreground mb-1.5">
                  {totals.freeShippingRemaining > 0 ? (
                    <>
                      Add{" "}
                      <span className="font-semibold">
                        {formatINR(totals.freeShippingRemaining)}
                      </span>{" "}
                      more for complimentary express delivery
                    </>
                  ) : (
                    <span className="font-medium text-accent">
                      You&apos;ve unlocked complimentary express delivery.
                    </span>
                  )}
                </p>
                <div className="h-1.5 w-full overflow-hidden bg-stone">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${totals.freeShippingProgress}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Free shipping threshold: {formatINR(FREE_SHIPPING_THRESHOLD)}
                </p>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="h-10 w-10 text-muted-foreground/50 mb-3 stroke-[1.25]" />
                  <p className="font-heading text-xl mb-1">Your bag is empty</p>
                  <p className="text-xs text-muted-foreground max-w-[240px] mb-6">
                    Discover curated essentials from independent labels across India.
                  </p>
                  <Link
                    href="/new-arrivals"
                    onClick={() => setCartOpen(false)}
                    className="bg-foreground text-background px-6 py-3 text-xs uppercase tracking-[0.14em] font-medium hover:opacity-90 transition-opacity"
                  >
                    Explore New Arrivals
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {cart.map((item) => (
                    <li key={item.id} className="py-4 flex gap-3.5">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="h-28 w-22 shrink-0 overflow-hidden bg-secondary"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                              {item.brandName}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="text-muted-foreground hover:text-destructive transition-colors p-0.5"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="text-sm font-medium leading-snug line-clamp-1 hover:underline"
                          >
                            {item.name}
                          </Link>
                          <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{item.color.name}</span>
                            <span>·</span>
                            <label className="inline-flex items-center gap-1">
                              <span>Size:</span>
                              <select
                                value={item.size}
                                onChange={(e) => updateCartSize(item.id, e.target.value)}
                                aria-label={`Size for ${item.name}`}
                                className="bg-secondary border border-border px-1.5 py-0.5 text-xs text-foreground"
                              >
                                {item.availableSizes.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-border">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 hover:bg-secondary transition-colors"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 hover:bg-secondary transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="text-sm font-medium">
                              {formatINR(item.price * item.quantity)}
                            </span>
                            {item.mrp > item.price && (
                              <span className="ml-1.5 text-[11px] text-muted-foreground line-through">
                                {formatINR(item.mrp * item.quantity)}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => moveCartItemToWishlist(item)}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground self-start"
                        >
                          <Heart className="h-3 w-3" /> Move to wishlist
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer / Summary */}
            {cart.length > 0 && (
              <div className="border-t border-border bg-card px-5 py-4 space-y-3">
                {/* Coupon */}
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-secondary px-3 py-2 text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-accent">
                      <Tag className="h-3.5 w-3.5" />
                      {appliedCoupon} applied (−{formatINR(totals.couponDiscount)})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-muted-foreground hover:text-foreground underline text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      id="drawer-coupon-code"
                      name="drawer_coupon"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (try EDIT15)"
                      aria-label="Coupon code"
                      className="flex-1 border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-foreground"
                    />
                    <button
                      type="submit"
                      className="border border-foreground px-3.5 py-1.5 text-[11px] uppercase tracking-wider font-medium hover:bg-foreground hover:text-background transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponFeedback && !appliedCoupon && (
                  <p
                    className={`text-[11px] ${
                      couponFeedback.ok ? "text-accent" : "text-destructive"
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}

                <div className="space-y-1 text-xs">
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
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery</span>
                    <span>
                      {totals.shippingFee === 0 ? "FREE" : formatINR(totals.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 text-sm font-semibold">
                    <span>Total Payable</span>
                    <span>{formatINR(totals.finalTotal)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Link
                    href="/cart"
                    onClick={() => setCartOpen(false)}
                    className="flex items-center justify-center border border-foreground py-2.5 text-xs uppercase tracking-[0.12em] font-medium hover:bg-secondary transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="flex items-center justify-center bg-[#FF3F6C] text-white py-2.5 text-xs uppercase tracking-[0.12em] font-bold hover:bg-[#e6345f] transition-colors"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
