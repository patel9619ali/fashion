"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, Clock, Search, TrendingUp, X } from "lucide-react"
import { useStore } from "@/lib/store"
import { POPULAR_SEARCHES } from "@/lib/data/products"
import { useCatalog } from "@/lib/catalog-context"
import { formatINR } from "@/lib/format"
import { SafeImage } from "./safe-image"
import { mapProductToGa4Item, trackEcommerceEvent } from "@/lib/analytics"

export function SearchOverlay() {
  const router = useRouter()
  const { products: allProducts, brands: allBrands, categories: allCategories } = useCatalog()
  const {
    isSearchOpen,
    setSearchOpen,
    recentSearches,
    addSearchHistory,
    clearSearchHistory,
  } = useStore()
  const [query, setQuery] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60)
    } else {
      setQuery("")
    }
  }, [isSearchOpen])

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isSearchOpen) {
        setSearchOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isSearchOpen, setSearchOpen])

  const trimmed = query.trim().toLowerCase()

  const matchingBrands = React.useMemo(() => {
    if (!trimmed) return []
    return allBrands.filter(
      (b) =>
        b.name.toLowerCase().includes(trimmed) ||
        b.aesthetic.toLowerCase().includes(trimmed)
    )
  }, [trimmed, allBrands])

  const matchingCategories = React.useMemo(() => {
    if (!trimmed) return []
    return allCategories.filter((c) =>
      c.label.toLowerCase().includes(trimmed)
    )
  }, [trimmed, allCategories])

  const matchingProducts = React.useMemo(() => {
    if (!trimmed) return []
    return allProducts.filter((p) => {
      const haystack = `${p.name} ${p.brandName} ${p.categoryLabel} ${p.fabric} ${p.tags.join(" ")} ${p.gender}`.toLowerCase()
      return trimmed.split(/\s+/).every((word) => haystack.includes(word))
    }).slice(0, 8)
  }, [trimmed, allProducts])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    addSearchHistory(query.trim())
    setSearchOpen(false)
    router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  function handleQuickSearch(term: string) {
    addSearchHistory(term)
    setSearchOpen(false)
    router.push(`/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-background border-b border-border shadow-lg max-h-[88vh] overflow-y-auto"
          >
            <div className="mx-auto max-w-[1200px] px-3 sm:px-8 py-4 sm:py-6">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2.5 rounded-full sm:rounded-none border border-[#D4D5D9] sm:border-0 sm:border-b sm:border-foreground bg-white px-3.5 py-2.5 sm:px-0 sm:py-0 sm:pb-3 shadow-[0_2px_8px_rgba(40,44,63,0.06)] sm:shadow-none"
              >
                <Search className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground shrink-0" />
                <input
                  id="overlay-search-input"
                  name="overlay_q"
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for brands, products..."
                  aria-label="Search products"
                  className="w-full bg-transparent text-sm sm:text-lg outline-none placeholder:text-muted-foreground/70"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="ml-1 text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground px-2 py-1"
                >
                  Close
                </button>
              </form>

              {!trimmed ? (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground font-medium flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" /> Recent Searches
                      </span>
                      {recentSearches.length > 0 && (
                        <button
                          type="button"
                          onClick={clearSearchHistory}
                          className="text-[11px] text-muted-foreground hover:text-foreground underline underline-offset-2"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    {recentSearches.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handleQuickSearch(term)}
                            className="px-3 py-1.5 text-xs bg-secondary hover:bg-stone transition-colors border border-border"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No recent searches yet.</p>
                    )}
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground font-medium flex items-center gap-1.5 mb-3">
                      <TrendingUp className="h-3.5 w-3.5" /> Trending Searches
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => handleQuickSearch(term)}
                          className="px-3 py-1.5 text-xs bg-card hover:bg-secondary transition-colors border border-border"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground font-medium block mb-3">
                      Popular Categories
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {allCategories.slice(0, 6).map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/category/${cat.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between px-3 py-2 text-xs bg-secondary/60 hover:bg-secondary border border-border transition-colors"
                        >
                          <span>{cat.label}</span>
                          <ArrowRight className="h-3 w-3 text-muted-foreground" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6">
                  {matchingBrands.length > 0 || matchingCategories.length > 0 ? (
                    <div className="mb-5 flex flex-wrap items-center gap-2">
                      {matchingBrands.map((b) => (
                        <Link
                          key={b.id}
                          href={`/brands/${b.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="px-3 py-1 text-xs uppercase tracking-wider bg-foreground text-background"
                        >
                          Brand: {b.name}
                        </Link>
                      ))}
                      {matchingCategories.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/category/${c.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="px-3 py-1 text-xs bg-secondary border border-border hover:bg-stone"
                        >
                          Category: {c.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {matchingProducts.length > 0 ? (
                    <>
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-xs uppercase tracking-widest text-muted-foreground">
                          Matching Pieces ({matchingProducts.length})
                        </p>
                        <button
                          type="button"
                          onClick={handleSubmit}
                          className="text-xs font-medium underline underline-offset-4 hover:opacity-75"
                        >
                          View all results for &ldquo;{query}&rdquo;
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {matchingProducts.map((product, idx) => (
                          <Link
                            key={product.id}
                            href={`/product/${product.slug}`}
                            onClick={() => {
                              const trimmedQuery = query.trim()
                              if (trimmedQuery) {
                                trackEcommerceEvent("search", { search_term: trimmedQuery })
                              }
                              trackEcommerceEvent("select_item", {
                                item_list_name: "Search Overlay",
                                items: [
                                  mapProductToGa4Item(product, {
                                    index: idx,
                                    listName: "Search Overlay",
                                  }),
                                ],
                              })
                              addSearchHistory(trimmedQuery)
                              setSearchOpen(false)
                            }}
                            className="group block"
                          >
                            <div className="aspect-[3/4] overflow-hidden bg-secondary mb-2">
                              <SafeImage
                                src={product.images[0] ?? ""}
                                alt={product.name}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                              {product.brandName}
                            </p>
                            <p className="text-xs font-medium truncate">{product.name}</p>
                            <p className="text-xs mt-0.5">{formatINR(product.price)}</p>
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="py-10 text-center">
                      <p className="font-heading text-xl mb-2">
                        No pieces found for &ldquo;{query}&rdquo;
                      </p>
                      <p className="text-xs text-muted-foreground mb-5">
                        Try searching by fabric, silhouette, or explore one of these popular edits:
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {POPULAR_SEARCHES.slice(0, 5).map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handleQuickSearch(term)}
                            className="px-3 py-1.5 text-xs border border-border bg-secondary hover:bg-stone transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
