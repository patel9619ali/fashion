"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, ChevronLeft, ChevronRight, Flame, RotateCcw, ShieldCheck, Sparkles, Tag, Truck } from "lucide-react"
import { EDITORIAL_COLLECTIONS } from "@/lib/data/collections"
import { POPULAR_SEARCHES } from "@/lib/data/products"
import { useCatalog } from "@/lib/catalog-context"
import { useStore } from "@/lib/store"
import { HorizontalCarousel } from "./horizontal-carousel"
import { ProductCard } from "./product-card"
import { SafeImage } from "./safe-image"

const HERO_SLIDES = [
  {
    id: "street-edit",
    tag: "NEW DROP · AUTUMN / WINTER '26",
    title: "THE NEW STREET EDIT",
    subtitle: "Find your next everyday favourite. Heavyweight jersey, boxy overshirts & clean denim.",
    image:
      "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1800&q=85",
    primaryCta: { label: "SHOP MEN", href: "/men" },
    secondaryCta: { label: "SHOP WOMEN", href: "/women" },
    accentColor: "#FF3F6C",
  },
  {
    id: "style-sale",
    tag: "LIMITED TIME · UP TO 40% OFF",
    title: "THE BIG STYLE SALE",
    subtitle: "Extra 10% off on your first order + free shipping above ₹1,499 across India.",
    image:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1800&q=85",
    primaryCta: { label: "SHOP SALE", href: "/sale" },
    secondaryCta: { label: "NEW ARRIVALS", href: "/new-arrivals" },
    accentColor: "#FF905A",
  },
  {
    id: "minimal-tailoring",
    tag: "STUDIO 08 × NORTHLINE",
    title: "SHARP TAILORING & CO-ORDS",
    subtitle: "Breathable European linen, crisp poplin shirts, and fluid wide-leg trousers.",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85",
    primaryCta: { label: "EXPLORE WOMEN", href: "/women" },
    secondaryCta: { label: "EXPLORE MEN", href: "/men" },
    accentColor: "#FF3F6C",
  },
]

const SHORTCUT_TILES = [
  {
    label: "Men",
    href: "/men",
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Women",
    href: "/women",
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "T-Shirts",
    href: "/category/tshirts",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Shirts",
    href: "/category/shirts",
    image:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Jeans",
    href: "/category/jeans",
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Dresses",
    href: "/category/dresses",
    image:
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Sneakers",
    href: "/category/sneakers",
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Accessories",
    href: "/category/accessories",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=500&q=80",
  },
]

const PROMO_BANNERS = [
  {
    title: "THE BIG STYLE SALE",
    subtitle: "Flat 25–40% Off Sitewide",
    badge: "SALE",
    badgeBg: "bg-[#FF3F6C]",
    href: "/sale",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=85",
  },
  {
    title: "STREETWEAR ESSENTIALS",
    subtitle: "Oversized Tees, Cargos & Boxy Fits",
    badge: "DROP '26",
    badgeBg: "bg-[#111111]",
    href: "/men?collection=streetwear-culture",
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85",
  },
  {
    title: "NEW ARRIVALS",
    subtitle: "Fresh Styles Just Landed",
    badge: "NEW IN",
    badgeBg: "bg-[#FF905A]",
    href: "/new-arrivals",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",
  },
  {
    title: "EVERYDAY UNDER ₹999",
    subtitle: "High-Rotation Tees & Basics",
    badge: "VALUE EDIT",
    badgeBg: "bg-[#FF3F6C]",
    href: "/search?price=0",
    image:
      "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=85",
  },
  {
    title: "BESTSELLERS",
    subtitle: "Top-Rated Customer Favourites",
    badge: "4.7★ & UP",
    badgeBg: "bg-[#111111]",
    href: "/new-arrivals?sort=popularity",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
  },
  {
    title: "TRENDING NOW",
    subtitle: "Most Wishlisted This Week",
    badge: "HOT",
    badgeBg: "bg-[#FF905A]",
    href: "/women?sort=popularity",
    image:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=900&q=85",
  },
]

