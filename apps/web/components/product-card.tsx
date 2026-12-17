"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Heart, Plus, Star } from "lucide-react"
import { Product } from "@/lib/types"
import { formatINR } from "@/lib/format"
import { useStore } from "@/lib/store"
import { SafeImage } from "./safe-image"
import { mapProductToGa4Item, trackEcommerceEvent } from "@/lib/analytics"

interface ProductCardProps {
  product: Product
  compact?: boolean
  listName?: string
  index?: number
}

function formatCompactCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`
  }
  return String(count)
}

export function ProductCard({ product, compact = false, listName, index }: ProductCardProps) {
  const { isWishlisted, toggleWishlist, addToCart, setCartOpen, hydrated } = useStore()
  const [selectedColorIdx, setSelectedColorIdx] = React.useState(0)
  const [activeSlide, setActiveSlide] = React.useState(0)
  const [showSizePicker, setShowSizePicker] = React.useState(false)
  const [addedFeedback, setAddedFeedback] = React.useState(false)
  const [isHovered, setIsHovered] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)
  const carouselRef = React.useRef<HTMLDivElement>(null)
  const dragState = React.useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    didDrag: false,
  })

  const wishlisted = hydrated ? isWishlisted(product.id) : false
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0]

  const carouselImages = React.useMemo(() => {
    const colorSet = activeColor ? product.colorImages?.[activeColor.name] : undefined
    const base = colorSet && colorSet.length > 0 ? colorSet : product.images
    return base.slice(0, 4)
  }, [activeColor, product.colorImages, product.images])

  React.useEffect(() => {
    setActiveSlide(0)
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: "auto" })
    }
  }, [selectedColorIdx])

  function handleCarouselScroll() {
    const el = carouselRef.current
    if (!el || el.clientWidth === 0) return
    const idx = Math.round(el.scrollLeft / el.clientWidth)
    if (idx !== activeSlide && idx >= 0 && idx < carouselImages.length) {
      setActiveSlide(idx)
    }
  }

  function goToSlide(idx: number, e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    const el = carouselRef.current
    if (!el) return
    const clamped = Math.max(0, Math.min(idx, carouselImages.length - 1))
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" })
    setActiveSlide(clamped)
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return
    const el = carouselRef.current
    if (!el) return
    try {
      el.setPointerCapture(e.pointerId)
    } catch {}
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      didDrag: false,
    }
    setIsDragging(true)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragState.current.active) return
    const el = carouselRef.current
    if (!el) return
    const deltaX = e.clientX - dragState.current.startX
    if (Math.abs(deltaX) > 4) {
      dragState.current.didDrag = true
    }
    el.scrollLeft = dragState.current.scrollLeft - deltaX
  }

  function handlePointerEnd(e?: React.PointerEvent<HTMLDivElement>) {
    if (!dragState.current.active) return
    dragState.current.active = false
    setIsDragging(false)
    const el = carouselRef.current
    if (!el || el.clientWidth === 0) return
    if (e) {
      try {
        if (el.hasPointerCapture(e.pointerId)) {
          el.releasePointerCapture(e.pointerId)
        }
      } catch {}
    }
    const delta = el.scrollLeft - dragState.current.scrollLeft
    let targetSlide = activeSlide
    if (Math.abs(delta) > 30) {
      targetSlide = delta > 0 ? activeSlide + 1 : activeSlide - 1
    } else {
      targetSlide = Math.round(el.scrollLeft / el.clientWidth)
    }
    const clamped = Math.max(0, Math.min(targetSlide, carouselImages.length - 1))
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" })
    setActiveSlide(clamped)
    setTimeout(() => {
      dragState.current.didDrag = false
    }, 80)
  }

  function handleQuickSize(size: string, e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    addToCart(product, size, activeColor, 1)
    setShowSizePicker(false)
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 1200)
  }

  function handleMouseEnter() {
    if (typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches) {
      setIsHovered(true)
    }
  }

  function handleMouseLeave() {
    setIsHovered(false)
    setShowSizePicker(false)
  }

  function handleSelectItem() {
    const ga4Item = mapProductToGa4Item(product, {
      variant: activeColor?.name,
      index,
      listName,
    })
    trackEcommerceEvent("select_item", {
      items: [ga4Item],
      ...(listName ? { item_list_name: listName } : {}),
    })
  }

  const bestPrice = Math.max(249, Math.round((product.price * 0.85) / 10) * 10 - 1)
  const isCrazyDeal = product.discountPercent >= 30 || product.badge === "SALE"

  return (
    <article
      data-product-card={product.id}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group/card relative flex flex-col bg-white border border-[#F0F0F2] rounded-[4px] overflow-hidden hover:shadow-[0_6px_20px_rgba(40,44,63,0.08)] transition-shadow duration-200"
    >
      {/* Image Carousel Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F5F6]">
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className={`flex h-full w-full overflow-x-auto no-scrollbar select-none ${
            isDragging
              ? "snap-none scroll-auto cursor-grabbing"
              : "snap-x snap-mandatory scroll-smooth cursor-grab"
          }`}
        >
          {carouselImages.map((imgSrc, idx) => (
            <Link
              key={`${activeColor?.name ?? "default"}-${idx}`}
              href={`/product/${product.slug}`}
              draggable={false}
              onClick={(e) => {
                if (dragState.current.didDrag) {
                  e.preventDefault()
                  return
                }
                handleSelectItem()
              }}
              className="relative h-full w-full shrink-0 snap-center block"
            >
              <SafeImage
                src={imgSrc}
                alt={`${product.brandName} ${product.name} - ${activeColor?.name ?? "Default"} view ${idx + 1}`}
                draggable={false}
                className="h-full w-full object-cover pointer-events-none transition-transform duration-500 group-hover/card:scale-[1.02]"
              />
            </Link>
          ))}
        </div>

        {/* Desktop Carousel Arrows */}
        {carouselImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => goToSlide(activeSlide - 1, e)}
              aria-label="Previous product image"
              className={`hidden md:flex absolute left-1.5 top-1/2 -translate-y-1/2 h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#282C3F] shadow-sm transition-opacity duration-150 hover:bg-white ${
                isHovered && activeSlide > 0
                  ? "opacity-100 pointer-events-auto"
                  : "opacity-0 pointer-events-none"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => goToSlide(activeSlide + 1, e)}
              aria-label="Next product image"
              className={`hidden md:flex absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#282C3F] shadow-sm transition-opacity duration-150 hover:bg-white ${
                isHovered && activeSlide < carouselImages.length - 1
                  ? "opacity-100 pointer-events-auto"
                  : "opacity-0 pointer-events-none"
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Top-left Label */}
        {product.badge && (
          <span
            className={`pointer-events-none absolute left-0 top-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-white rounded-r-[2px] ${
              product.badge === "SALE"
                ? "bg-[#FF3F6C]"
                : product.badge === "NEW"
                  ? "bg-[#5B50D6]"
                  : "bg-[#FF905A]"
            }`}
          >
            {product.badge === "NEW" ? "Rising Star" : product.badge}
          </span>
        )}

        {/* Bottom-left Myntra-style Rating Pill (always visible) */}
        {!compact && (
          <div className="pointer-events-none absolute left-2 bottom-2 z-10 flex items-center gap-1 rounded-[2px] bg-white/95 backdrop-blur-xs px-1.5 py-0.5 text-[10px] font-bold text-[#282C3F] shadow-xs">
            <span>{product.rating.toFixed(1)}</span>
            <Star className="h-2.5 w-2.5 fill-[#14958F] text-[#14958F]" />
            <span className="text-[#D4D5D9]">|</span>
            <span className="font-semibold text-[#535766]">
              {formatCompactCount(product.reviewCount)}
            </span>
          </div>
        )}

        {/* Carousel Pagination Dots (always visible on mobile & desktop) */}
        {carouselImages.length > 1 && (
          <div className="absolute right-2 bottom-2 z-10 flex items-center gap-1 rounded-full bg-black/35 px-1.5 py-1 backdrop-blur-[2px]">
            {carouselImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => goToSlide(idx, e)}
                aria-label={`View image ${idx + 1} of ${carouselImages.length}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeSlide ? "w-3 bg-white" : "w-1.5 bg-white/55"
                }`}
              />
            ))}
          </div>
        )}

        {/* Desktop Quick Add / Size Selector (positioned above rating pill & dots so nothing is hidden) */}
        <div
          className={`hidden md:block absolute inset-x-2 bottom-9 z-10 transition-all duration-200 ${
            isHovered
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-1 pointer-events-none"
          }`}
        >
          {showSizePicker ? (
            <div className="bg-white/98 border border-[#EAEAEC] p-2 shadow-md">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#282C3F] mb-1.5 text-center">
                Select Size
              </p>
              <div className="flex flex-wrap justify-center gap-1">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => handleQuickSize(size, e)}
                    className="min-w-[30px] border border-[#D4D5D9] bg-white px-1.5 py-1 text-[10px] font-bold text-[#282C3F] hover:border-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white transition-colors"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                if (product.sizes.length === 1 && product.sizes[0]) {
                  handleQuickSize(product.sizes[0], e)
                  setCartOpen(true)
                } else {
                  setShowSizePicker(true)
                }
              }}
              className="flex w-full items-center justify-center gap-1.5 bg-[#FF3F6C] py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#e6345f] transition-colors shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              {addedFeedback ? "ADDED TO BAG" : "QUICK ADD"}
            </button>
          )}
        </div>
      </div>

      {/* Product Info (Myntra Mobile & Catalog Card Layout) */}
      <div className="px-2 pt-2 pb-2.5 sm:px-2.5 flex flex-col gap-0.5">
        {/* Brand Row + Wishlist Heart */}
        <div className="flex items-center justify-between gap-1.5">
          <Link
            href={`/product/${product.slug}`}
            onClick={handleSelectItem}
            className="text-[12px] sm:text-[13px] font-bold text-[#282C3F] truncate hover:text-[#FF3F6C] transition-colors"
          >
            {product.brandName}
          </Link>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              toggleWishlist(product.id, product.name)
            }}
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            className="shrink-0 p-0.5 text-[#282C3F] transition-transform duration-150 hover:scale-110 active:scale-90"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                wishlisted ? "fill-[#FF3F6C] text-[#FF3F6C]" : "stroke-[1.6] text-[#535766]"
              }`}
            />
          </button>
        </div>

        {/* Product Title */}
        <Link
          href={`/product/${product.slug}`}
          onClick={handleSelectItem}
          className="text-[11px] sm:text-xs text-[#535766] leading-snug line-clamp-1 hover:text-[#282C3F] transition-colors"
        >
          {product.name}
        </Link>

        {/* Crazy Deal Pill */}
        {isCrazyDeal && !compact && (
          <span className="mt-0.5 inline-block w-fit rounded-[2px] bg-[#FF3F6C] px-1.5 py-[1px] text-[9px] font-bold text-white">
            Crazy Deal
          </span>
        )}

        {/* Price Row (Myntra order: strikethrough MRP, bold price, orange % OFF) */}
        <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5 mt-0.5">
          {product.mrp > product.price && (
            <span className="text-[10px] sm:text-[11px] text-[#7E818C] line-through">
              {formatINR(product.mrp)}
            </span>
          )}
          <span className="text-xs sm:text-[13px] font-bold text-[#282C3F]">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <span className="text-[10px] sm:text-[11px] font-bold text-[#FF905A]">
              {product.discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Best Price Offer Line */}
        {!compact && product.price >= 799 && (
          <p className="text-[10px] font-bold text-[#03A685] truncate">
            Best Price {formatINR(bestPrice)} <span className="font-normal text-[#535766]">with 2 offers</span>
          </p>
        )}

        {/* Colour Swatches (switching colour updates the 3-4 image carousel) */}
        {product.colors.length > 0 && (
          <div className="mt-1 flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              {product.colors.slice(0, 4).map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setSelectedColorIdx(idx)
                  }}
                  title={color.name}
                  aria-label={`Select colour ${color.name}`}
                  className={`h-3 w-3 rounded-full border transition-transform ${
                    idx === selectedColorIdx
                      ? "border-[#FF3F6C] scale-110 ring-1 ring-[#FF3F6C] ring-offset-1"
                      : "border-[#D4D5D9]"
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
            {!compact && (
              <span className="text-[9px] text-[#696B79] truncate">
                {activeColor?.name}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
