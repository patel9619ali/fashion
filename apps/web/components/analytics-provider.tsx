"use client"

import * as React from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { trackEcommerceEvent } from "@/lib/analytics"

export function AnalyticsProvider() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const lastTrackedUrlRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    const query = searchParams.toString()
    const currentUrl = query ? `${pathname}?${query}` : pathname

    // Deduplicate across React Strict Mode double-invocations and rerenders
    if (lastTrackedUrlRef.current === currentUrl) return
    lastTrackedUrlRef.current = currentUrl

    trackEcommerceEvent("page_view", {
      page_path: currentUrl,
      page_location: typeof window !== "undefined" ? window.location.href : currentUrl,
      page_title: typeof document !== "undefined" ? document.title : "THE EDIT",
    })
  }, [pathname, searchParams])

  return null
}
