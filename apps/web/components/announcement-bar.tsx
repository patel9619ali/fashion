"use client"

import * as React from "react"
import Link from "next/link"
import { Sparkles, X } from "lucide-react"

export function AnnouncementBar() {
  const [dismissed, setDismissed] = React.useState(false)

  if (dismissed) return null

  return (
    <div className="relative bg-[#111111] text-white">
      <div className="mx-auto flex max-w-[1440px] items-center justify-center px-10 py-2 text-center text-[11px] font-semibold tracking-[0.06em]">
        <div className="flex items-center gap-2 sm:gap-4 truncate">
          <span className="inline-flex items-center gap-1 text-[#FF905A]">
            <Sparkles className="h-3 w-3 shrink-0" />
            EXTRA 10% OFF ON FIRST ORDER
          </span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span className="hidden sm:inline">FREE SHIPPING ABOVE ₹1,499</span>
          <span className="hidden md:inline text-white/30">|</span>
          <Link
            href="/new-arrivals"
            className="hidden md:inline text-[#FF3F6C] hover:underline underline-offset-4"
          >
            NEW SEASON COLLECTIONS →
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
