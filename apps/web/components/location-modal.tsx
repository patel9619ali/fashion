"use client"

import * as React from "react"
import { ChevronRight, Loader2, LocateFixed, MapPin, Search, X } from "lucide-react"
import { useStore } from "@/lib/store"

const POPULAR_CITIES = [
  { city: "Mumbai", area: "Andheri West", pincode: "400053" },
  { city: "Mumbai", area: "Goregaon West", pincode: "400104" },
  { city: "Bengaluru", area: "Indiranagar", pincode: "560038" },
  { city: "New Delhi", area: "Connaught Place", pincode: "110001" },
  { city: "Pune", area: "Koregaon Park", pincode: "411001" },
  { city: "Hyderabad", area: "Banjara Hills", pincode: "500034" },
  { city: "Chennai", area: "T. Nagar", pincode: "600017" },
  { city: "Kolkata", area: "Park Street", pincode: "700016" },
]

function cityFromPincode(pin: string): { city: string; area: string } {
  if (pin.startsWith("400")) return { city: "Mumbai", area: "Maharashtra" }
  if (pin.startsWith("110")) return { city: "New Delhi", area: "Delhi NCR" }
  if (pin.startsWith("560")) return { city: "Bengaluru", area: "Karnataka" }
  if (pin.startsWith("411")) return { city: "Pune", area: "Maharashtra" }
  if (pin.startsWith("500")) return { city: "Hyderabad", area: "Telangana" }
  if (pin.startsWith("600")) return { city: "Chennai", area: "Tamil Nadu" }
  if (pin.startsWith("700")) return { city: "Kolkata", area: "West Bengal" }
  if (pin.startsWith("380")) return { city: "Ahmedabad", area: "Gujarat" }
  return { city: "India", area: `PIN ${pin}` }
}

