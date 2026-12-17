"use client"

import * as React from "react"
import { ShieldCheck, X } from "lucide-react"
import { getSavedConsent, updateConsentPreferences } from "@/lib/analytics"

export const OPEN_CONSENT_EVENT = "the-edit-open-consent"

export function ConsentBanner() {
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    const saved = getSavedConsent()
    if (!saved) {
      setVisible(true)
    }

    function handleOpen() {
      setVisible(true)
    }
    window.addEventListener(OPEN_CONSENT_EVENT, handleOpen)
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, handleOpen)
  }, [])

  function handleAcceptAll() {
    updateConsentPreferences({
      analytics_storage: "granted",
      ad_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted",
    })
    setVisible(false)
  }

  function handleEssentialOnly() {
    updateConsentPreferences({
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    })
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label="Privacy and cookie preferences"
      className="fixed bottom-16 md:bottom-4 left-3 right-3 md:left-auto md:right-4 md:max-w-md z-50 border border-[#EAEAEC] bg-white p-4 shadow-[0_12px_32px_rgba(40,44,63,0.16)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#03A685] shrink-0" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#282C3F]">
            Privacy &amp; Demo Notice
          </p>
        </div>
        <button
          type="button"
          onClick={handleEssentialOnly}
          aria-label="Dismiss and keep essential cookies only"
          className="p-0.5 text-[#696B79] hover:text-[#282C3F]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-[#535766]">
        THE EDIT is a demo storefront (no real payments or orders). We use cookies via Google Tag
        Manager for anonymous analytics (GA4) and ad measurement (Meta Pixel) without collecting
        personal payment or contact data.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleAcceptAll}
          className="flex-1 bg-[#FF3F6C] text-white px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider hover:bg-[#e6345f] transition-colors"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={handleEssentialOnly}
          className="flex-1 border border-[#D4D5D9] bg-white text-[#282C3F] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider hover:border-[#282C3F] transition-colors"
        >
          Essential Only
        </button>
      </div>
    </div>
  )
}
