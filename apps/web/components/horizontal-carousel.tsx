"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface HorizontalCarouselProps {
  children: React.ReactNode
  ariaLabel: string
  className?: string
}

export function HorizontalCarousel({
  children,
  ariaLabel,
  className = "",
}: HorizontalCarouselProps) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = React.useState(false)
  const [canScrollRight, setCanScrollRight] = React.useState(true)

  const updateScrollState = React.useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  React.useEffect(() => {
    updateScrollState()
    window.addEventListener("resize", updateScrollState)
    return () => window.removeEventListener("resize", updateScrollState)
  }, [updateScrollState, children])

  function scrollByDir(dir: -1 | 1) {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: "smooth" })
  }

  return (
    <div className="relative" role="region" aria-label={ariaLabel}>
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className={`flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth ${className}`}
      >
        {children}
      </div>

      {/* Desktop Previous Control */}
      <button
        type="button"
        onClick={() => scrollByDir(-1)}
        disabled={!canScrollLeft}
        aria-label={`Scroll ${ariaLabel} left`}
        className={`hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-white border border-[#EAEAEC] text-[#282C3F] shadow-md transition-opacity ${
          canScrollLeft
            ? "cursor-pointer opacity-95 hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Desktop Next Control */}
      <button
        type="button"
        onClick={() => scrollByDir(1)}
        disabled={!canScrollRight}
        aria-label={`Scroll ${ariaLabel} right`}
        className={`hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-white border border-[#EAEAEC] text-[#282C3F] shadow-md transition-opacity ${
          canScrollRight
            ? "cursor-pointer opacity-95 hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  )
}