export function LocationModal() {
  const {
    isLocationModalOpen,
    setLocationModalOpen,
    deliveryLocation,
    setDeliveryLocation,
    showToast,
  } = useStore()

  const [mounted, setMounted] = React.useState(false)
  const [visible, setVisible] = React.useState(false)
  const [pincodeInput, setPincodeInput] = React.useState("")
  const [pincodeError, setPincodeError] = React.useState("")
  const [locating, setLocating] = React.useState(false)
  const [geoError, setGeoError] = React.useState("")
  const [showCitySearch, setShowCitySearch] = React.useState(false)
  const [cityQuery, setCityQuery] = React.useState("")

  React.useEffect(() => {
    if (isLocationModalOpen) {
      setMounted(true)
      setPincodeError("")
      setGeoError("")
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true))
      })
      return () => cancelAnimationFrame(frame)
    } else {
      setVisible(false)
      const timer = setTimeout(() => setMounted(false), 260)
      return () => clearTimeout(timer)
    }
  }, [isLocationModalOpen])

  React.useEffect(() => {
    if (!mounted) return
    const scrollY = window.scrollY
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    const prevBodyPosition = document.body.style.position
    const prevBodyTop = document.body.style.top
    const prevBodyWidth = document.body.style.width

    document.documentElement.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    document.body.style.position = "fixed"
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = "100%"

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLocationModalOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      document.body.style.position = prevBodyPosition
      document.body.style.top = prevBodyTop
      document.body.style.width = prevBodyWidth
      window.scrollTo(0, scrollY)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [mounted, setLocationModalOpen])

  async function handleGrantLocation() {
    setGeoError("")
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoError("Geolocation is not supported by your browser. Please enter your pincode below.")
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        let resolvedPincode = deliveryLocation.pincode || "400104"
        let resolvedCity = "Current Location"
        let resolvedArea = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`

        try {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 5000)
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=16&addressdetails=1`,
            { signal: controller.signal }
          )
          clearTimeout(timeoutId)
          if (res.ok) {
            const data = await res.json()
            const addr = data?.address ?? {}
            if (addr.postcode) {
              resolvedPincode = String(addr.postcode).replace(/\s+/g, "").slice(0, 6)
            }
            resolvedCity =
              addr.city || addr.town || addr.state_district || addr.state || "Current Location"
            resolvedArea = addr.suburb || addr.neighbourhood || addr.road || addr.county || ""
          }
        } catch {
          // Graceful fallback if offline or reverse-geocode fails
        }

        setDeliveryLocation({
          pincode: resolvedPincode,
          city: resolvedCity,
          area: resolvedArea,
          permissionStatus: "granted",
        })
        setLocating(false)
        showToast(`Delivery location updated to ${resolvedPincode} (${resolvedCity})`)
        setLocationModalOpen(false)
      },
      (err) => {
        setLocating(false)
        setDeliveryLocation({
          ...deliveryLocation,
          permissionStatus: "denied",
        })
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Location permission denied. Enable it in browser settings or enter pincode below.")
        } else {
          setGeoError("Unable to detect live location. Please enter your pincode below.")
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    )
  }

  function handleCheckPincode(e: React.FormEvent) {
    e.preventDefault()
    const clean = pincodeInput.trim()
    if (!/^\d{6}$/.test(clean)) {
      setPincodeError("Please enter a valid 6-digit pincode")
      return
    }
    const { city, area } = cityFromPincode(clean)
    setDeliveryLocation({
      ...deliveryLocation,
      pincode: clean,
      city,
      area,
    })
    setPincodeInput("")
    setPincodeError("")
    showToast(`Delivering to ${clean} (${city})`)
    setLocationModalOpen(false)
  }

  function handleSelectPreset(item: (typeof POPULAR_CITIES)[number]) {
    setDeliveryLocation({
      ...deliveryLocation,
      pincode: item.pincode,
      city: item.city,
      area: item.area,
    })
    showToast(`Delivering to ${item.pincode} (${item.city})`)
    setLocationModalOpen(false)
  }

  const filteredCities = POPULAR_CITIES.filter(
    (c) =>
      c.city.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.area.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.pincode.includes(cityQuery)
  )

  if (!mounted) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[1px] transition-opacity duration-250 touch-none ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onClick={() => setLocationModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Select Delivery Location"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] max-h-[85vh] overflow-y-auto overscroll-contain touch-pan-y ${
          visible ? "translate-y-0 sm:scale-100" : "translate-y-full sm:translate-y-4 sm:scale-95"
        }`}
      >
        {/* Top Pink Permission Banner (Myntra style) */}
        <div className="relative bg-gradient-to-b from-[#FFF1F5] to-[#FFF7F9] px-4 pt-5 pb-4 border-b border-[#FCE4EC]">
          <button
            type="button"
            onClick={() => setLocationModalOpen(false)}
            aria-label="Close location modal"
            className="absolute right-3 top-2.5 p-1 text-[#696B79] hover:text-[#282C3F]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-3 pr-4">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF3F6C]/10 text-[#FF3F6C]">
              <LocateFixed className="h-5 w-5" />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-[#282C3F]">
                {deliveryLocation.permissionStatus === "granted"
                  ? "Live location is active"
                  : "Location permission is off"}
              </h3>
              <p className="mt-0.5 text-[11px] leading-snug text-[#535766]">
                Granting location permission will ensure accurate address and hassle free delivery
              </p>
            </div>

            <button
              type="button"
              onClick={handleGrantLocation}
              disabled={locating}
              className="shrink-0 mt-1 flex items-center gap-1.5 rounded-md bg-[#FF3F6C] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#e63360] active:scale-95 transition-all disabled:opacity-60"
            >
              {locating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Wait</span>
                </>
              ) : deliveryLocation.permissionStatus === "granted" ? (
                "Refresh"
              ) : (
                "Grant"
              )}
            </button>
          </div>

          {geoError && (
            <p className="mt-2.5 text-[11px] font-medium text-[#E11D48] bg-white/80 rounded px-2.5 py-1.5 border border-[#FECDD3]">
              {geoError}
            </p>
          )}
        </div>

        {/* Select Delivery Location Section */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-[#282C3F]">Select Delivery Location</h4>
            <span className="text-[11px] text-[#696B79]">
              Current: <strong className="text-[#282C3F]">{deliveryLocation.pincode}</strong>
            </span>
          </div>

          <form onSubmit={handleCheckPincode}>
            <div className="flex items-center rounded-md border border-[#D4D5D9] focus-within:border-[#282C3F] bg-white px-3 py-2.5 transition-colors">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => {
                  setPincodeInput(e.target.value.replace(/\D/g, ""))
                  setPincodeError("")
                }}
                placeholder="Enter pincode"
                aria-label="Enter 6-digit pincode"
                className="w-full bg-transparent text-sm font-medium text-[#282C3F] placeholder:text-[#94969F] outline-none"
              />
              <button
                type="submit"
                className={`shrink-0 text-xs font-bold tracking-wide transition-colors ${
                  pincodeInput.length === 6
                    ? "text-[#FF3F6C]"
                    : "text-[#94969F] hover:text-[#282C3F]"
                }`}
              >
                Check Pincode
              </button>
            </div>
            {pincodeError && (
              <p className="mt-1.5 text-[11px] font-medium text-[#E11D48]">{pincodeError}</p>
            )}
          </form>

          <button
            type="button"
            onClick={() => setShowCitySearch((v) => !v)}
            className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#FF3F6C] hover:underline"
          >
            <MapPin className="h-4 w-4" />
            <span>Search location</span>
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                showCitySearch ? "rotate-90" : ""
              }`}
            />
          </button>

          {showCitySearch && (
            <div className="mt-3 pt-3 border-t border-[#EAEAEC]">
              <div className="flex items-center gap-2 rounded-md bg-[#F5F5F6] px-2.5 py-2 mb-2.5">
                <Search className="h-3.5 w-3.5 text-[#696B79]" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="Search city, area or pincode..."
                  className="w-full bg-transparent text-xs text-[#282C3F] outline-none placeholder:text-[#94969F]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto">
                {filteredCities.map((item) => (
                  <button
                    key={`${item.pincode}-${item.area}`}
                    type="button"
                    onClick={() => handleSelectPreset(item)}
                    className="flex flex-col items-start rounded-md border border-[#EAEAEC] px-2.5 py-2 text-left hover:border-[#FF3F6C] hover:bg-[#FFF0F4]/40 transition-colors"
                  >
                    <span className="text-xs font-bold text-[#282C3F]">{item.city}</span>
                    <span className="text-[10px] text-[#696B79] truncate w-full">
                      {item.area} · {item.pincode}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
