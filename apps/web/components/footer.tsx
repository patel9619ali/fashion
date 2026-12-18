"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import { useCatalog } from "@/lib/catalog-context"
import { OPEN_CONSENT_EVENT } from "./consent-banner"

export function Footer() {
  const { brands } = useCatalog()
  const [email, setEmail] = React.useState("")
  const [subscribed, setSubscribed] = React.useState(false)

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail("")
  }

  return (
    <footer className="border-t border-[#EAEAEC] bg-[#F5F5F6] pb-20 md:pb-0">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <Link
              href="/"
              className="font-heading text-2xl font-semibold tracking-[0.16em] inline-block"
            >
              THE EDIT
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Discover your style. A curated multi-brand fashion destination bringing
              thoughtfully crafted clothing, footwear, and accessories from independent
              labels across India.
            </p>
            <div className="pt-2">
              <p className="text-[11px] uppercase tracking-[0.14em] font-medium mb-2.5">
                Join the editorial list
              </p>
              {subscribed ? (
                <p className="inline-flex items-center gap-2 text-xs text-accent font-medium py-2">
                  <Check className="h-4 w-4" /> Subscribed. Look out for our next seasonal edit.
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="flex max-w-sm border-b border-foreground pb-1.5">
                  <input
                    id="footer-newsletter-email"
                    name="newsletter_email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    aria-label="Email address for newsletter"
                    className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="p-1 text-foreground hover:opacity-70 transition-opacity"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Shop */}
          <div className="md:col-span-2 space-y-3">
            <p className="text-[11px] uppercase tracking-[0.14em] font-semibold">Shop</p>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="/men" className="hover:text-foreground transition-colors">
                  Men
                </Link>
              </li>
              <li>
                <Link href="/women" className="hover:text-foreground transition-colors">
                  Women
                </Link>
              </li>
              <li>
                <Link href="/kids" className="hover:text-foreground transition-colors">
                  Kids
                </Link>
              </li>
              <li>
                <Link href="/new-arrivals" className="hover:text-foreground transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/sale" className="hover:text-foreground transition-colors">
                  Seasonal Sale
                </Link>
              </li>
            </ul>
          </div>

          {/* Brands */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-[11px] uppercase tracking-[0.14em] font-semibold">
              Featured Brands
            </p>
            <ul className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              {brands.map((brand) => (
                <li key={brand.id}>
                  <Link
                    href={`/brands/${brand.id}`}
                    className="hover:text-foreground transition-colors"
                  >
                    {brand.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-[11px] uppercase tracking-[0.14em] font-semibold">
              Customer Care
            </p>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="/account" className="hover:text-foreground transition-colors">
                  My Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-foreground transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-foreground transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <span className="block">15-Day Hassle-Free Returns</span>
              </li>
              <li>
                <span className="block">Complimentary Shipping above ₹1,999</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-border pt-6 text-[11px] text-muted-foreground">
          <p>© {new Date().getFullYear()} THE EDIT. Curated Multi-Brand Fashion Marketplace (Demo).</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>All featured demo brands and imagery are curated for editorial showcase.</p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
              className="underline underline-offset-4 hover:text-foreground transition-colors"
            >
              Cookie Preferences
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
