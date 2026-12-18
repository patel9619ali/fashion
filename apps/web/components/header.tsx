"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ChevronDown, Heart, Home, MapPin, Menu, Search, ShoppingBag, User, X } from "lucide-react"
import { useStore } from "@/lib/store"
import { useCatalog } from "@/lib/catalog-context"
import { SafeImage } from "./safe-image"

type MegaKey = "men" | "women" | "brands" | null

const NAV_LINKS = [
  { label: "MEN", href: "/men", mega: "men" as const },
  { label: "WOMEN", href: "/women", mega: "women" as const },
  { label: "KIDS", href: "/kids", mega: null },
  { label: "NEW ARRIVALS", href: "/new-arrivals", mega: null },
  { label: "BRANDS", href: "/brands", mega: "brands" as const },
  { label: "TRENDING", href: "/new-arrivals?sort=popularity", mega: null },
  { label: "SALE", href: "/sale", mega: null, accent: true },
]

const MEN_COL_1 = [
  { label: "T-Shirts", href: "/men?category=tshirts" },
  { label: "Shirts", href: "/men?category=shirts" },
  { label: "Jeans", href: "/men?category=jeans" },
  { label: "Trousers", href: "/men?category=trousers" },
  { label: "Shorts", href: "/men?category=trousers" },
  { label: "Co-ords", href: "/men?category=co-ord-sets" },
]

const MEN_COL_2 = [
  { label: "Hoodies & Sweatshirts", href: "/men?category=tshirts" },
  { label: "Jackets & Overshirts", href: "/men?category=jackets" },
  { label: "Shoes & Sneakers", href: "/men?category=sneakers" },
  { label: "Accessories", href: "/men?category=accessories" },
  { label: "Under ₹999", href: "/men?price=0" },
]

const WOMEN_COL_1 = [
  { label: "Tops", href: "/women?category=tops" },
  { label: "T-Shirts", href: "/women?category=tshirts" },
  { label: "Dresses", href: "/women?category=dresses" },
  { label: "Jeans", href: "/women?category=jeans" },
  { label: "Trousers", href: "/women?category=trousers" },
  { label: "Co-ords", href: "/women?category=co-ord-sets" },
]

