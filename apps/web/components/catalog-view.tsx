"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowUpDown, Check, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react"
import { CategorySlug, Gender, Product, SortOption } from "@/lib/types"
import { useCatalog } from "@/lib/catalog-context"
import { formatINR } from "@/lib/format"
import { ProductCard } from "./product-card"
import { mapProductToGa4Item, trackEcommerceEvent } from "@/lib/analytics"

interface CatalogViewProps {
  title: string
  description: string
  breadcrumb: { label: string; href?: string }[]
  presetGender?: Gender
  presetCategory?: CategorySlug
  presetBrandId?: string
  presetSaleOnly?: boolean
  presetNewOnly?: boolean
  initialQuery?: string
}

const SORT_LABELS: { value: SortOption; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "newest", label: "What's New" },
  { value: "popularity", label: "Popularity" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "discount", label: "Better Discount" },
  { value: "rating", label: "Customer Rating" },
]

const PRICE_BUCKETS = [
  { label: "Under ₹1,000", min: 0, max: 1000 },
  { label: "₹1,000 – ₹2,000", min: 1000, max: 2000 },
  { label: "₹2,000 – ₹3,500", min: 2000, max: 3500 },
  { label: "Above ₹3,500", min: 3500, max: 50000 },
]

const SIZES_LIST = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "28",
  "30",
  "32",
  "34",
  "UK 7",
  "UK 8",
  "UK 9",
  "One Size",
]
const FITS_LIST: Product["fit"][] = ["Relaxed", "Regular", "Slim", "Oversized", "Tailored"]

type FilterTabKey =
  | "gender"
  | "category"
  | "brand"
  | "price"
  | "discount"
  | "size"
  | "color"
  | "fit"
  | "fabric"
  | "rating"

