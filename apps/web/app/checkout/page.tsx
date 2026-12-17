"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, Truck } from "lucide-react"
import { useStore } from "@/lib/store"
import { formatINR } from "@/lib/format"
import { Address, Order } from "@/lib/types"
import { SafeImage } from "@/components/safe-image"
import {
  mapCartItemToGa4Item,
  mapOrderToGa4Items,
  trackEcommerceEvent,
} from "@/lib/analytics"

export default function CheckoutPage() {
  const { hydrated, cart, totals, addresses, user, placeOrder } = useStore()

  const [contactName, setContactName] = React.useState(user.name)
  const [contactEmail, setContactEmail] = React.useState(user.email)
  const [contactPhone, setContactPhone] = React.useState(user.phone)

  const [selectedAddressId, setSelectedAddressId] = React.useState<string>("new")
  const [line1, setLine1] = React.useState("")
  const [line2, setLine2] = React.useState("")
  const [city, setCity] = React.useState("")
  const [stateName, setStateName] = React.useState("")
  const [pincode, setPincode] = React.useState("")

  const [deliveryMethod, setDeliveryMethod] = React.useState<"standard" | "express">("standard")
  const [paymentMethod, setPaymentMethod] = React.useState<"UPI" | "Card" | "COD">("UPI")
  const [upiId, setUpiId] = React.useState("aarav@upi")
  const [cardLast4, setCardLast4] = React.useState("")

  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [confirmedOrder, setConfirmedOrder] = React.useState<Order | null>(null)

  const trackedBeginCheckoutRef = React.useRef(false)
  const lastTrackedShippingRef = React.useRef<string | null>(null)
  const lastTrackedPaymentRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (hydrated && addresses.length > 0 && selectedAddressId === "new" && !line1) {
      setSelectedAddressId(addresses[0]!.id)
    }
  }, [hydrated, addresses, selectedAddressId, line1])

  React.useEffect(() => {
    if (!hydrated || cart.length === 0 || confirmedOrder || trackedBeginCheckoutRef.current) return
    trackedBeginCheckoutRef.current = true
    const items = cart.map((item, idx) => mapCartItemToGa4Item(item, { index: idx }))
    trackEcommerceEvent("begin_checkout", {
      items,
      value: totals.sellingTotal,
    })
  }, [hydrated, cart, confirmedOrder, totals.sellingTotal])

  const expressSurcharge = deliveryMethod === "express" ? 199 : 0
  const grandTotal = totals.finalTotal + expressSurcharge

  function validateAndSubmit(e: React.FormEvent) {
    e.preventDefault()
    const nextErrors: Record<string, string> = {}

    if (!contactName.trim()) nextErrors.contactName = "Full name is required."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim()))
      nextErrors.contactEmail = "Enter a valid email address."
    if (!/^[+\d\s-]{10,}$/.test(contactPhone.trim()))
      nextErrors.contactPhone = "Enter a valid 10-digit phone number."

    let chosenAddress: Address | undefined = addresses.find((a) => a.id === selectedAddressId)
    if (selectedAddressId === "new" || !chosenAddress) {
      if (!line1.trim()) nextErrors.line1 = "Street address is required."
      if (!city.trim()) nextErrors.city = "City is required."
      if (!stateName.trim()) nextErrors.stateName = "State is required."
      if (!/^\d{6}$/.test(pincode.trim())) nextErrors.pincode = "Valid 6-digit pincode required."

      chosenAddress = {
        id: `guest-${Date.now()}`,
        name: contactName.trim(),
        phone: contactPhone.trim(),
        line1: line1.trim(),
        line2: line2.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        type: "Home",
      }
    }

    if (paymentMethod === "UPI" && !upiId.includes("@")) {
      nextErrors.upiId = "Enter a valid UPI ID (e.g. name@bank)."
    }
    if (paymentMethod === "Card" && cardLast4.replace(/\s+/g, "").length < 12) {
      nextErrors.card = "Enter a valid demo card number (12–16 digits)."
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0 || !chosenAddress) return

    const order = placeOrder({
      items: cart.map((i) => ({
        productId: i.productId,
        slug: i.slug,
        name: i.name,
        brandName: i.brandName,
        image: i.image,
        price: i.price,
        size: i.size,
        color: i.color.name,
        quantity: i.quantity,
      })),
      subtotalMrp: totals.totalMrp,
      discount: totals.discountSavings,
      couponDiscount: totals.couponDiscount,
      shipping: totals.shippingFee + expressSurcharge,
      total: grandTotal,
      paymentMethod,
      address: chosenAddress,
    })

    const orderItems = mapOrderToGa4Items(order)
    const shippingTierLabel = deliveryMethod === "express" ? "Express Air" : "Standard Delivery"

    if (lastTrackedShippingRef.current !== deliveryMethod) {
      lastTrackedShippingRef.current = deliveryMethod
      trackEcommerceEvent("add_shipping_info", {
        items: orderItems,
        value: totals.sellingTotal,
        shipping_tier: shippingTierLabel,
      })
    }

    if (lastTrackedPaymentRef.current !== paymentMethod) {
      lastTrackedPaymentRef.current = paymentMethod
      trackEcommerceEvent("add_payment_info", {
        items: orderItems,
        value: totals.sellingTotal,
        payment_type: paymentMethod,
      })
    }

    trackEcommerceEvent("demo_checkout_completed", {
      items: orderItems,
      value: order.total,
      item_count: order.items.reduce((sum, i) => sum + i.quantity, 0),
      payment_type: paymentMethod,
      shipping_tier: shippingTierLabel,
      is_demo: true,
    })

    setConfirmedOrder(order)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function handleSelectDeliveryMethod(method: "standard" | "express") {
    setDeliveryMethod(method)
    if (cart.length > 0 && lastTrackedShippingRef.current !== method) {
      lastTrackedShippingRef.current = method
      const items = cart.map((item, idx) => mapCartItemToGa4Item(item, { index: idx }))
      trackEcommerceEvent("add_shipping_info", {
        items,
        value: totals.sellingTotal,
        shipping_tier: method === "express" ? "Express Air" : "Standard Delivery",
      })
    }
  }

  function handleSelectPaymentMethod(method: "UPI" | "Card" | "COD") {
    setPaymentMethod(method)
    if (cart.length > 0 && lastTrackedPaymentRef.current !== method) {
      lastTrackedPaymentRef.current = method
      const items = cart.map((item, idx) => mapCartItemToGa4Item(item, { index: idx }))
      trackEcommerceEvent("add_payment_info", {
        items,
        value: totals.sellingTotal,
        payment_type: method,
      })
    }
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-14">
        <p className="text-xs text-muted-foreground">Preparing checkout...</p>
      </div>
    )
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 py-12 pb-24 md:pb-16">
        <div className="border border-border bg-card p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-3.5 border-b border-border pb-6">
            <CheckCircle2 className="h-7 w-7 text-accent shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-accent font-semibold">
                Order Confirmed
              </p>
              <h1 className="font-heading text-2xl sm:text-3xl font-medium mt-1">
                Thank you for shopping with THE EDIT
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
                Order <span className="font-semibold text-foreground">{confirmedOrder.orderNumber}</span> has been placed on {confirmedOrder.date}. Estimated delivery: <span className="font-medium text-foreground">{confirmedOrder.estimatedDelivery}</span>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="border border-border bg-background p-4 space-y-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                Delivery Address
              </p>
              <p className="font-medium">{confirmedOrder.address.name}</p>
              <p className="text-muted-foreground">
                {confirmedOrder.address.line1}
                {confirmedOrder.address.line2 ? `, ${confirmedOrder.address.line2}` : ""}
              </p>
              <p className="text-muted-foreground">
                {confirmedOrder.address.city}, {confirmedOrder.address.state} — {confirmedOrder.address.pincode}
              </p>
              <p className="text-muted-foreground pt-1">{confirmedOrder.address.phone}</p>
            </div>

            <div className="border border-border bg-background p-4 space-y-1.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                Payment Summary
              </p>
              <p>
                Method: <span className="font-medium">{confirmedOrder.paymentMethod}</span>
              </p>
              <p>
                Total Paid: <span className="font-semibold">{formatINR(confirmedOrder.total)}</span>
              </p>
              <p className="text-muted-foreground text-[11px]">
                Demo confirmation — no real charge was made.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-wider font-semibold">
              Items Purchased ({confirmedOrder.items.length})
            </p>
            <div className="divide-y divide-border border border-border">
              {confirmedOrder.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex items-center gap-4 p-3.5">
                  <div className="h-16 w-12 bg-secondary shrink-0 overflow-hidden">
                    <SafeImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {item.brandName}
                    </p>
                    <p className="text-xs sm:text-sm font-medium truncate">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Size: {item.size} · {item.color} · Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/account"
              className="border border-foreground px-6 py-3 text-xs uppercase tracking-[0.14em] font-medium hover:bg-secondary"
            >
              View My Orders
            </Link>
            <Link
              href="/"
              className="bg-foreground text-background px-6 py-3 text-xs uppercase tracking-[0.14em] font-medium hover:opacity-90"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center">
        <h1 className="font-heading text-3xl mb-2">Nothing to check out</h1>
        <p className="text-xs text-muted-foreground mb-6">
          Your shopping bag is currently empty.
        </p>
        <Link
          href="/new-arrivals"
          className="inline-block bg-foreground text-background px-6 py-3 text-xs uppercase tracking-[0.14em]"
        >
          Browse New Arrivals
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 pb-24 md:pb-16">
      <div className="border-b border-border pb-5 mb-8 flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Guest &amp; Member Checkout
          </p>
          <h1 className="font-heading text-3xl font-medium mt-1">Secure Checkout</h1>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-accent font-medium">
          <Lock className="h-3.5 w-3.5" />
          <span>Demo Mode — No Real Payment</span>
        </div>
      </div>

      <form onSubmit={validateAndSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          {/* Step 1: Contact */}
          <section className="border border-border bg-card p-5 sm:p-6 space-y-4">
            <h2 className="font-heading text-xl font-medium">1. Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-xs outline-none focus:border-foreground"
                />
                {errors.contactName && (
                  <p className="text-[11px] text-destructive mt-1">{errors.contactName}</p>
                )}
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-xs outline-none focus:border-foreground"
                />
                {errors.contactEmail && (
                  <p className="text-[11px] text-destructive mt-1">{errors.contactEmail}</p>
                )}
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-xs outline-none focus:border-foreground"
                />
                {errors.contactPhone && (
                  <p className="text-[11px] text-destructive mt-1">{errors.contactPhone}</p>
                )}
              </div>
            </div>
          </section>

          {/* Step 2: Delivery Address */}
          <section className="border border-border bg-card p-5 sm:p-6 space-y-4">
            <h2 className="font-heading text-xl font-medium">2. Delivery Address</h2>
            {addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`border p-3.5 text-xs cursor-pointer transition-colors ${
                      selectedAddressId === addr.id
                        ? "border-foreground bg-secondary/60"
                        : "border-border hover:border-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <input
                        type="radio"
                        name="saved-address"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="accent-foreground"
                      />
                      <span className="font-semibold">{addr.type}</span>
                    </div>
                    <p className="font-medium">{addr.name}</p>
                    <p className="text-muted-foreground">{addr.line1}</p>
                    <p className="text-muted-foreground">
                      {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                  </label>
                ))}
                <label
                  className={`border p-3.5 text-xs cursor-pointer flex items-center gap-2 ${
                    selectedAddressId === "new"
                      ? "border-foreground bg-secondary/60"
                      : "border-border hover:border-foreground"
                  }`}
                >
                  <input
                    type="radio"
                    name="saved-address"
                    checked={selectedAddressId === "new"}
                    onChange={() => setSelectedAddressId("new")}
                    className="accent-foreground"
                  />
                  <span className="font-medium">+ Use a new delivery address</span>
                </label>
              </div>
            )}

            {(selectedAddressId === "new" || addresses.length === 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="House / Flat No., Building, Street"
                    className="w-full border border-border bg-background px-3 py-2.5 text-xs outline-none focus:border-foreground"
                  />
                  {errors.line1 && <p className="text-[11px] text-destructive mt-1">{errors.line1}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                    Landmark / Locality (Optional)
                  </label>
                  <input
                    type="text"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    className="w-full border border-border bg-background px-3 py-2.5 text-xs outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full border border-border bg-background px-3 py-2.5 text-xs outline-none focus:border-foreground"
                  />
                  {errors.city && <p className="text-[11px] text-destructive mt-1">{errors.city}</p>}
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full border border-border bg-background px-3 py-2.5 text-xs outline-none focus:border-foreground"
                  />
                  {errors.stateName && (
                    <p className="text-[11px] text-destructive mt-1">{errors.stateName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    inputMode="numeric"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full border border-border bg-background px-3 py-2.5 text-xs outline-none focus:border-foreground"
                  />
                  {errors.pincode && (
                    <p className="text-[11px] text-destructive mt-1">{errors.pincode}</p>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Step 3: Delivery Method */}
          <section className="border border-border bg-card p-5 sm:p-6 space-y-4">
            <h2 className="font-heading text-xl font-medium">3. Delivery Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label
                className={`border p-4 cursor-pointer flex items-start gap-3 ${
                  deliveryMethod === "standard" ? "border-foreground bg-secondary/60" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === "standard"}
                  onChange={() => handleSelectDeliveryMethod("standard")}
                  className="accent-foreground mt-0.5"
                />
                <div>
                  <p className="font-semibold">Standard Delivery (3–5 Days)</p>
                  <p className="text-muted-foreground mt-0.5">
                    {totals.shippingFee === 0 ? "FREE" : formatINR(totals.shippingFee)}
                  </p>
                </div>
              </label>

              <label
                className={`border p-4 cursor-pointer flex items-start gap-3 ${
                  deliveryMethod === "express" ? "border-foreground bg-secondary/60" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === "express"}
                  onChange={() => handleSelectDeliveryMethod("express")}
                  className="accent-foreground mt-0.5"
                />
                <div>
                  <p className="font-semibold">Express Air (1–2 Days)</p>
                  <p className="text-muted-foreground mt-0.5">+ ₹199</p>
                </div>
              </label>
            </div>
          </section>

          {/* Step 4: Payment Method */}
          <section className="border border-border bg-card p-5 sm:p-6 space-y-4">
            <h2 className="font-heading text-xl font-medium">4. Payment Method</h2>
            <div className="space-y-3 text-xs">
              <label
                className={`border p-4 cursor-pointer flex items-center gap-3 ${
                  paymentMethod === "UPI" ? "border-foreground bg-secondary/60" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "UPI"}
                  onChange={() => handleSelectPaymentMethod("UPI")}
                  className="accent-foreground"
                />
                <Smartphone className="h-4 w-4 text-accent" />
                <span className="font-medium">UPI (Google Pay, PhonePe, Paytm)</span>
              </label>
              {paymentMethod === "UPI" && (
                <div className="pl-7">
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="w-full max-w-xs border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
                  />
                  {errors.upiId && <p className="text-[11px] text-destructive mt-1">{errors.upiId}</p>}
                </div>
              )}

              <label
                className={`border p-4 cursor-pointer flex items-center gap-3 ${
                  paymentMethod === "Card" ? "border-foreground bg-secondary/60" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "Card"}
                  onChange={() => handleSelectPaymentMethod("Card")}
                  className="accent-foreground"
                />
                <CreditCard className="h-4 w-4 text-accent" />
                <span className="font-medium">Credit / Debit Card</span>
              </label>
              {paymentMethod === "Card" && (
                <div className="pl-7 space-y-2 max-w-sm">
                  <input
                    type="text"
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value)}
                    placeholder="Card Number (Demo: 4242 4242 4242)"
                    className="w-full border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
                  />
                  {errors.card && <p className="text-[11px] text-destructive mt-1">{errors.card}</p>}
                </div>
              )}

              <label
                className={`border p-4 cursor-pointer flex items-center gap-3 ${
                  paymentMethod === "COD" ? "border-foreground bg-secondary/60" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "COD"}
                  onChange={() => handleSelectPaymentMethod("COD")}
                  className="accent-foreground"
                />
                <Truck className="h-4 w-4 text-accent" />
                <span className="font-medium">Cash on Delivery (Pay at doorstep)</span>
              </label>
            </div>
          </section>
        </div>

        {/* Right: Review Order */}
        <div className="lg:col-span-5">
          <div className="border border-border bg-card p-6 space-y-5 sticky top-24">
            <h2 className="font-heading text-xl font-medium border-b border-border pb-3">
              5. Review Order ({totals.itemCount})
            </h2>

            <div className="max-h-72 overflow-y-auto divide-y divide-border pr-1">
              {cart.map((item) => (
                <div key={item.id} className="py-3 flex gap-3">
                  <div className="h-16 w-12 shrink-0 bg-secondary overflow-hidden">
                    <SafeImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {item.brandName}
                    </p>
                    <p className="text-xs font-medium truncate">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-semibold">{formatINR(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-border pt-4 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Total MRP</span>
                <span>{formatINR(totals.totalMrp)}</span>
              </div>
              {totals.discountSavings > 0 && (
                <div className="flex justify-between text-accent">
                  <span>Discount</span>
                  <span>−{formatINR(totals.discountSavings)}</span>
                </div>
              )}
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-accent">
                  <span>Coupon</span>
                  <span>−{formatINR(totals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>
                  {totals.shippingFee + expressSurcharge === 0
                    ? "FREE"
                    : formatINR(totals.shippingFee + expressSurcharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                <span>Total Payable</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#FF3F6C] text-white py-3.5 text-xs uppercase tracking-[0.12em] font-bold hover:bg-[#e6345f] transition-colors"
            >
              Place Order · {formatINR(grandTotal)}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-accent" />
              15-day easy returns &amp; authentic studio pieces
            </p>
          </div>
        </div>
      </form>
    </div>
  )
}