const WOMEN_COL_2 = [
  { label: "Ethnic & Fusion", href: "/women?category=dresses" },
  { label: "Skirts & Culottes", href: "/women?category=trousers" },
  { label: "Jackets & Blazers", href: "/women?category=jackets" },
  { label: "Footwear", href: "/women?category=sneakers" },
  { label: "Accessories & Bags", href: "/women?category=accessories" },
]

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { brands: allBrands, categories: allCategories } = useCatalog()
  const {
    totals,
    wishlist,
    setCartOpen,
    setSearchOpen,
    setLocationModalOpen,
    deliveryLocation,
    addSearchHistory,
    hydrated,
  } = useStore()
  const [activeMega, setActiveMega] = React.useState<MegaKey>(null)
  const [displayMega, setDisplayMega] = React.useState<MegaKey>(null)
  const [megaVisible, setMegaVisible] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [mobileMounted, setMobileMounted] = React.useState(false)
  const [mobileVisible, setMobileVisible] = React.useState(false)
  const [mobileAccordion, setMobileAccordion] = React.useState<"men" | "women" | null>("men")
  const [scrolled, setScrolled] = React.useState(false)
  const [inlineQuery, setInlineQuery] = React.useState("")
  const closeTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    if (activeMega) {
      setDisplayMega(activeMega)
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => setMegaVisible(true))
      })
      return () => cancelAnimationFrame(frame)
    } else {
      setMegaVisible(false)
      const timer = setTimeout(() => setDisplayMega(null), 200)
      return () => clearTimeout(timer)
    }
  }, [activeMega])

  React.useEffect(() => {
    if (mobileOpen) {
      setMobileMounted(true)
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => setMobileVisible(true))
      })
      return () => cancelAnimationFrame(frame)
    } else {
      setMobileVisible(false)
      const timer = setTimeout(() => setMobileMounted(false), 300)
      return () => clearTimeout(timer)
    }
  }, [mobileOpen])

  React.useEffect(() => {
    if (!mobileMounted) return
    const scrollY = window.scrollY
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    const prevBodyPosition = document.body.style.position
    const prevBodyTop = document.body.style.top
    const prevBodyLeft = document.body.style.left
    const prevBodyRight = document.body.style.right
    const prevBodyWidth = document.body.style.width

    document.documentElement.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    document.body.style.position = "fixed"
    document.body.style.top = `-${scrollY}px`
    document.body.style.left = "0"
    document.body.style.right = "0"
    document.body.style.width = "100%"

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      document.body.style.position = prevBodyPosition
      document.body.style.top = prevBodyTop
      document.body.style.left = prevBodyLeft
      document.body.style.right = prevBodyRight
      document.body.style.width = prevBodyWidth
      window.scrollTo(0, scrollY)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [mobileMounted])

  React.useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  function openMega(key: MegaKey) {
    if (closeTimeout.current) clearTimeout(closeTimeout.current)
    setActiveMega(key)
  }

  function scheduleCloseMega() {
    if (closeTimeout.current) clearTimeout(closeTimeout.current)
    closeTimeout.current = setTimeout(() => setActiveMega(null), 160)
  }

  function handleInlineSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!inlineQuery.trim()) {
      setSearchOpen(true)
      return
    }
    addSearchHistory(inlineQuery.trim())
    router.push(`/search?q=${encodeURIComponent(inlineQuery.trim())}`)
  }

  const bagCount = hydrated ? totals.itemCount : 0
  const wishCount = hydrated ? wishlist.length : 0

  return (
    <>
      <header
        onMouseLeave={scheduleCloseMega}
        className={`sticky top-0 z-40 w-full bg-white border-b border-[#EAEAEC] transition-shadow duration-200 ${
          scrolled ? "shadow-[0_4px_16px_rgba(40,44,63,0.08)]" : ""
        }`}
      >
        <div className="mx-auto flex h-14 lg:h-[72px] max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 text-[#282C3F] hover:text-[#FF3F6C]"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              onClick={() => setActiveMega(null)}
              className="font-heading text-xl sm:text-2xl font-extrabold tracking-[0.06em] text-[#111111] whitespace-nowrap"
            >
              THE <span className="text-[#FF3F6C]">EDIT</span>
            </Link>
          </div>

          {/* Center: Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-3.5 xl:gap-6 shrink-0"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href.split("?")[0] ?? ""))
              return (
                <div
                  key={item.label}
                  onMouseEnter={() => openMega(item.mega)}
                  className="relative py-6"
                >
                  <Link
                    href={item.href}
                    onClick={() => setActiveMega(null)}
                    className={`text-xs font-bold tracking-[0.04em] transition-colors whitespace-nowrap ${
                      item.accent
                        ? "text-[#FF3F6C] hover:text-[#e0335d]"
                        : isActive
                          ? "text-[#FF3F6C]"
                          : "text-[#282C3F] hover:text-[#FF3F6C]"
                    }`}
                  >
                    {item.label}
                  </Link>
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[3px] bg-[#FF3F6C] transition-transform duration-200 origin-left ${
                      (activeMega && activeMega === item.mega) || isActive
                        ? "scale-x-100"
                        : "scale-x-0"
                    }`}
                  />
                </div>
              )
            })}
          </nav>

          {/* Desktop Large Search Input */}
          <form
            onSubmit={handleInlineSearch}
            className="hidden md:flex flex-1 min-w-0 max-w-xs xl:max-w-md items-center bg-[#F5F5F6] border border-transparent focus-within:border-[#D4D5D9] focus-within:bg-white rounded-sm px-3 py-2 transition-colors"
          >
            <Search className="h-4 w-4 text-[#696B79] shrink-0 mr-2" />
            <input
              id="header-search-input"
              name="q"
              type="text"
              value={inlineQuery}
              onFocus={() => {
                if (!inlineQuery) setSearchOpen(true)
              }}
              onChange={(e) => setInlineQuery(e.target.value)}
              placeholder="Search for brands, products and more"
              aria-label="Search for brands, products and more"
              className="w-full min-w-0 bg-transparent text-xs text-[#282C3F] placeholder:text-[#696B79] outline-none"
            />
          </form>

          {/* Right: Location (Desktop), Profile, Wishlist, Bag */}
          <div className="flex items-center gap-1.5 sm:gap-3 xl:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              aria-label="Select delivery location"
              className="hidden lg:flex items-center gap-1 rounded-full border border-[#EAEAEC] bg-[#F5F5F6] px-2.5 py-1 text-[11px] font-semibold text-[#282C3F] hover:border-[#FF3F6C] transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-[#FF3F6C]" />
              <span>{hydrated ? deliveryLocation.pincode : "400104"}</span>
              <ChevronDown className="h-3 w-3 text-[#696B79]" />
            </button>

            <Link
              href="/account"
              aria-label="Profile"
              className="hidden sm:flex flex-col items-center gap-0.5 text-[#282C3F] hover:text-[#FF3F6C] transition-colors"
            >
              <User className="h-[18px] w-[18px] stroke-[1.8]" />
              <span className="text-[10px] font-bold">Profile</span>
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative flex flex-col items-center gap-0.5 p-1.5 sm:p-0 text-[#282C3F] hover:text-[#FF3F6C] transition-colors"
            >
              <div className="relative">
                <Heart className="h-[18px] w-[18px] stroke-[1.8]" />
                {wishCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[9px] font-bold text-white">
                    {wishCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-[10px] font-bold">Wishlist</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative flex flex-col items-center gap-0.5 p-1.5 sm:p-0 text-[#282C3F] hover:text-[#FF3F6C] transition-colors"
            >
              <div className="relative">
                <ShoppingBag className="h-[18px] w-[18px] stroke-[1.8]" />
                {bagCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[9px] font-bold text-white">
                    {bagCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-[10px] font-bold">Bag</span>
            </button>
          </div>
        </div>

        {/* Myntra-style Mobile Search Bar + Location Bar */}
        <div className="md:hidden px-3 pb-2.5 pt-0.5 space-y-2">
          <form
            onSubmit={handleInlineSearch}
            className="flex items-center gap-2.5 rounded-full border border-[#EAEAEC] bg-white px-3.5 py-2 shadow-[0_2px_8px_rgba(40,44,63,0.06)] focus-within:border-[#282C3F] transition-colors"
          >
            <Search className="h-4 w-4 text-[#696B79] shrink-0" />
            <input
              id="mobile-header-search-input"
              name="mobile_q"
              type="text"
              value={inlineQuery}
              onFocus={() => {
                if (!inlineQuery) setSearchOpen(true)
              }}
              onChange={(e) => setInlineQuery(e.target.value)}
              placeholder="Search for brands, products..."
              aria-label="Search for brands and products"
              className="w-full bg-transparent text-xs text-[#282C3F] placeholder:text-[#696B79] outline-none"
            />
            {inlineQuery && (
              <button
                type="button"
                onClick={() => setInlineQuery("")}
                aria-label="Clear search"
                className="p-0.5 text-[#696B79] hover:text-[#282C3F]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="flex w-full items-center justify-between rounded-md bg-[#F5F5F6] px-2.5 py-1.5 text-xs text-[#282C3F] active:bg-[#EAEAEC] transition-colors"
          >
            <span className="flex items-center gap-1.5 font-semibold truncate">
              <MapPin className="h-3.5 w-3.5 text-[#282C3F] shrink-0" />
              <span>{hydrated ? deliveryLocation.pincode : "400104"}</span>
              {hydrated && deliveryLocation.city && (
                <span className="text-[11px] font-normal text-[#696B79] truncate">
                  · {deliveryLocation.city}
                </span>
              )}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#696B79] shrink-0" />
          </button>
        </div>

        {/* Desktop Multi-Column Mega Menu */}
        {displayMega && (
          <div
            onMouseEnter={() => openMega(displayMega)}
            onMouseLeave={scheduleCloseMega}
            className={`hidden lg:block absolute left-0 right-0 top-full border-b border-[#EAEAEC] bg-white shadow-xl transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              megaVisible
                ? "opacity-100 translate-y-0 pointer-events-auto"
                : "opacity-0 -translate-y-2 pointer-events-none"
            }`}
          >
            <div className="mx-auto max-w-[1440px] px-8 py-7">
              {displayMega === "men" && (
                  <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] mb-3">
                        Topwear &amp; Bottomwear
                      </p>
                      <ul className="space-y-2">
                        {MEN_COL_1.map((cat) => (
                          <li key={cat.label}>
                            <Link
                              href={cat.href}
                              onClick={() => setActiveMega(null)}
                              className="text-xs text-[#282C3F] hover:font-bold hover:text-[#FF3F6C] transition-colors"
                            >
                              {cat.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-span-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] mb-3">
                        Layers &amp; Footwear
                      </p>
                      <ul className="space-y-2">
                        {MEN_COL_2.map((cat) => (
                          <li key={cat.label}>
                            <Link
                              href={cat.href}
                              onClick={() => setActiveMega(null)}
                              className="text-xs text-[#282C3F] hover:font-bold hover:text-[#FF3F6C] transition-colors"
                            >
                              {cat.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-span-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#282C3F] mb-3">
                        Featured Brands
                      </p>
                      <ul className="space-y-2">
                        {allBrands.slice(0, 6).map((b) => (
                          <li key={b.id}>
                            <Link
                              href={`/brands/${b.id}`}
                              onClick={() => setActiveMega(null)}
                              className="text-xs text-[#696B79] hover:text-[#282C3F] hover:font-semibold"
                            >
                              {b.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-span-6 grid grid-cols-2 gap-4">
                      <Link
                        href="/men?collection=streetwear-culture"
                        onClick={() => setActiveMega(null)}
                        className="group relative aspect-[16/10] overflow-hidden bg-[#111111]"
                      >
                        <SafeImage
                          src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=700&q=85"
                          alt="Men Streetwear Edit"
                          className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-3 left-3 text-white">
                          <span className="bg-[#FF3F6C] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                            NEW DROP
                          </span>
                          <p className="font-heading text-base font-bold mt-1">
                            Streetwear Culture
                          </p>
                        </div>
                      </Link>
                      <Link
                        href="/men?category=shirts"
                        onClick={() => setActiveMega(null)}
                        className="group relative aspect-[16/10] overflow-hidden bg-[#F5F5F6]"
                      >
                        <SafeImage
                          src="https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&q=85"
                          alt="Men Shirts"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                        <div className="absolute bottom-3 left-3 text-white">
                          <span className="bg-[#FF905A] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                            BESTSELLERS
                          </span>
                          <p className="font-heading text-base font-bold mt-1">
                            Linen &amp; Oxford Shirts
                          </p>
                        </div>
                      </Link>
                    </div>
                  </div>
                )}

                {displayMega === "women" && (
                  <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] mb-3">
                        Western Wear
                      </p>
                      <ul className="space-y-2">
                        {WOMEN_COL_1.map((cat) => (
                          <li key={cat.label}>
                            <Link
                              href={cat.href}
                              onClick={() => setActiveMega(null)}
                              className="text-xs text-[#282C3F] hover:font-bold hover:text-[#FF3F6C] transition-colors"
                            >
                              {cat.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-span-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] mb-3">
                        More Categories
                      </p>
                      <ul className="space-y-2">
                        {WOMEN_COL_2.map((cat) => (
                          <li key={cat.label}>
                            <Link
                              href={cat.href}
                              onClick={() => setActiveMega(null)}
                              className="text-xs text-[#282C3F] hover:font-bold hover:text-[#FF3F6C] transition-colors"
                            >
                              {cat.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-span-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#282C3F] mb-3">
                        Featured Brands
                      </p>
                      <ul className="space-y-2">
                        {allBrands.map((b) => (
                          <li key={b.id}>
                            <Link
                              href={`/brands/${b.id}`}
                              onClick={() => setActiveMega(null)}
                              className="text-xs text-[#696B79] hover:text-[#282C3F] hover:font-semibold"
                            >
                              {b.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-span-6 grid grid-cols-2 gap-4">
                      <Link
                        href="/women?category=dresses"
                        onClick={() => setActiveMega(null)}
                        className="group relative aspect-[16/10] overflow-hidden bg-[#F5F5F6]"
                      >
                        <SafeImage
                          src="https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=85"
                          alt="Women Dresses"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                        <div className="absolute bottom-3 left-3 text-white">
                          <span className="bg-[#FF3F6C] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                            TRENDING
                          </span>
                          <p className="font-heading text-base font-bold mt-1">
                            Dresses &amp; Slips
                          </p>
                        </div>
                      </Link>
                      <Link
                        href="/women?category=co-ord-sets"
                        onClick={() => setActiveMega(null)}
                        className="group relative aspect-[16/10] overflow-hidden bg-[#F5F5F6]"
                      >
                        <SafeImage
                          src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=85"
                          alt="Women Co-ord Sets"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                        <div className="absolute bottom-3 left-3 text-white">
                          <span className="bg-[#FF905A] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                            NEW IN
                          </span>
                          <p className="font-heading text-base font-bold mt-1">
                            Linen Co-ord Sets
                          </p>
                        </div>
                      </Link>
                    </div>
                  </div>
                )}

                {displayMega === "brands" && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#282C3F]">
                        Demo Marketplace Brands
                      </p>
                      <Link
                        href="/brands"
                        onClick={() => setActiveMega(null)}
                        className="text-xs font-bold text-[#FF3F6C] hover:underline"
                      >
                        VIEW ALL BRANDS →
                      </Link>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {allBrands.map((brand) => (
                        <Link
                          key={brand.id}
                          href={`/brands/${brand.id}`}
                          onClick={() => setActiveMega(null)}
                          className="group flex items-center gap-3 border border-[#EAEAEC] bg-white p-3 hover:border-[#FF3F6C] transition-colors"
                        >
                          <div className="h-14 w-12 shrink-0 overflow-hidden bg-[#F5F5F6]">
                            <SafeImage
                              src={brand.heroImage}
                              alt={brand.name}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-heading text-sm font-bold text-[#282C3F] truncate">
                              {brand.name}
                            </p>
                            <p className="text-[11px] text-[#696B79] truncate">{brand.aesthetic}</p>
                            <p className="text-[10px] font-semibold text-[#FF3F6C] mt-0.5">
                              {brand.origin}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
      </header>

      {/* Mobile Slide-Out Menu with Expandable Accordions */}
      {mobileMounted && (
        <div
          className={`fixed inset-0 z-50 bg-black/55 backdrop-blur-xs lg:hidden transition-opacity duration-250 ease-out touch-none ${
            mobileVisible ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setMobileOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className={`flex h-full w-[86%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              mobileVisible ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between px-5 py-4 bg-[#111111] text-white shrink-0">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="font-heading text-lg font-extrabold tracking-[0.06em]"
              >
                THE <span className="text-[#FF3F6C]">EDIT</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-white/80 hover:text-white active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-y-contain touch-pan-y divide-y divide-[#EAEAEC]">
              {/* Home */}
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-5 py-3.5 text-xs font-bold tracking-[0.06em] text-[#282C3F] hover:bg-[#F5F5F6]"
              >
                <Home className="h-4 w-4 text-[#FF3F6C]" />
                <span>HOME</span>
              </Link>

              {/* MEN Expandable Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileAccordion(mobileAccordion === "men" ? null : "men")}
                  aria-expanded={mobileAccordion === "men"}
                  className="flex w-full items-center justify-between px-5 py-3.5 text-xs font-bold tracking-[0.06em] text-[#282C3F] hover:bg-[#F5F5F6]"
                >
                  <span>MEN</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#696B79] transition-transform duration-200 ${
                      mobileAccordion === "men" ? "rotate-180 text-[#FF3F6C]" : ""
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out bg-[#F5F5F6]/70 ${
                    mobileAccordion === "men"
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-2 gap-1 px-5 pb-4 pt-1">
                      <Link
                        href="/men"
                        onClick={() => setMobileOpen(false)}
                        className="col-span-2 py-2 text-xs font-bold text-[#FF3F6C]"
                      >
                        Shop All Men →
                      </Link>
                      {[...MEN_COL_1, ...MEN_COL_2.slice(0, 4)].map((cat) => (
                        <Link
                          key={cat.label}
                          href={cat.href}
                          onClick={() => setMobileOpen(false)}
                          className="py-1.5 text-xs text-[#282C3F] hover:text-[#FF3F6C]"
                        >
                          {cat.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* WOMEN Expandable Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileAccordion(mobileAccordion === "women" ? null : "women")}
                  aria-expanded={mobileAccordion === "women"}
                  className="flex w-full items-center justify-between px-5 py-3.5 text-xs font-bold tracking-[0.06em] text-[#282C3F] hover:bg-[#F5F5F6]"
                >
                  <span>WOMEN</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#696B79] transition-transform duration-200 ${
                      mobileAccordion === "women" ? "rotate-180 text-[#FF3F6C]" : ""
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out bg-[#F5F5F6]/70 ${
                    mobileAccordion === "women"
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-2 gap-1 px-5 pb-4 pt-1">
                      <Link
                        href="/women"
                        onClick={() => setMobileOpen(false)}
                        className="col-span-2 py-2 text-xs font-bold text-[#FF3F6C]"
                      >
                        Shop All Women →
                      </Link>
                      {[...WOMEN_COL_1, ...WOMEN_COL_2.slice(0, 4)].map((cat) => (
                        <Link
                          key={cat.label}
                          href={cat.href}
                          onClick={() => setMobileOpen(false)}
                          className="py-1.5 text-xs text-[#282C3F] hover:text-[#FF3F6C]"
                        >
                          {cat.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Remaining Top-Level Links (single direct links — no submenu arrow) */}
              {[
                { label: "KIDS", href: "/kids" },
                { label: "NEW ARRIVALS", href: "/new-arrivals" },
                { label: "BRANDS", href: "/brands" },
                { label: "TRENDING", href: "/new-arrivals?sort=popularity" },
                { label: "SALE", href: "/sale", accent: true },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center px-5 py-3.5 text-xs font-bold tracking-[0.06em] hover:bg-[#F5F5F6] ${
                    item.accent ? "text-[#FF3F6C]" : "text-[#282C3F]"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              ))}

              {/* Quick Category Chips */}
              <div className="px-5 py-4 pb-8">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#696B79] mb-2.5">
                  Popular Categories
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {allCategories.slice(0, 6).map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="border border-[#EAEAEC] bg-[#F5F5F6] px-3 py-2 text-xs font-medium text-[#282C3F] hover:border-[#FF3F6C]"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