export function CatalogView({
  title,
  description,
  breadcrumb,
  presetGender,
  presetCategory,
  presetBrandId,
  presetSaleOnly,
  presetNewOnly,
  initialQuery,
}: CatalogViewProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { products: allProducts, brands: allBrands, categories: allCategories } = useCatalog()

  const [selectedGenders, setSelectedGenders] = React.useState<string[]>(() => {
    const g = searchParams.get("gender")
    return g ? g.split(",").filter(Boolean) : []
  })
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>(() => {
    const c = searchParams.get("category")
    return c ? c.split(",").filter(Boolean) : []
  })
  const [selectedBrands, setSelectedBrands] = React.useState<string[]>(() => {
    const b = searchParams.get("brand")
    return b ? b.split(",").filter(Boolean) : []
  })
  const [selectedSizes, setSelectedSizes] = React.useState<string[]>(() => {
    const s = searchParams.get("size")
    return s ? s.split(",").filter(Boolean) : []
  })
  const [selectedColors, setSelectedColors] = React.useState<string[]>(() => {
    const col = searchParams.get("color")
    return col ? col.split(",").filter(Boolean) : []
  })
  const [selectedFits, setSelectedFits] = React.useState<string[]>(() => {
    const f = searchParams.get("fit")
    return f ? f.split(",").filter(Boolean) : []
  })
  const [selectedFabrics, setSelectedFabrics] = React.useState<string[]>(() => {
    const fab = searchParams.get("fabric")
    return fab ? fab.split(",").filter(Boolean) : []
  })
  const [selectedCollection, setSelectedCollection] = React.useState<string>(
    () => searchParams.get("collection") ?? ""
  )
  const [priceBucketIdx, setPriceBucketIdx] = React.useState<number | null>(() => {
    const p = searchParams.get("price")
    return p !== null && !Number.isNaN(Number(p)) ? Number(p) : null
  })
  const [maxPriceSlider, setMaxPriceSlider] = React.useState<number>(() => {
    const mp = searchParams.get("maxPrice")
    return mp ? Number(mp) : 7000
  })
  const [minRating, setMinRating] = React.useState<number>(() => {
    const r = searchParams.get("rating")
    return r ? Number(r) : 0
  })
  const [minDiscount, setMinDiscount] = React.useState<number>(() => {
    const d = searchParams.get("discount")
    return d ? Number(d) : 0
  })
  const [sortBy, setSortBy] = React.useState<SortOption>(
    () => (searchParams.get("sort") as SortOption) || "recommended"
  )

  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false)
  const [mobileFilterTab, setMobileFilterTab] = React.useState<FilterTabKey>(
    presetCategory ? "brand" : "category"
  )
  const [brandSearch, setBrandSearch] = React.useState("")
  const [mobileSortOpen, setMobileSortOpen] = React.useState(false)
  const lastTrackedSearchRef = React.useRef<string | null>(null)
  const lastTrackedListRef = React.useRef<string | null>(null)

  // Lock body scroll when mobile filter/sort sheet is open
  React.useEffect(() => {
    if (mobileFilterOpen || mobileSortOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileFilterOpen, mobileSortOpen])

  // Sync URL query params cleanly
  React.useEffect(() => {
    const params = new URLSearchParams()
    if (initialQuery) params.set("q", initialQuery)
    if (selectedGenders.length) params.set("gender", selectedGenders.join(","))
    if (selectedCategories.length) params.set("category", selectedCategories.join(","))
    if (selectedBrands.length) params.set("brand", selectedBrands.join(","))
    if (selectedSizes.length) params.set("size", selectedSizes.join(","))
    if (selectedColors.length) params.set("color", selectedColors.join(","))
    if (selectedFits.length) params.set("fit", selectedFits.join(","))
    if (selectedFabrics.length) params.set("fabric", selectedFabrics.join(","))
    if (selectedCollection) params.set("collection", selectedCollection)
    if (priceBucketIdx !== null) params.set("price", String(priceBucketIdx))
    if (maxPriceSlider < 7000) params.set("maxPrice", String(maxPriceSlider))
    if (minRating > 0) params.set("rating", String(minRating))
    if (minDiscount > 0) params.set("discount", String(minDiscount))
    if (sortBy !== "recommended") params.set("sort", sortBy)

    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [
    selectedGenders,
    selectedCategories,
    selectedBrands,
    selectedSizes,
    selectedColors,
    selectedFits,
    selectedFabrics,
    selectedCollection,
    priceBucketIdx,
    maxPriceSlider,
    minRating,
    minDiscount,
    sortBy,
    pathname,
    router,
    initialQuery,
  ])

  const baseProducts = React.useMemo(() => {
    return allProducts.filter((p) => {
      if (presetGender) {
        if (presetGender === "kids") {
          if (p.gender !== "kids") return false
        } else if (p.gender !== presetGender && p.gender !== "unisex") {
          return false
        }
      }
      if (presetCategory && p.category !== presetCategory) return false
      if (presetBrandId && p.brandId !== presetBrandId) return false
      if (presetSaleOnly && p.discountPercent < 25) return false
      if (presetNewOnly && !p.isNewArrival) return false
      if (initialQuery) {
        const q = initialQuery.trim().toLowerCase()
        const haystack =
          `${p.name} ${p.brandName} ${p.categoryLabel} ${p.fabric} ${p.tags.join(" ")} ${p.gender}`.toLowerCase()
        if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false
      }
      return true
    })
  }, [presetGender, presetCategory, presetBrandId, presetSaleOnly, presetNewOnly, initialQuery])

  const availableColors = React.useMemo(() => {
    const map = new Map<string, string>()
    baseProducts.forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)))
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }))
  }, [baseProducts])

  const availableFabrics = React.useMemo(() => {
    const set = new Set<string>()
    baseProducts.forEach((p) => {
      if (p.fabric.toLowerCase().includes("linen")) set.add("Linen")
      if (p.fabric.toLowerCase().includes("cotton")) set.add("Cotton")
      if (p.fabric.toLowerCase().includes("denim")) set.add("Denim")
      if (p.fabric.toLowerCase().includes("leather") || p.fabric.toLowerCase().includes("suede"))
        set.add("Leather & Suede")
      if (p.fabric.toLowerCase().includes("satin") || p.fabric.toLowerCase().includes("viscose"))
        set.add("Satin & Tencel")
    })
    return Array.from(set)
  }, [baseProducts])

  const filteredProducts = React.useMemo(() => {
    const list = baseProducts.filter((p) => {
      if (selectedGenders.length > 0 && !selectedGenders.includes(p.gender)) return false
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) return false
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brandId)) return false
      if (selectedSizes.length > 0 && !selectedSizes.some((s) => p.sizes.includes(s))) return false
      if (selectedColors.length > 0 && !p.colors.some((c) => selectedColors.includes(c.name)))
        return false
      if (selectedFits.length > 0 && !selectedFits.includes(p.fit)) return false
      if (
        selectedFabrics.length > 0 &&
        !selectedFabrics.some((fab) => {
          const f = p.fabric.toLowerCase()
          if (fab === "Leather & Suede") return f.includes("leather") || f.includes("suede")
          if (fab === "Satin & Tencel")
            return f.includes("satin") || f.includes("viscose") || f.includes("tencel")
          return f.includes(fab.toLowerCase())
        })
      )
        return false
      if (selectedCollection && !p.collections.includes(selectedCollection)) return false
      if (priceBucketIdx !== null) {
        const bucket = PRICE_BUCKETS[priceBucketIdx]
        if (bucket && (p.price < bucket.min || p.price > bucket.max)) return false
      }
      if (p.price > maxPriceSlider) return false
      if (minRating > 0 && p.rating < minRating) return false
      if (minDiscount > 0 && p.discountPercent < minDiscount) return false
      return true
    })

    const sorted = [...list]
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price)
        break
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price)
        break
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating)
        break
      case "discount":
        sorted.sort((a, b) => b.discountPercent - a.discountPercent)
        break
      case "popularity":
        sorted.sort((a, b) => b.reviewCount - a.reviewCount)
        break
      case "newest":
        sorted.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)))
        break
      default:
        break
    }
    return sorted
  }, [
    baseProducts,
    selectedGenders,
    selectedCategories,
    selectedBrands,
    selectedSizes,
    selectedColors,
    selectedFits,
    selectedFabrics,
    selectedCollection,
    priceBucketIdx,
    maxPriceSlider,
    minRating,
    minDiscount,
    sortBy,
  ])

  React.useEffect(() => {
    const q = initialQuery?.trim()
    if (!q || lastTrackedSearchRef.current === q) return
    lastTrackedSearchRef.current = q
    trackEcommerceEvent("search", { search_term: q })
  }, [initialQuery])

  React.useEffect(() => {
    if (filteredProducts.length === 0) return
    const listIds = filteredProducts.slice(0, 20).map((p) => p.id).join(",")
    const signature = `${title}::${listIds}`
    if (lastTrackedListRef.current === signature) return
    lastTrackedListRef.current = signature

    const items = filteredProducts.slice(0, 20).map((p, idx) =>
      mapProductToGa4Item(p, { index: idx, listName: title })
    )
    trackEcommerceEvent("view_item_list", {
      item_list_name: title,
      items,
    })
  }, [filteredProducts, title])

  function toggleValue(
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    val: string
  ) {
    setList((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]))
  }

  function clearAllFilters() {
    setSelectedGenders([])
    setSelectedCategories([])
    setSelectedBrands([])
    setSelectedSizes([])
    setSelectedColors([])
    setSelectedFits([])
    setSelectedFabrics([])
    setSelectedCollection("")
    setPriceBucketIdx(null)
    setMaxPriceSlider(7000)
    setMinRating(0)
    setMinDiscount(0)
  }

  const activeChips: { label: string; onClear: () => void }[] = []
  selectedGenders.forEach((g) =>
    activeChips.push({
      label: g.toUpperCase(),
      onClear: () => toggleValue(selectedGenders, setSelectedGenders, g),
    })
  )
  selectedCategories.forEach((c) => {
    const tile = allCategories.find((t) => t.slug === c)
    activeChips.push({
      label: tile?.label ?? c,
      onClear: () => toggleValue(selectedCategories, setSelectedCategories, c),
    })
  })
  selectedBrands.forEach((b) => {
    const brand = allBrands.find((br) => br.id === b)
    activeChips.push({
      label: brand?.name ?? b,
      onClear: () => toggleValue(selectedBrands, setSelectedBrands, b),
    })
  })
  selectedSizes.forEach((s) =>
    activeChips.push({
      label: `Size: ${s}`,
      onClear: () => toggleValue(selectedSizes, setSelectedSizes, s),
    })
  )
  selectedColors.forEach((c) =>
    activeChips.push({
      label: c,
      onClear: () => toggleValue(selectedColors, setSelectedColors, c),
    })
  )
  selectedFits.forEach((f) =>
    activeChips.push({
      label: `${f} Fit`,
      onClear: () => toggleValue(selectedFits, setSelectedFits, f),
    })
  )
  selectedFabrics.forEach((fab) =>
    activeChips.push({
      label: fab,
      onClear: () => toggleValue(selectedFabrics, setSelectedFabrics, fab),
    })
  )
  if (selectedCollection) {
    activeChips.push({
      label: `Edit: ${selectedCollection.replace(/-/g, " ")}`,
      onClear: () => setSelectedCollection(""),
    })
  }
  if (priceBucketIdx !== null && PRICE_BUCKETS[priceBucketIdx]) {
    activeChips.push({
      label: PRICE_BUCKETS[priceBucketIdx]!.label,
      onClear: () => setPriceBucketIdx(null),
    })
  }
  if (maxPriceSlider < 7000) {
    activeChips.push({
      label: `Up to ${formatINR(maxPriceSlider)}`,
      onClear: () => setMaxPriceSlider(7000),
    })
  }
  if (minRating > 0) {
    activeChips.push({
      label: `${minRating}★ & above`,
      onClear: () => setMinRating(0),
    })
  }
  if (minDiscount > 0) {
    activeChips.push({
      label: `${minDiscount}%+ Off`,
      onClear: () => setMinDiscount(0),
    })
  }

  const filteredBrandsForSearch = allBrands.filter((b) =>
    b.name.toLowerCase().includes(brandSearch.trim().toLowerCase())
  )

  const mobileFilterTabs: { key: FilterTabKey; label: string; count: number; hide?: boolean }[] = [
    { key: "gender", label: "Gender", count: selectedGenders.length, hide: Boolean(presetGender) },
    { key: "category", label: "Category", count: selectedCategories.length, hide: Boolean(presetCategory) },
    { key: "brand", label: "Brand", count: selectedBrands.length, hide: Boolean(presetBrandId) },
    { key: "price", label: "Price", count: (priceBucketIdx !== null ? 1 : 0) + (maxPriceSlider < 7000 ? 1 : 0) },
    { key: "size", label: "Size", count: selectedSizes.length },
    { key: "color", label: "Colour", count: selectedColors.length },
    { key: "discount", label: "Discount", count: minDiscount > 0 ? 1 : 0 },
    { key: "fit", label: "Fit", count: selectedFits.length },
    { key: "fabric", label: "Fabric", count: selectedFabrics.length },
    { key: "rating", label: "Rating", count: minRating > 0 ? 1 : 0 },
  ]

  function openMobileFilterAt(tab: FilterTabKey) {
    setMobileFilterTab(tab)
    setMobileFilterOpen(true)
  }

  const DesktopFilterPanel = (
    <div className="space-y-5">
      {!presetGender && (
        <FilterSection title="Gender">
          <div className="space-y-1.5">
            {(["men", "women", "kids", "unisex"] as const).map((g) => (
              <label key={g} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5 capitalize">
                <input
                  type="checkbox"
                  checked={selectedGenders.includes(g)}
                  onChange={() => toggleValue(selectedGenders, setSelectedGenders, g)}
                  className="accent-[#FF3F6C] h-3.5 w-3.5"
                />
                <span>{g}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {!presetCategory && (
        <FilterSection title="Category">
          <div className="space-y-1.5">
            {allCategories.map((cat) => (
              <label key={cat.slug} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.slug)}
                  onChange={() => toggleValue(selectedCategories, setSelectedCategories, cat.slug)}
                  className="accent-[#FF3F6C] h-3.5 w-3.5"
                />
                <span>{cat.label}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {!presetBrandId && (
        <FilterSection title="Brand">
          <div className="space-y-1.5">
            {allBrands.map((brand) => (
              <label key={brand.id} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand.id)}
                  onChange={() => toggleValue(selectedBrands, setSelectedBrands, brand.id)}
                  className="accent-[#FF3F6C] h-3.5 w-3.5"
                />
                <span>{brand.name}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title="Price">
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-[11px] font-medium text-[#282C3F] mb-1">
              <span>₹500</span>
              <span className="text-[#FF3F6C] font-bold">Up to {formatINR(maxPriceSlider)}</span>
            </div>
            <input
              id="desktop-price-range"
              name="max_price"
              type="range"
              min={500}
              max={7000}
              step={100}
              value={maxPriceSlider}
              onChange={(e) => setMaxPriceSlider(Number(e.target.value))}
              aria-label="Maximum price"
              className="w-full accent-[#FF3F6C]"
            />
          </div>
          <div className="space-y-1.5">
            {PRICE_BUCKETS.map((bucket, idx) => (
              <label key={bucket.label} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5">
                <input
                  type="radio"
                  name="price-bucket"
                  checked={priceBucketIdx === idx}
                  onChange={() => setPriceBucketIdx(priceBucketIdx === idx ? null : idx)}
                  className="accent-[#FF3F6C] h-3.5 w-3.5"
                />
                <span>{bucket.label}</span>
              </label>
            ))}
          </div>
        </div>
      </FilterSection>

      <FilterSection title="Size">
        <div className="flex flex-wrap gap-1.5">
          {SIZES_LIST.map((size) => {
            const active = selectedSizes.includes(size)
            return (
              <button
                key={size}
                type="button"
                onClick={() => toggleValue(selectedSizes, setSelectedSizes, size)}
                className={`px-2.5 py-1 text-[11px] font-medium border transition-colors ${
                  active
                    ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                    : "border-[#EAEAEC] bg-white hover:border-[#282C3F]"
                }`}
              >
                {size}
              </button>
            )
          })}
        </div>
      </FilterSection>

      {availableColors.length > 0 && (
        <FilterSection title="Colour">
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {availableColors.map((col) => (
              <label key={col.name} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={selectedColors.includes(col.name)}
                  onChange={() => toggleValue(selectedColors, setSelectedColors, col.name)}
                  className="accent-[#FF3F6C] h-3.5 w-3.5"
                />
                <span
                  className="h-3 w-3 rounded-full border border-[#D4D5D9] shrink-0"
                  style={{ backgroundColor: col.hex }}
                />
                <span className="truncate">{col.name}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title="Fit">
        <div className="flex flex-wrap gap-1.5">
          {FITS_LIST.map((fit) => {
            const active = selectedFits.includes(fit)
            return (
              <button
                key={fit}
                type="button"
                onClick={() => toggleValue(selectedFits, setSelectedFits, fit)}
                className={`px-2.5 py-1 text-[11px] font-medium border transition-colors ${
                  active
                    ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                    : "border-[#EAEAEC] bg-white hover:border-[#282C3F]"
                }`}
              >
                {fit}
              </button>
            )
          })}
        </div>
      </FilterSection>

      {availableFabrics.length > 0 && (
        <FilterSection title="Fabric">
          <div className="space-y-1.5">
            {availableFabrics.map((fab) => (
              <label key={fab} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={selectedFabrics.includes(fab)}
                  onChange={() => toggleValue(selectedFabrics, setSelectedFabrics, fab)}
                  className="accent-[#FF3F6C] h-3.5 w-3.5"
                />
                <span>{fab}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title="Customer Rating">
        <div className="space-y-1.5">
          {[4.5, 4].map((r) => (
            <label key={r} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5">
              <input
                type="radio"
                name="min-rating"
                checked={minRating === r}
                onChange={() => setMinRating(minRating === r ? 0 : r)}
                className="accent-[#FF3F6C] h-3.5 w-3.5"
              />
              <span>{r}★ &amp; above</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Discount">
        <div className="space-y-1.5">
          {[20, 30].map((d) => (
            <label key={d} className="flex items-center gap-2.5 text-xs cursor-pointer py-0.5">
              <input
                type="radio"
                name="min-discount"
                checked={minDiscount === d}
                onChange={() => setMinDiscount(minDiscount === d ? 0 : d)}
                className="accent-[#FF3F6C] h-3.5 w-3.5"
              />
              <span>{d}% &amp; above</span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-24 md:pb-16 bg-white">
      {/* Compact Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-2.5 flex items-center gap-1.5 text-[11px] text-[#696B79] overflow-x-auto whitespace-nowrap">
        {breadcrumb.map((item, idx) => (
          <React.Fragment key={item.label}>
            {idx > 0 && <span>/</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-[#282C3F] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#282C3F] font-semibold">{item.label}</span>
            )}
          </React.Fragment>
        ))}
      </nav>

      {/* Title & Count Header */}
      <div className="pb-4 mb-2 sm:mb-6 sm:border-b sm:border-[#EAEAEC] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-heading text-xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#282C3F]">
              {title}
            </h1>
            <span className="text-xs font-medium text-[#696B79]">
              ({filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"})
            </span>
          </div>
          <p className="mt-1 text-xs text-[#696B79] max-w-2xl line-clamp-2 sm:line-clamp-none">
            {description}
          </p>
        </div>

        {/* Desktop Sort */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <label htmlFor="desktop-sort" className="text-[11px] font-bold uppercase tracking-wider text-[#696B79]">
            Sort by:
          </label>
          <select
            id="desktop-sort"
            name="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="border border-[#D4D5D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#282C3F] outline-none focus:border-[#FF3F6C]"
          >
            {SORT_LABELS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mobile Sticky Horizontal Filter & Sort Toolbar */}
      <div className="md:hidden sticky top-14 z-20 -mx-3 px-3 py-2.5 mb-4 bg-white border-y border-[#EAEAEC] flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => openMobileFilterAt(presetCategory ? "brand" : "category")}
          className={`inline-flex items-center gap-1.5 shrink-0 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border rounded-sm ${
            activeChips.length > 0
              ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
              : "border-[#D4D5D9] bg-[#F5F5F6] text-[#282C3F]"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filter{activeChips.length > 0 ? ` (${activeChips.length})` : ""}
        </button>

        <button
          type="button"
          onClick={() => setMobileSortOpen(true)}
          className={`inline-flex items-center gap-1.5 shrink-0 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border rounded-sm ${
            sortBy !== "recommended"
              ? "border-[#FF3F6C] bg-[#FFF0F4] text-[#FF3F6C]"
              : "border-[#D4D5D9] bg-white text-[#282C3F]"
          }`}
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          Sort
        </button>

        {!presetCategory && (
          <button
            type="button"
            onClick={() => openMobileFilterAt("category")}
            className={`shrink-0 px-3 py-1.5 text-[11px] font-semibold border rounded-sm ${
              selectedCategories.length > 0
                ? "border-[#FF3F6C] bg-[#FFF0F4] text-[#FF3F6C]"
                : "border-[#EAEAEC] bg-white text-[#282C3F]"
            }`}
          >
            Category{selectedCategories.length > 0 ? ` (${selectedCategories.length})` : ""}
          </button>
        )}

        {!presetBrandId && (
          <button
            type="button"
            onClick={() => openMobileFilterAt("brand")}
            className={`shrink-0 px-3 py-1.5 text-[11px] font-semibold border rounded-sm ${
              selectedBrands.length > 0
                ? "border-[#FF3F6C] bg-[#FFF0F4] text-[#FF3F6C]"
                : "border-[#EAEAEC] bg-white text-[#282C3F]"
            }`}
          >
            Brand{selectedBrands.length > 0 ? ` (${selectedBrands.length})` : ""}
          </button>
        )}

        <button
          type="button"
          onClick={() => openMobileFilterAt("price")}
          className={`shrink-0 px-3 py-1.5 text-[11px] font-semibold border rounded-sm ${
            priceBucketIdx !== null || maxPriceSlider < 7000
              ? "border-[#FF3F6C] bg-[#FFF0F4] text-[#FF3F6C]"
              : "border-[#EAEAEC] bg-white text-[#282C3F]"
          }`}
        >
          Price
        </button>

        <button
          type="button"
          onClick={() => openMobileFilterAt("size")}
          className={`shrink-0 px-3 py-1.5 text-[11px] font-semibold border rounded-sm ${
            selectedSizes.length > 0
              ? "border-[#FF3F6C] bg-[#FFF0F4] text-[#FF3F6C]"
              : "border-[#EAEAEC] bg-white text-[#282C3F]"
          }`}
        >
          Size{selectedSizes.length > 0 ? ` (${selectedSizes.length})` : ""}
        </button>

        <button
          type="button"
          onClick={() => openMobileFilterAt("color")}
          className={`shrink-0 px-3 py-1.5 text-[11px] font-semibold border rounded-sm ${
            selectedColors.length > 0
              ? "border-[#FF3F6C] bg-[#FFF0F4] text-[#FF3F6C]"
              : "border-[#EAEAEC] bg-white text-[#282C3F]"
          }`}
        >
          Colour{selectedColors.length > 0 ? ` (${selectedColors.length})` : ""}
        </button>
      </div>

      {/* Selected Filter Chips */}
      {activeChips.length > 0 && (
        <div className="mb-4 sm:mb-6 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onClear}
              className="inline-flex items-center gap-1.5 border border-[#FF3F6C]/40 bg-[#FFF0F4] text-[#282C3F] px-2.5 py-1 text-[11px] font-semibold hover:border-[#FF3F6C] transition-colors"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3 text-[#FF3F6C]" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-bold text-[#FF3F6C] hover:underline ml-1"
          >
            CLEAR ALL
          </button>
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block md:col-span-3 border-r border-[#EAEAEC] pr-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#282C3F]">
              Filters
            </span>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-bold text-[#FF3F6C] hover:underline"
              >
                CLEAR ALL
              </button>
            )}
          </div>
          {DesktopFilterPanel}
        </aside>

        {/* Product Grid (2-col on mobile, 3/4-col on desktop) */}
        <div className="md:col-span-9">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5">
              {filteredProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} listName={title} index={idx} />
              ))}
            </div>
          ) : (
            <div className="border border-[#EAEAEC] bg-[#F5F5F6] py-16 px-6 text-center">
              <p className="font-heading text-xl font-bold text-[#282C3F] mb-2">
                No matching pieces found
              </p>
              <p className="text-xs sm:text-sm text-[#696B79] max-w-md mx-auto mb-6">
                Try adjusting or clearing your active filters to explore more items.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="bg-[#FF3F6C] text-white px-6 py-2.5 text-xs uppercase tracking-[0.12em] font-bold hover:bg-[#e6345f]"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Two-Column Myntra-Style Filter Bottom Sheet */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs md:hidden flex items-end"
            onClick={() => setMobileFilterOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              className="w-full h-[86vh] flex flex-col bg-white rounded-t-lg overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#EAEAEC] shrink-0">
                <span className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#282C3F]">
                  FILTERS
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="p-1 text-[#282C3F]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Two-Column Body */}
              <div className="flex flex-1 min-h-0">
                {/* Left Vertical Categories */}
                <div className="w-[36%] bg-[#F5F5F6] border-r border-[#EAEAEC] overflow-y-auto">
                  {mobileFilterTabs
                    .filter((t) => !t.hide)
                    .map((tab) => {
                      const active = mobileFilterTab === tab.key
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setMobileFilterTab(tab.key)}
                          className={`flex w-full items-center justify-between px-3.5 py-3.5 text-left text-xs border-b border-[#EAEAEC] transition-colors ${
                            active
                              ? "bg-white font-bold text-[#FF3F6C] border-l-2 border-l-[#FF3F6C]"
                              : "text-[#282C3F] font-medium"
                          }`}
                        >
                          <span className="truncate">{tab.label}</span>
                          {tab.count > 0 && (
                            <span className="ml-1 text-[10px] font-bold text-[#FF3F6C]">
                              {tab.count}
                            </span>
                          )}
                        </button>
                      )
                    })}
                </div>

                {/* Right Options Pane */}
                <div className="w-[64%] bg-white overflow-y-auto p-4">
                  {mobileFilterTab === "gender" && (
                    <div className="space-y-3">
                      {(["men", "women", "kids", "unisex"] as const).map((g) => (
                        <label key={g} className="flex items-center gap-3 text-xs capitalize py-1">
                          <input
                            type="checkbox"
                            checked={selectedGenders.includes(g)}
                            onChange={() => toggleValue(selectedGenders, setSelectedGenders, g)}
                            className="accent-[#FF3F6C] h-4 w-4"
                          />
                          <span className="font-medium">{g}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {mobileFilterTab === "category" && (
                    <div className="space-y-3">
                      {allCategories.map((cat) => (
                        <label key={cat.slug} className="flex items-center gap-3 text-xs py-1">
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(cat.slug)}
                            onChange={() =>
                              toggleValue(selectedCategories, setSelectedCategories, cat.slug)
                            }
                            className="accent-[#FF3F6C] h-4 w-4"
                          />
                          <span className="font-medium">{cat.label}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {mobileFilterTab === "brand" && (
                    <div className="space-y-3">
                      <div className="flex items-center border border-[#D4D5D9] bg-[#F5F5F6] px-2.5 py-1.5">
                        <Search className="h-3.5 w-3.5 text-[#696B79] mr-2 shrink-0" />
                        <input
                          id="mobile-brand-search"
                          name="brand_search"
                          type="text"
                          value={brandSearch}
                          onChange={(e) => setBrandSearch(e.target.value)}
                          placeholder="Search brands"
                          aria-label="Search brands"
                          className="w-full bg-transparent text-xs outline-none"
                        />
                      </div>
                      <div className="space-y-2.5">
                        {filteredBrandsForSearch.map((brand) => (
                          <label key={brand.id} className="flex items-center gap-3 text-xs py-0.5">
                            <input
                              type="checkbox"
                              checked={selectedBrands.includes(brand.id)}
                              onChange={() => toggleValue(selectedBrands, setSelectedBrands, brand.id)}
                              className="accent-[#FF3F6C] h-4 w-4"
                            />
                            <span className="font-medium">{brand.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {mobileFilterTab === "price" && (
                    <div className="space-y-5">
                      <div>
                        <p className="text-[11px] font-bold uppercase text-[#696B79] mb-2">
                          Maximum Price
                        </p>
                        <div className="flex justify-between text-xs font-bold mb-2">
                          <span>₹500</span>
                          <span className="text-[#FF3F6C]">{formatINR(maxPriceSlider)}</span>
                        </div>
                        <input
                          id="mobile-price-range"
                          name="mobile_max_price"
                          type="range"
                          min={500}
                          max={7000}
                          step={100}
                          value={maxPriceSlider}
                          onChange={(e) => setMaxPriceSlider(Number(e.target.value))}
                          aria-label="Maximum price"
                          className="w-full accent-[#FF3F6C]"
                        />
                      </div>
                      <div className="space-y-2.5 border-t border-[#EAEAEC] pt-3">
                        {PRICE_BUCKETS.map((bucket, idx) => (
                          <label key={bucket.label} className="flex items-center gap-3 text-xs py-0.5">
                            <input
                              type="radio"
                              name="mobile-price-bucket"
                              checked={priceBucketIdx === idx}
                              onChange={() =>
                                setPriceBucketIdx(priceBucketIdx === idx ? null : idx)
                              }
                              className="accent-[#FF3F6C] h-4 w-4"
                            />
                            <span>{bucket.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {mobileFilterTab === "size" && (
                    <div className="flex flex-wrap gap-2">
                      {SIZES_LIST.map((size) => {
                        const active = selectedSizes.includes(size)
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => toggleValue(selectedSizes, setSelectedSizes, size)}
                            className={`min-w-[46px] px-3 py-2 text-xs font-bold border ${
                              active
                                ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                                : "border-[#D4D5D9] bg-white text-[#282C3F]"
                            }`}
                          >
                            {size}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {mobileFilterTab === "color" && (
                    <div className="space-y-2.5">
                      {availableColors.map((col) => {
                        const active = selectedColors.includes(col.name)
                        return (
                          <button
                            key={col.name}
                            type="button"
                            onClick={() => toggleValue(selectedColors, setSelectedColors, col.name)}
                            className="flex w-full items-center justify-between py-1 text-xs text-left"
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                className={`h-4 w-4 rounded-full border ${
                                  active ? "ring-2 ring-[#FF3F6C] ring-offset-1 border-[#FF3F6C]" : "border-[#D4D5D9]"
                                }`}
                                style={{ backgroundColor: col.hex }}
                              />
                              <span className={active ? "font-bold text-[#FF3F6C]" : ""}>
                                {col.name}
                              </span>
                            </span>
                            {active && <Check className="h-3.5 w-3.5 text-[#FF3F6C]" />}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {mobileFilterTab === "discount" && (
                    <div className="space-y-3">
                      {[10, 20, 30].map((d) => (
                        <label key={d} className="flex items-center gap-3 text-xs py-1">
                          <input
                            type="radio"
                            name="mobile-discount"
                            checked={minDiscount === d}
                            onChange={() => setMinDiscount(minDiscount === d ? 0 : d)}
                            className="accent-[#FF3F6C] h-4 w-4"
                          />
                          <span>{d}% and above</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {mobileFilterTab === "fit" && (
                    <div className="flex flex-wrap gap-2">
                      {FITS_LIST.map((fit) => {
                        const active = selectedFits.includes(fit)
                        return (
                          <button
                            key={fit}
                            type="button"
                            onClick={() => toggleValue(selectedFits, setSelectedFits, fit)}
                            className={`px-3 py-2 text-xs font-semibold border ${
                              active
                                ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                                : "border-[#D4D5D9] bg-white text-[#282C3F]"
                            }`}
                          >
                            {fit}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {mobileFilterTab === "fabric" && (
                    <div className="space-y-3">
                      {availableFabrics.map((fab) => (
                        <label key={fab} className="flex items-center gap-3 text-xs py-1">
                          <input
                            type="checkbox"
                            checked={selectedFabrics.includes(fab)}
                            onChange={() =>
                              toggleValue(selectedFabrics, setSelectedFabrics, fab)
                            }
                            className="accent-[#FF3F6C] h-4 w-4"
                          />
                          <span>{fab}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {mobileFilterTab === "rating" && (
                    <div className="space-y-3">
                      {[4.5, 4].map((r) => (
                        <label key={r} className="flex items-center gap-3 text-xs py-1">
                          <input
                            type="radio"
                            name="mobile-rating"
                            checked={minRating === r}
                            onChange={() => setMinRating(minRating === r ? 0 : r)}
                            className="accent-[#FF3F6C] h-4 w-4"
                          />
                          <span>{r}★ and above</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="grid grid-cols-2 border-t border-[#EAEAEC] bg-white shrink-0">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#282C3F] border-r border-[#EAEAEC]"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="py-3.5 bg-[#FF3F6C] text-white text-xs font-bold uppercase tracking-wider"
                >
                  Apply ({filteredProducts.length})
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Sort Bottom Sheet */}
      <AnimatePresence>
        {mobileSortOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs md:hidden flex items-end"
            onClick={() => setMobileSortOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Sort By"
              className="w-full bg-white rounded-t-lg p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            >
              <div className="flex items-center justify-between border-b border-[#EAEAEC] pb-3 mb-2">
                <span className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#282C3F]">
                  SORT BY
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSortOpen(false)}
                  aria-label="Close sort"
                >
                  <X className="h-5 w-5 text-[#282C3F]" />
                </button>
              </div>
              <div className="divide-y divide-[#EAEAEC]">
                {SORT_LABELS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.value)
                      setMobileSortOpen(false)
                    }}
                    className="flex w-full items-center justify-between py-3.5 text-xs"
                  >
                    <span
                      className={
                        sortBy === opt.value
                          ? "font-bold text-[#FF3F6C]"
                          : "font-medium text-[#282C3F]"
                      }
                    >
                      {opt.label}
                    </span>
                    {sortBy === opt.value && <Check className="h-4 w-4 text-[#FF3F6C]" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FilterSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(true)
  return (
    <div className="border-b border-[#EAEAEC] pb-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-[11px] uppercase tracking-[0.08em] font-extrabold text-[#282C3F] mb-2.5"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && children}
    </div>
  )
}
