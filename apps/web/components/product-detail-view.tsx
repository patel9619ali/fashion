"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowLeft,
  Check,
  Heart,
  MapPin,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  ZoomIn,
} from "lucide-react"
import { Product } from "@/lib/types"
import { formatINR } from "@/lib/format"
import { useStore } from "@/lib/store"
import { useCatalog } from "@/lib/catalog-context"
import { ProductCard } from "./product-card"
import { SafeImage } from "./safe-image"
import { mapProductToGa4Item, trackEcommerceEvent } from "@/lib/analytics"

export function ProductDetailView({ product }: { product: Product }) {
  const router = useRouter()
  const { products: allProducts } = useCatalog()
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen, markProductViewed, totals, hydrated } = useStore()

  const trackedProductIdRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    markProductViewed(product.id)
    if (trackedProductIdRef.current !== product.id) {
      trackedProductIdRef.current = product.id
      const item = mapProductToGa4Item(product)
      trackEcommerceEvent("view_item", {
        items: [item],
        value: item.price,
      })
    }
  }, [product, markProductViewed])

  const [activeImageIdx, setActiveImageIdx] = React.useState(0)
  const [mobileGalleryIdx, setMobileGalleryIdx] = React.useState(0)
  const mobileGalleryRef = React.useRef<HTMLDivElement>(null)
  const [selectedColorIdx, setSelectedColorIdx] = React.useState(0)
  const [selectedSize, setSelectedSize] = React.useState<string | null>(
    product.sizes.length === 1 ? (product.sizes[0] ?? null) : null
  )
  const [sizeError, setSizeError] = React.useState(false)
  const [zoomed, setZoomed] = React.useState(false)
  const [sizeGuideOpen, setSizeGuideOpen] = React.useState(false)
  const [pincode, setPincode] = React.useState("")
  const [pincodeResult, setPincodeResult] = React.useState<string | null>(null)
  const [pincodeError, setPincodeError] = React.useState<string | null>(null)
  const [addedFeedback, setAddedFeedback] = React.useState(false)

  const wishlisted = hydrated ? isWishlisted(product.id) : false
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0]

  const relatedProducts = React.useMemo(() => {
    return allProducts.filter(
      (p) =>
        p.id !== product.id &&
        (p.category === product.category || p.brandId === product.brandId)
    ).slice(0, 4)
  }, [product, allProducts])

  const completeTheLook = React.useMemo(() => {
    return allProducts.filter(
      (p) =>
        p.id !== product.id &&
        p.category !== product.category &&
        (p.gender === product.gender || p.gender === "unisex")
    ).slice(0, 4)
  }, [product, allProducts])

  function handleAddToBag(openDrawer = true) {
    if (!selectedSize) {
      setSizeError(true)
      return
    }
    setSizeError(false)
    addToCart(product, selectedSize, activeColor, 1)
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 1500)
    if (openDrawer) setCartOpen(true)
  }

  function handleBuyNow() {
    if (!selectedSize) {
      setSizeError(true)
      return
    }
    setSizeError(false)
    addToCart(product, selectedSize, activeColor, 1)
    router.push("/checkout")
  }

  function handleCheckPincode(e: React.FormEvent) {
    e.preventDefault()
    const clean = pincode.trim()
    if (!/^\d{6}$/.test(clean)) {
      setPincodeError("Please enter a valid 6-digit Indian pincode.")
      setPincodeResult(null)
      return
    }
    setPincodeError(null)
    const metroPrefixes = ["400", "110", "560", "500", "600", "700", "411"]
    const isMetro = metroPrefixes.some((pre) => clean.startsWith(pre))
    setPincodeResult(
      isMetro
        ? `Express delivery to ${clean} by 2–3 business days · Cash on Delivery available`
        : `Standard delivery to ${clean} in 4–5 business days · Cash on Delivery available`
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] px-0 sm:px-6 lg:px-10 py-0 sm:py-8 pb-24 md:pb-16 bg-white">
      {/* Mobile Compact Top Action Bar */}
      <div className="md:hidden flex items-center justify-between px-3 py-2.5 border-b border-[#EAEAEC] bg-white">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#282C3F] py-1 px-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="p-1.5 text-[#282C3F]"
          >
            <Heart className={`h-5 w-5 ${wishlisted ? "fill-[#FF3F6C] text-[#FF3F6C]" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open bag"
            className="relative p-1.5 text-[#282C3F]"
          >
            <ShoppingBag className="h-5 w-5" />
            {hydrated && totals.itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[9px] font-bold text-white">
                {totals.itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Breadcrumb */}
      <nav aria-label="Breadcrumb" className="hidden md:flex mb-6 items-center gap-2 text-[11px] text-[#696B79] overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href={`/${product.gender === "unisex" ? "new-arrivals" : product.gender}`} className="hover:text-foreground capitalize">
          {product.gender}
        </Link>
        <span>/</span>
        <Link href={`/category/${product.category}`} className="hover:text-foreground">
          {product.categoryLabel}
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate">{product.name}</span>
      </nav>

      {/* Top Grid: Gallery + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-7">
          {/* Desktop Gallery */}
          <div className="hidden md:grid grid-cols-12 gap-4">
            <div className="col-span-2 flex flex-col gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[3/4] overflow-hidden border transition-all ${
                    activeImageIdx === idx
                      ? "border-foreground ring-1 ring-foreground"
                      : "border-border opacity-75 hover:opacity-100"
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="col-span-10 relative aspect-[3/4] overflow-hidden bg-secondary group">
              <SafeImage
                src={product.images[activeImageIdx] ?? product.images[0] ?? ""}
                alt={product.name}
                loading="eager"
                onClick={() => setZoomed((z) => !z)}
                className={`h-full w-full object-cover transition-transform duration-500 cursor-zoom-in ${
                  zoomed ? "scale-125 cursor-zoom-out" : "group-hover:scale-[1.02]"
                }`}
              />
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label="Toggle image zoom"
                className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-background/90 backdrop-blur-xs border border-border px-3 py-1.5 text-[11px] uppercase tracking-wider"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                {zoomed ? "Reset" : "Zoom"}
              </button>
            </div>
          </div>

          {/* Mobile Full-Width Swipeable Gallery */}
          <div className="md:hidden relative">
            <div
              ref={mobileGalleryRef}
              onScroll={() => {
                const el = mobileGalleryRef.current
                if (!el || el.clientWidth === 0) return
                setMobileGalleryIdx(Math.round(el.scrollLeft / el.clientWidth))
              }}
              className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
            >
              {product.images.map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="w-full shrink-0 snap-center aspect-[3/4] overflow-hidden bg-[#F5F5F6]"
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    loading={idx === 0 ? "eager" : "lazy"}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
            <span className="absolute right-3 bottom-9 bg-black/60 text-white px-2 py-0.5 text-[10px] font-bold rounded-full">
              {mobileGalleryIdx + 1} / {product.images.length}
            </span>
            <div className="py-2.5 flex justify-center gap-1.5 bg-white">
              {product.images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  onClick={() => {
                    mobileGalleryRef.current?.scrollTo({
                      left: idx * (mobileGalleryRef.current?.clientWidth ?? 0),
                      behavior: "smooth",
                    })
                  }}
                  className="p-1"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      idx === mobileGalleryIdx ? "w-5 bg-[#FF3F6C]" : "w-1.5 bg-[#D4D5D9]"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Product Information & Purchase Controls */}
        <div className="lg:col-span-5 space-y-6 px-4 sm:px-0">
          <div className="border-b border-border pb-5">
            <Link
              href={`/brands/${product.brandId}`}
              className="text-[11px] uppercase tracking-[0.18em] text-accent font-semibold hover:underline"
            >
              {product.brandName}
            </Link>
            <h1 className="font-heading text-2xl sm:text-3xl font-medium mt-1.5 leading-snug">
              {product.name}
            </h1>

            <div className="mt-2.5 flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 border border-border bg-secondary px-2 py-0.5 font-medium">
                <Star className="h-3 w-3 fill-foreground text-foreground" />
                {product.rating.toFixed(1)}
              </span>
              <span className="text-muted-foreground">
                {product.reviewCount} verified ratings
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-semibold">{formatINR(product.price)}</span>
              {product.mrp > product.price && (
                <>
                  <span className="text-sm text-muted-foreground line-through">
                    MRP {formatINR(product.mrp)}
                  </span>
                  <span className="text-xs font-semibold text-terracotta">
                    ({product.discountPercent}% OFF)
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Inclusive of all taxes
            </p>
          </div>

          {/* Colour Selector */}
          <div>
            <p className="text-xs font-medium mb-2.5">
              Colour: <span className="text-muted-foreground">{activeColor?.name}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={`Select colour ${color.name}`}
                  className={`flex items-center gap-2 border px-3 py-1.5 text-xs transition-colors ${
                    selectedColorIdx === idx
                      ? "border-foreground bg-secondary font-medium"
                      : "border-border hover:border-foreground"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-border"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs font-medium">
                Select Size{" "}
                {sizeError && (
                  <span className="text-destructive ml-2 font-normal">
                    — Please select a size
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-xs underline underline-offset-4 text-muted-foreground hover:text-foreground"
              >
                <Ruler className="h-3.5 w-3.5" /> Size Guide
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size)
                      setSizeError(false)
                    }}
                    className={`min-w-[52px] border px-3.5 py-2.5 text-xs font-bold transition-colors ${
                      active
                        ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                        : "border-[#D4D5D9] bg-white text-[#282C3F] hover:border-[#282C3F]"
                    }`}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Purchase Actions */}
          <div className="space-y-2.5 pt-1">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => handleAddToBag(true)}
                className="flex-1 flex items-center justify-center gap-2 bg-[#FF3F6C] text-white py-3.5 text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#e6345f] transition-colors"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" /> Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" /> Add to Bag
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className="flex items-center justify-center border border-foreground px-4 hover:bg-secondary transition-colors"
              >
                <Heart
                  className={`h-4 w-4 ${
                    wishlisted ? "fill-terracotta text-terracotta" : ""
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full border border-[#282C3F] bg-white text-[#282C3F] py-3 text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#F5F5F6] transition-colors"
            >
              Buy Now
            </button>
          </div>

          {/* Quick Fit & Fabric Badges */}
          <div className="grid grid-cols-2 gap-3 border-y border-border py-4 text-xs">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                Fit
              </span>
              <span className="font-medium">{product.fit} Fit</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                Material
              </span>
              <span className="font-medium">{product.fabric}</span>
            </div>
          </div>

          {/* Pincode Checker */}
          <div className="border border-border bg-card p-4 space-y-2.5">
            <p className="text-xs font-medium flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent" /> Delivery &amp; Pincode Check
            </p>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                id="pdp-pincode"
                name="pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode (e.g. 400050)"
                aria-label="Enter delivery pincode"
                className="flex-1 border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
              />
              <button
                type="submit"
                className="border border-foreground px-4 py-2 text-[11px] uppercase tracking-wider font-medium hover:bg-foreground hover:text-background transition-colors"
              >
                Check
              </button>
            </form>
            {pincodeError && <p className="text-[11px] text-destructive">{pincodeError}</p>}
            {pincodeResult && <p className="text-[11px] text-accent font-medium">{pincodeResult}</p>}

            <div className="pt-2 space-y-1.5 text-[11px] text-muted-foreground">
              <p className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 shrink-0" /> Free express delivery above ₹1,999
              </p>
              <p className="flex items-center gap-2">
                <RotateCcw className="h-3.5 w-3.5 shrink-0" /> 15-day hassle-free returns &amp; size exchanges
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" /> 100% authentic studio piece
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details, Specifications & Care */}
      <section className="mt-10 sm:mt-14 border-t border-[#EAEAEC] pt-8 sm:pt-10 px-4 sm:px-0 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-heading text-2xl font-medium">About the Piece</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {product.description}
          </p>
          <div className="pt-2">
            <h3 className="text-xs uppercase tracking-[0.14em] font-semibold mb-2">
              Garment Care
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
              {product.care.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="font-heading text-2xl font-medium mb-4">Specifications</h2>
          <dl className="divide-y divide-border border-y border-border">
            {Object.entries(product.specifications).map(([key, val]) => (
              <div key={key} className="grid grid-cols-3 py-3 text-xs">
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="col-span-2 font-medium">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Customer Reviews & Fit Feedback */}
      <section className="mt-10 sm:mt-14 border-t border-[#EAEAEC] pt-8 sm:pt-10 px-4 sm:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-heading text-2xl font-medium">Customer Reviews</h2>
            <div className="flex items-baseline gap-3">
              <span className="font-heading text-4xl font-medium">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-xs text-muted-foreground">
                out of 5 ({product.reviewCount} reviews)
              </span>
            </div>

            <div className="border border-border bg-card p-4 space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold">
                Fit Feedback
              </p>
              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span>Runs Small</span>
                  <span className="text-muted-foreground">8%</span>
                </div>
                <div className="h-1.5 bg-secondary">
                  <div className="h-full bg-foreground w-[8%]" />
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">True to Size</span>
                  <span className="text-accent font-medium">82%</span>
                </div>
                <div className="h-1.5 bg-secondary">
                  <div className="h-full bg-accent w-[82%]" />
                </div>
                <div className="flex justify-between">
                  <span>Runs Large</span>
                  <span className="text-muted-foreground">10%</span>
                </div>
                <div className="h-1.5 bg-secondary">
                  <div className="h-full bg-foreground w-[10%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5">
            {(product.reviews ?? []).map((rev) => (
              <div key={rev.id} className="border border-border bg-card p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 bg-foreground text-background px-2 py-0.5 text-[10px] font-medium">
                      {rev.rating} ★
                    </span>
                    <span className="text-sm font-medium">{rev.title}</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground">{rev.date}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{rev.comment}</p>
                {rev.images && rev.images.length > 0 && (
                  <div className="flex gap-2 pt-1">
                    {rev.images.map((img, i) => (
                      <div key={i} className="h-16 w-14 overflow-hidden bg-secondary border border-border">
                        <SafeImage
                          src={img}
                          alt={`Customer photo by ${rev.author}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-[11px] text-muted-foreground pt-1">
                  {rev.author} ({rev.city}) · Size {rev.sizePurchased} ·{" "}
                  <span className="text-accent">{rev.fitFeedback}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-10 sm:mt-14 border-t border-[#EAEAEC] pt-8 sm:pt-10 px-4 sm:px-0">
          <h2 className="font-heading text-2xl font-medium mb-6">Related Pieces</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Complete the Look */}
      {completeTheLook.length > 0 && (
        <section className="mt-10 sm:mt-14 border-t border-[#EAEAEC] pt-8 sm:pt-10 px-4 sm:px-0">
          <h2 className="font-heading text-2xl font-medium mb-6">Complete the Look</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {completeTheLook.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Purchase Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#EAEAEC] bg-white px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-4px_14px_rgba(40,44,63,0.08)] flex items-center justify-between gap-2 md:hidden">
        <div className="min-w-0 pr-1">
          <p className="text-sm font-extrabold text-[#282C3F]">{formatINR(product.price)}</p>
          <p className={`text-[10px] truncate ${sizeError ? "text-[#FF3F6C] font-bold" : "text-[#696B79]"}`}>
            {selectedSize ? `Size: ${selectedSize}` : "Select size"}
          </p>
        </div>
        <button
          type="button"
          onClick={handleBuyNow}
          className="border border-[#282C3F] bg-white text-[#282C3F] px-3.5 py-3 text-[11px] font-bold uppercase tracking-wider shrink-0"
        >
          Buy Now
        </button>
        <button
          type="button"
          onClick={() => handleAddToBag(true)}
          className="flex-1 bg-[#FF3F6C] text-white py-3 text-[11px] font-bold uppercase tracking-wider"
        >
          {addedFeedback ? "Added ✓" : "Add to Bag"}
        </button>
      </div>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-xs p-4"
            onClick={() => setSizeGuideOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-background border border-border p-6 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                <h3 className="font-heading text-xl font-medium">Size Guide (India / UK)</h3>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                Garment measurements in inches. If you prefer a more relaxed drape, consider sizing up.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border border-border">
                  <thead className="bg-secondary">
                    <tr>
                      <th className="p-2.5 border-b border-border">Size</th>
                      <th className="p-2.5 border-b border-border">Chest (in)</th>
                      <th className="p-2.5 border-b border-border">Waist (in)</th>
                      <th className="p-2.5 border-b border-border">Length (in)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="p-2.5 font-medium">XS</td>
                      <td className="p-2.5">36</td>
                      <td className="p-2.5">28</td>
                      <td className="p-2.5">26.5</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">S</td>
                      <td className="p-2.5">38</td>
                      <td className="p-2.5">30</td>
                      <td className="p-2.5">27.5</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">M</td>
                      <td className="p-2.5">40</td>
                      <td className="p-2.5">32</td>
                      <td className="p-2.5">28.5</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">L</td>
                      <td className="p-2.5">42</td>
                      <td className="p-2.5">34</td>
                      <td className="p-2.5">29.5</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">XL</td>
                      <td className="p-2.5">44</td>
                      <td className="p-2.5">36</td>
                      <td className="p-2.5">30.5</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
