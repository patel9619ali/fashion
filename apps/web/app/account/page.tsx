"use client"

import * as React from "react"
import Link from "next/link"
import { Heart, LogOut, MapPin, Package, Plus, Trash2, User } from "lucide-react"
import { useStore } from "@/lib/store"
import { formatINR } from "@/lib/format"
import { SafeImage } from "@/components/safe-image"

type Tab = "orders" | "addresses" | "profile"

export default function AccountPage() {
  const {
    hydrated,
    user,
    orders,
    addresses,
    wishlist,
    signInDemo,
    signOutDemo,
    updateProfile,
    addAddress,
    removeAddress,
  } = useStore()

  const [tab, setTab] = React.useState<Tab>("orders")
  const [authMode, setAuthMode] = React.useState<"login" | "signup">("login")
  const [authName, setAuthName] = React.useState("Aarav Mehta")
  const [authEmail, setAuthEmail] = React.useState("aarav.mehta@example.in")

  const [showAddAddress, setShowAddAddress] = React.useState(false)
  const [newLine1, setNewLine1] = React.useState("")
  const [newCity, setNewCity] = React.useState("")
  const [newState, setNewState] = React.useState("")
  const [newPincode, setNewPincode] = React.useState("")

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-14">
        <p className="text-xs text-muted-foreground">Loading account...</p>
      </div>
    )
  }

  function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault()
    signInDemo(authName, authEmail)
  }

  function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault()
    if (!newLine1.trim() || !newCity.trim() || !newPincode.trim()) return
    addAddress({
      name: user.name,
      phone: user.phone,
      line1: newLine1.trim(),
      city: newCity.trim(),
      state: newState.trim() || "Maharashtra",
      pincode: newPincode.trim(),
      type: "Home",
    })
    setNewLine1("")
    setNewCity("")
    setNewState("")
    setNewPincode("")
    setShowAddAddress(false)
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10 py-10 pb-24 md:pb-16">
      <div className="border-b border-border pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Customer Experience
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-medium mt-1">
            {user.isSignedIn ? `Welcome, ${user.name}` : "My Account"}
          </h1>
        </div>
        {user.isSignedIn && (
          <button
            type="button"
            onClick={signOutDemo}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground self-start sm:self-auto"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        )}
      </div>

      {!user.isSignedIn && (
        <div className="mb-10 border border-border bg-card p-6 sm:p-8 max-w-lg">
          <div className="flex gap-4 border-b border-border pb-3 mb-5 text-xs uppercase tracking-[0.12em]">
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className={authMode === "login" ? "font-semibold text-foreground" : "text-muted-foreground"}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("signup")}
              className={authMode === "signup" ? "font-semibold text-foreground" : "text-muted-foreground"}
            >
              Create Account
            </button>
          </div>
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === "signup" && (
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
                />
              </div>
            )}
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                Password
              </label>
              <input
                type="password"
                defaultValue="••••••••"
                className="w-full border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-foreground text-background py-3 text-xs uppercase tracking-[0.14em] font-medium hover:opacity-90"
            >
              {authMode === "login" ? "Sign In (Demo)" : "Create Account (Demo)"}
            </button>
          </form>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4 mb-6">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
            tab === "orders"
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card hover:border-foreground"
          }`}
        >
          <Package className="h-3.5 w-3.5" /> My Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("addresses")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
            tab === "addresses"
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card hover:border-foreground"
          }`}
        >
          <MapPin className="h-3.5 w-3.5" /> Saved Addresses ({addresses.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("profile")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
            tab === "profile"
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card hover:border-foreground"
          }`}
        >
          <User className="h-3.5 w-3.5" /> Profile Info
        </button>
        <Link
          href="/wishlist"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-wider border border-border bg-card hover:border-foreground"
        >
          <Heart className="h-3.5 w-3.5" /> Wishlist ({wishlist.length})
        </Link>
      </div>

      {/* Tab Content */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border border-border bg-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-xs">
                <div>
                  <span className="font-semibold">{order.orderNumber}</span>
                  <span className="text-muted-foreground ml-3">Placed {order.date}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="bg-secondary px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-medium text-accent">
                    {order.status}
                  </span>
                  <span className="font-semibold">{formatINR(order.total)}</span>
                </div>
              </div>
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <Link
                    key={`${item.productId}-${idx}`}
                    href={`/product/${item.slug}`}
                    className="flex items-center gap-3.5 group"
                  >
                    <div className="h-16 w-12 bg-secondary overflow-hidden shrink-0">
                      <SafeImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {item.brandName}
                      </p>
                      <p className="text-xs font-medium group-hover:underline truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Size {item.size} · {item.color} · Qty {item.quantity}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "addresses" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div key={addr.id} className="border border-border bg-card p-5 text-xs space-y-1 relative">
                <div className="flex items-center justify-between mb-1">
                  <span className="bg-secondary px-2 py-0.5 text-[10px] uppercase tracking-wider font-medium">
                    {addr.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAddress(addr.id)}
                    aria-label="Remove address"
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="font-semibold text-sm">{addr.name}</p>
                <p className="text-muted-foreground">{addr.line1}</p>
                {addr.line2 && <p className="text-muted-foreground">{addr.line2}</p>}
                <p className="text-muted-foreground">
                  {addr.city}, {addr.state} — {addr.pincode}
                </p>
                <p className="text-muted-foreground pt-1">{addr.phone}</p>
              </div>
            ))}
          </div>

          {showAddAddress ? (
            <form onSubmit={handleSaveAddress} className="border border-border bg-card p-5 max-w-lg space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider">New Address</p>
              <input
                type="text"
                required
                placeholder="Street Address"
                value={newLine1}
                onChange={(e) => setNewLine1(e.target.value)}
                className="w-full border border-border bg-background px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="border border-border bg-background px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={newState}
                  onChange={(e) => setNewState(e.target.value)}
                  className="border border-border bg-background px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Pincode"
                  value={newPincode}
                  onChange={(e) => setNewPincode(e.target.value)}
                  className="border border-border bg-background px-3 py-2 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-foreground text-background px-4 py-2 text-xs uppercase tracking-wider"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddAddress(false)}
                  className="border border-border px-4 py-2 text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddAddress(true)}
              className="inline-flex items-center gap-1.5 border border-foreground px-4 py-2.5 text-xs uppercase tracking-wider font-medium hover:bg-secondary"
            >
              <Plus className="h-3.5 w-3.5" /> Add New Address
            </button>
          )}
        </div>
      )}

      {tab === "profile" && (
        <div className="border border-border bg-card p-6 max-w-lg space-y-4 text-xs">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={user.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              className="w-full border border-border bg-background px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              Email
            </label>
            <input
              type="email"
              value={user.email}
              onChange={(e) => updateProfile({ email: e.target.value })}
              className="w-full border border-border bg-background px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              Phone
            </label>
            <input
              type="tel"
              value={user.phone}
              onChange={(e) => updateProfile({ phone: e.target.value })}
              className="w-full border border-border bg-background px-3 py-2 text-xs"
            />
          </div>
        </div>
      )}
    </div>
  )
}
