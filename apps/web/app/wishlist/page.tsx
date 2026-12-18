"use client"

import * as React from "react"
import Link from "next/link"
import { Heart, ShoppingBag, Trash2 } from "lucide-react"
import { useStore } from "@/lib/store"
import { useCatalog } from "@/lib/catalog-context"
import { formatINR } from "@/lib/format"
import { SafeImage } from "@/components/safe-image"

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart, setCartOpen, hydrated } = useStore()
  const { products: allProducts } = useCatalog()
  const [selectedSizes, setSelectedSizes] = React.useState<Record<string, string>>({})

  const savedProducts = React.useMemo(() => {
    return wishlist
      .map((id) => allProducts.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
  }, [wishlist, allProducts])

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14">
        <p className="text-xs text-muted-foreground">Loading your wishlist...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 pb-24 md:pb-16">
      <div className="border-b border-border pb-6 mb-8 flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Saved Pieces
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-medium mt-1">
            My Wishlist ({savedProducts.length})
          </h1>
        </div>
      </div>

      {savedProducts.length === 0 ? (
        <div className="border border-border bg-card py-16 px-6 text-center">
          <Heart className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3 stroke-[1.25]" />
          <h2 className="font-heading text-2xl mb-2">Your wishlist is empty</h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto mb-6">
            Save pieces you love while browsing to compare fits, colours, and seasonal offers.
          </p>
          <Link
            href="/new-arrivals"
            className="inline-block bg-foreground text-background px-7 py-3 text-xs uppercase tracking-[0.14em] font-medium hover:opacity-90"
          >
            Explore New Arrivals
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {savedProducts.map((product) => {
            const chosenSize = selectedSizes[product.id] ?? product.sizes[0] ?? "M"
            return (
              <div key={product.id} className="border border-border bg-card flex flex-col">
                <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
                  <Link href={`/product/${product.slug}`} className="block h-full w-full">
                    <SafeImage
                      src={product.images[0] ?? ""}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      {product.brandName}
                    </p>
                    <Link
                      href={`/product/${product.slug}`}
                      className="text-sm font-medium line-clamp-1 hover:underline mt-0.5"
                    >
                      {product.name}
                    </Link>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-sm font-semibold">{formatINR(product.price)}</span>
                      {product.mrp > product.price && (
                        <>
                          <span className="text-xs text-muted-foreground line-through">
                            {formatINR(product.mrp)}
                          </span>
                          <span className="text-[10px] font-medium text-terracotta">
                            ({product.discountPercent}% OFF)
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <select
                      value={chosenSize}
                      onChange={(e) =>
                        setSelectedSizes((prev) => ({ ...prev, [product.id]: e.target.value }))
                      }
                      aria-label={`Select size for ${product.name}`}
                      className="w-full border border-border bg-background px-2.5 py-1.5 text-xs"
                    >
                      {product.sizes.map((s) => (
                        <option key={s} value={s}>
                          Size: {s}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product, chosenSize, product.colors[0], 1)
                        toggleWishlist(product.id)
                        setCartOpen(true)
                      }}
                      className="flex w-full items-center justify-center gap-1.5 bg-[#FF3F6C] text-white py-2.5 text-[11px] uppercase tracking-[0.12em] font-bold hover:bg-[#e6345f] transition-colors"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Move to Bag
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