export function HomeSections() {
  const { recentlyViewed, hydrated } = useStore()
  const { products: allProducts, brands: allBrands, categories: allCategories } = useCatalog()
  const [slideIdx, setSlideIdx] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const touchStartX = React.useRef<number | null>(null)
  const touchDeltaX = React.useRef(0)

  React.useEffect(() => {
    if (paused) return
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReduced) return

    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 5500)
    return () => clearInterval(id)
  }, [paused])

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null
    touchDeltaX.current = 0
    setPaused(true)
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (touchStartX.current === null) return
    const currentX = e.touches[0]?.clientX ?? touchStartX.current
    touchDeltaX.current = currentX - touchStartX.current
  }

  function handleTouchEnd() {
    if (Math.abs(touchDeltaX.current) > 40) {
      if (touchDeltaX.current < 0) {
        setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
      } else {
        setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
      }
    }
    touchStartX.current = null
    touchDeltaX.current = 0
  }

  const trendingProducts = allProducts.filter((p) => p.isTrending).slice(0, 10)
  const bestSellers = allProducts.filter((p) => p.isBestSeller).slice(0, 10)
  const newArrivals = allProducts.filter((p) => p.isNewArrival).slice(0, 10)
  const recentlyViewedProducts = React.useMemo(() => {
    const ids =
      hydrated && recentlyViewed.length > 0
        ? recentlyViewed
        : ["ed-001", "ed-015", "ed-027", "ed-016", "ed-008"]
    return ids
      .map((id) => allProducts.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 6)
  }, [recentlyViewed, hydrated, allProducts])

  return (
    <div className="w-full bg-white text-[#282C3F] overflow-x-clip">
      {/* A. Myntra-style Offer Strip */}
      <Link
        href="/sale"
        className="block w-full bg-gradient-to-r from-[#1A1C28] via-[#4A1936] to-[#FF3F6C] text-white"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#FFD1DC]">
              EORS LIVE
            </span>
            <p className="text-[11px] sm:text-xs font-extrabold tracking-wide truncate">
              FLAT ₹500 OFF ON FIRST ORDER
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[9px] uppercase tracking-wider text-white/80 hidden sm:inline">
              Use Code
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#111111] shadow-xs">
              EDIT500
            </span>
          </div>
        </div>
      </Link>

      {/* B. Editorial Hero Stage (Desktop Split-Grid + Mobile Rounded Card, Second Section Visible Above Fold) */}
      <section aria-label="Featured Campaigns" className="w-full bg-white pt-3 sm:pt-4">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Main Campaign Carousel (8 cols on desktop) */}
            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="lg:col-span-8 relative w-full h-[380px] sm:h-[420px] xl:h-[450px] rounded-2xl bg-[#111111] overflow-hidden shadow-[0_14px_38px_rgba(17,17,17,0.12)]"
            >
              <div
                className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {HERO_SLIDES.map((slide, idx) => (
                  <div key={slide.id} className="relative h-full w-full shrink-0">
                    <SafeImage
                      src={slide.image}
                      alt={slide.title}
                      loading={idx === 0 ? "eager" : "lazy"}
                      className={`absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[4000ms] ease-out ${
                        idx === slideIdx ? "scale-105" : "scale-100"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/45 sm:to-transparent" />

                    <div className="relative z-10 flex h-full items-end sm:items-center px-5 sm:px-14 lg:px-16 pb-10 sm:pb-0">
                      <div className="max-w-lg text-white">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 backdrop-blur-md px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-white mb-2.5 sm:mb-3.5">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: slide.accentColor }}
                          />
                          {slide.tag}
                        </span>
                        <h1 className="font-heading text-2xl sm:text-4xl xl:text-[46px] font-extrabold uppercase tracking-tight leading-[1.05]">
                          {slide.title}
                        </h1>
                        <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-white/90 max-w-md leading-relaxed line-clamp-2">
                          {slide.subtitle}
                        </p>
                        <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2.5">
                          <Link
                            href={slide.primaryCta.href}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3F6C] text-white px-5 sm:px-6 py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] shadow-md hover:bg-[#e6345f] active:scale-[0.98] transition-all"
                          >
                            <span>{slide.primaryCta.label}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            href={slide.secondaryCta.href}
                            className="rounded-full bg-white/95 text-[#111111] px-5 sm:px-6 py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] hover:bg-white active:scale-[0.98] transition-all"
                          >
                            {slide.secondaryCta.label}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Integrated Bottom Slide Indicator Pills */}
              <div
                role="tablist"
                aria-label="Campaign slides"
                className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1.5 backdrop-blur-md"
              >
                {HERO_SLIDES.map((slide, idx) => {
                  const active = idx === slideIdx
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Slide ${idx + 1}: ${slide.title}`}
                      onClick={() => {
                        setPaused(true)
                        setSlideIdx(idx)
                      }}
                      className="p-0.5 flex items-center justify-center"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-300 ${
                          active ? "w-6 bg-[#FF3F6C]" : "w-1.5 bg-white/60 hover:bg-white"
                        }`}
                      />
                    </button>
                  )
                })}
              </div>

              {/* Desktop Carousel Arrows */}
              <button
                type="button"
                onClick={() => {
                  setPaused(true)
                  setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }}
                aria-label="Previous campaign slide"
                className="hidden sm:flex absolute left-3.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-white hover:bg-white hover:text-[#111111] transition-all"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(true)
                  setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
                }}
                aria-label="Next campaign slide"
                className="hidden sm:flex absolute right-3.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-white hover:bg-white hover:text-[#111111] transition-all"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Desktop Right Graphic Lookbook Stack (4 cols) */}
            <div className="hidden lg:flex lg:col-span-4 flex-col gap-3.5 h-[420px] xl:h-[450px]">
              <Link
                href="/women?category=dresses"
                className="group relative flex-1 overflow-hidden rounded-2xl bg-[#111111] shadow-sm"
              >
                <SafeImage
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85"
                  alt="Women's Editorial Capsule"
                  loading="eager"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <span className="absolute top-3 left-3 rounded-full bg-[#FF3F6C] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                  UP TO 35% OFF
                </span>
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
                      WOMEN&apos;S CAPSULE
                    </p>
                    <h2 className="font-heading text-lg font-extrabold uppercase leading-tight">
                      LINEN &amp; SILK EDITS
                    </h2>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#111111] group-hover:bg-[#FF3F6C] group-hover:text-white transition-colors">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>

              <Link
                href="/men?collection=streetwear-culture"
                className="group relative flex-1 overflow-hidden rounded-2xl bg-[#111111] shadow-sm"
              >
                <SafeImage
                  src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=900&q=85"
                  alt="Men's Streetwear Archive"
                  loading="eager"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#111111]">
                  NEW DROP &apos;26
                </span>
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
                      MEN&apos;S ARCHIVE
                    </p>
                    <h2 className="font-heading text-lg font-extrabold uppercase leading-tight">
                      HEAVYWEIGHT TEES
                    </h2>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#111111] group-hover:bg-[#FF3F6C] group-hover:text-white transition-colors">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-3.5 border-y border-[#EAEAEC] bg-[#FAFAFB]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-[#EAEAEC]">
            <div className="flex items-center justify-center gap-2 px-3 py-2 text-[11px] font-semibold text-[#282C3F]">
              <Tag className="h-3.5 w-3.5 text-[#FF3F6C] shrink-0" />
              <span className="truncate">10% Instant Bank Discount</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-3 py-2 text-[11px] font-semibold text-[#282C3F]">
              <Truck className="h-3.5 w-3.5 text-[#14958F] shrink-0" />
              <span className="truncate">Free Shipping ₹1,499+</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-3 py-2 text-[11px] font-semibold text-[#282C3F]">
              <RotateCcw className="h-3.5 w-3.5 text-[#FF905A] shrink-0" />
              <span className="truncate">30-Day Easy Returns</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-3 py-2 text-[11px] font-semibold text-[#282C3F]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#282C3F] shrink-0" />
              <span className="truncate">100% Authentic Brands</span>
            </div>
          </div>
        </div>
      </section>

      {/* C. Category Shortcuts Carousel (Visible in First Desktop Frame!) */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-[#EAEAEC]">
        <HorizontalCarousel ariaLabel="Category shortcuts" className="gap-3 sm:gap-4 md:grid md:grid-cols-8">
          {SHORTCUT_TILES.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group w-[22%] min-w-[74px] shrink-0 snap-start md:w-auto flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square overflow-hidden bg-[#F5F5F6] border border-[#EAEAEC] group-hover:border-[#FF3F6C] transition-colors">
                <SafeImage
                  src={item.image}
                  alt={item.label}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-bold text-[#282C3F] group-hover:text-[#FF3F6C] transition-colors truncate w-full">
                {item.label}
              </span>
            </Link>
          ))}
        </HorizontalCarousel>
      </section>

      {/* D. Promotional Campaign Banners Grid */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-heading text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#282C3F]">
              CRAZY DEALS &amp; CAMPAIGN EDITS
            </h2>
            <p className="text-[11px] sm:text-xs text-[#696B79] mt-0.5">
              Curated drops, price-point edits &amp; seasonal highlights
            </p>
          </div>
          <Link
            href="/sale"
            className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] hover:underline shrink-0"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {PROMO_BANNERS.map((banner, idx) => {
            const isFeatured = idx < 2
            return (
              <Link
                key={banner.title}
                href={banner.href}
                className={`group relative overflow-hidden rounded-xl bg-[#111111] shadow-xs hover:shadow-lg transition-all duration-300 ${
                  isFeatured
                    ? "col-span-2 h-48 sm:h-64"
                    : "col-span-1 h-44 sm:h-52"
                }`}
              >
                <SafeImage
                  src={banner.image}
                  alt={banner.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <span
                  className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white shadow-xs ${banner.badgeBg}`}
                >
                  {banner.badge}
                </span>
                <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                  <h3
                    className={`font-heading font-extrabold uppercase tracking-tight ${
                      isFeatured ? "text-lg sm:text-2xl" : "text-sm sm:text-base"
                    }`}
                  >
                    {banner.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-white/85 mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate">{banner.subtitle}</span>
                    <span className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-white/15 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white group-hover:bg-[#FF3F6C] transition-colors">
                      SHOP <ArrowRight className="h-3 w-3" />
                    </span>
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* E. Shop by Category */}
      <section className="bg-[#F5F5F6] py-8 sm:py-12 border-y border-[#EAEAEC]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-heading text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#282C3F]">
                SHOP BY CATEGORY
              </h2>
              <p className="text-[11px] sm:text-xs text-[#696B79] mt-0.5">
                Explore every wardrobe essential across Men, Women &amp; Kids
              </p>
            </div>
            <Link
              href="/new-arrivals"
              className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] hover:underline shrink-0"
            >
              All →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {allCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="group relative aspect-[3/4] overflow-hidden bg-white border border-[#EAEAEC]"
              >
                <SafeImage
                  src={cat.image}
                  alt={cat.label}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="font-heading text-sm sm:text-base font-bold uppercase tracking-wide">
                    {cat.label}
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-[#FF905A] mt-0.5">
                    Shop Now →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* F. Shop by Brands Carousel */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-heading text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#282C3F]">
              SHOP BY BRANDS
            </h2>
            <p className="text-[11px] sm:text-xs text-[#696B79] mt-0.5">
              Demo catalogue labels curated for contemporary Indian style
            </p>
          </div>
          <Link
            href="/brands"
            className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] hover:underline shrink-0"
          >
            All Brands →
          </Link>
        </div>

        <HorizontalCarousel ariaLabel="Shop by brands" className="gap-3 lg:grid lg:grid-cols-7">
          {allBrands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.id}`}
              className="group w-[40%] min-w-[148px] shrink-0 snap-start lg:w-auto border border-[#EAEAEC] bg-white hover:border-[#FF3F6C] transition-colors flex flex-col"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#F5F5F6]">
                <SafeImage
                  src={brand.heroImage}
                  alt={brand.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                  <p className="font-heading text-xs sm:text-sm font-extrabold uppercase tracking-wider truncate">
                    {brand.name}
                  </p>
                  <p className="text-[10px] text-white/80 truncate">{brand.aesthetic}</p>
                </div>
              </div>
              <div className="px-2.5 py-2 flex items-center justify-between text-[10px] font-bold text-[#282C3F]">
                <span className="text-[#696B79] uppercase truncate">{brand.origin}</span>
                <span className="text-[#FF3F6C]">SHOP</span>
              </div>
            </Link>
          ))}
        </HorizontalCarousel>
      </section>

      {/* G. Trending Products (Mobile Snap Carousel + Desktop 5-col Grid) */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 border-t border-[#EAEAEC]">
        <div className="flex items-end justify-between mb-5">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-[#FF3F6C] shrink-0" />
            <div>
              <h2 className="font-heading text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#282C3F]">
                TRENDING NOW
              </h2>
              <p className="text-[11px] sm:text-xs text-[#696B79]">
                Most shopped styles across India
              </p>
            </div>
          </div>
          <Link
            href="/new-arrivals?sort=popularity"
            className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] hover:underline shrink-0"
          >
            View All →
          </Link>
        </div>

        <HorizontalCarousel
          ariaLabel="Trending products"
          className="gap-3 md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-4"
        >
          {trendingProducts.map((product) => (
            <div key={product.id} className="w-[46%] min-w-[164px] shrink-0 snap-start md:w-auto">
              <ProductCard product={product} />
            </div>
          ))}
        </HorizontalCarousel>
      </section>

      {/* H. Best Sellers */}
      <section className="bg-[#F5F5F6] py-8 sm:py-12 border-y border-[#EAEAEC]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-heading text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#282C3F]">
                BESTSELLERS
              </h2>
              <p className="text-[11px] sm:text-xs text-[#696B79] mt-0.5">
                Highest-rated wardrobe staples loved by customers
              </p>
            </div>
            <Link
              href="/men?sort=rating"
              className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] hover:underline shrink-0"
            >
              View All →
            </Link>
          </div>

          <HorizontalCarousel
            ariaLabel="Best sellers"
            className="gap-3 md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-4"
          >
            {bestSellers.map((product) => (
              <div key={product.id} className="w-[46%] min-w-[164px] shrink-0 snap-start md:w-auto">
                <ProductCard product={product} />
              </div>
            ))}
          </HorizontalCarousel>
        </div>
      </section>

      {/* I. New Arrivals */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-heading text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#282C3F]">
              NEW ARRIVALS
            </h2>
            <p className="text-[11px] sm:text-xs text-[#696B79] mt-0.5">
              Fresh drops added this week
            </p>
          </div>
          <Link
            href="/new-arrivals"
            className="text-xs font-bold uppercase tracking-wider text-[#FF3F6C] hover:underline shrink-0"
          >
            View All →
          </Link>
        </div>

        <HorizontalCarousel
          ariaLabel="New arrivals"
          className="gap-3 md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-4"
        >
          {newArrivals.map((product) => (
            <div key={product.id} className="w-[46%] min-w-[164px] shrink-0 snap-start md:w-auto">
              <ProductCard product={product} />
            </div>
          ))}
        </HorizontalCarousel>
      </section>

      {/* J. Dark Streetwear & Trending Collections */}
      <section className="bg-[#111111] text-white py-10 sm:py-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-block bg-[#FF3F6C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-2">
                CURATED EDITS
              </span>
              <h2 className="font-heading text-xl sm:text-3xl font-extrabold uppercase tracking-tight">
                TRENDING COLLECTIONS
              </h2>
            </div>
            <Link
              href="/new-arrivals"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#FF905A] hover:underline shrink-0"
            >
              Explore <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <HorizontalCarousel
            ariaLabel="Trending collections"
            className="gap-3.5 md:grid md:grid-cols-3 md:gap-5"
          >
            {EDITORIAL_COLLECTIONS.map((col) => (
              <Link
                key={col.id}
                href={`/new-arrivals?collection=${col.slug}`}
                className="group relative w-[78%] min-w-[260px] shrink-0 snap-start md:w-auto aspect-[16/10] overflow-hidden bg-[#1D1D1F] border border-white/10"
              >
                <SafeImage
                  src={col.image}
                  alt={col.title}
                  className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <span className="absolute top-3 left-3 bg-[#FF3F6C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  {col.tag}
                </span>
                <div className="absolute bottom-3.5 left-4 right-4">
                  <p className="text-[10px] uppercase tracking-widest text-[#FF905A] font-bold">
                    {col.subtitle}
                  </p>
                  <h3 className="font-heading text-base sm:text-lg font-bold uppercase mt-0.5">
                    {col.title}
                  </h3>
                  <p className="text-xs text-white/75 line-clamp-1 mt-0.5">{col.description}</p>
                </div>
              </Link>
            ))}
          </HorizontalCarousel>
        </div>
      </section>

      {/* K. Recently Viewed Products */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-heading text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#282C3F]">
              RECENTLY VIEWED
            </h2>
            <p className="text-[11px] sm:text-xs text-[#696B79] mt-0.5">
              Pick up right where you left off
            </p>
          </div>
        </div>

        <HorizontalCarousel
          ariaLabel="Recently viewed products"
          className="gap-3 md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-4"
        >
          {recentlyViewedProducts.map((product) => (
            <div key={product.id} className="w-[46%] min-w-[164px] shrink-0 snap-start md:w-auto">
              <ProductCard product={product} />
            </div>
          ))}
        </HorizontalCarousel>
      </section>

      {/* Popular Searches & Marketplace Assurances */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-10 space-y-6">
        <div className="border border-[#EAEAEC] bg-[#F5F5F6] p-4 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-3 flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-[#FF3F6C]" /> Popular Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="border border-[#EAEAEC] bg-white px-3 py-1.5 text-xs font-medium text-[#282C3F] hover:border-[#FF3F6C] hover:text-[#FF3F6C] transition-colors"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="border border-[#EAEAEC] p-4 bg-white flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-[#FF3F6C] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] sm:text-xs font-bold uppercase text-[#282C3F]">100% Original</p>
              <p className="text-[11px] text-[#696B79] mt-0.5">
                Curated demo styles from independent labels.
              </p>
            </div>
          </div>
          <div className="border border-[#EAEAEC] p-4 bg-white flex items-start gap-2.5">
            <Truck className="h-4 w-4 text-[#FF3F6C] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] sm:text-xs font-bold uppercase text-[#282C3F]">Free Delivery</p>
              <p className="text-[11px] text-[#696B79] mt-0.5">
                Complimentary shipping above ₹1,499.
              </p>
            </div>
          </div>
          <div className="border border-[#EAEAEC] p-4 bg-white flex items-start gap-2.5">
            <RotateCcw className="h-4 w-4 text-[#FF3F6C] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] sm:text-xs font-bold uppercase text-[#282C3F]">15-Day Returns</p>
              <p className="text-[11px] text-[#696B79] mt-0.5">
                Hassle-free pickup &amp; size exchange.
              </p>
            </div>
          </div>
          <div className="border border-[#EAEAEC] p-4 bg-white flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[#FF3F6C] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] sm:text-xs font-bold uppercase text-[#282C3F]">Extra 10% Off</p>
              <p className="text-[11px] text-[#696B79] mt-0.5">
                Use code EDIT15 or NEWSEASON.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
