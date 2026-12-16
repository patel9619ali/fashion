"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Grid2X2, Heart, Home, ShoppingBag, User } from "lucide-react"
import { useStore } from "@/lib/store"

export function MobileBottomNav() {
  const pathname = usePathname()
  const { totals, wishlist, setCartOpen, hydrated } = useStore()
  const bagCount = hydrated ? totals.itemCount : 0
  const wishCount = hydrated ? wishlist.length : 0

  // Hide on checkout and product detail pages where dedicated sticky purchase bars sit at the bottom
  if (pathname.startsWith("/checkout") || pathname.startsWith("/product/")) {
    return null
  }

  const isShopActive =
    pathname.startsWith("/category") ||
    pathname === "/men" ||
    pathname === "/women" ||
    pathname === "/kids" ||
    pathname === "/new-arrivals" ||
    pathname === "/sale" ||
    pathname.startsWith("/brands")

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#EAEAEC] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(40,44,63,0.06)] md:hidden"
    >
      <div className="grid grid-cols-5 h-14">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] transition-transform active:scale-95 ${
            pathname === "/" ? "text-[#FF3F6C] font-bold" : "text-[#696B79] font-medium"
          }`}
        >
          <Home className={`h-[18px] w-[18px] ${pathname === "/" ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
          <span>Home</span>
        </Link>

        <Link
          href="/men"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] transition-transform active:scale-95 ${
            isShopActive ? "text-[#FF3F6C] font-bold" : "text-[#696B79] font-medium"
          }`}
        >
          <Grid2X2 className={`h-[18px] w-[18px] ${isShopActive ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
          <span>Categories</span>
        </Link>

        <Link
          href="/wishlist"
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] transition-transform active:scale-95 ${
            pathname === "/wishlist" ? "text-[#FF3F6C] font-bold" : "text-[#696B79] font-medium"
          }`}
        >
          <div className="relative">
            <Heart className={`h-[18px] w-[18px] ${pathname === "/wishlist" ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
            {wishCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[8px] font-bold text-white">
                {wishCount}
              </span>
            )}
          </div>
          <span>Wishlist</span>
        </Link>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[#696B79] active:scale-95 transition-transform"
        >
          <div className="relative">
            <ShoppingBag className="h-[18px] w-[18px] stroke-[1.7]" />
            {bagCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[8px] font-bold text-white">
                {bagCount}
              </span>
            )}
          </div>
          <span>Bag</span>
        </button>

        <Link
          href="/account"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] transition-transform active:scale-95 ${
            pathname === "/account" ? "text-[#FF3F6C] font-bold" : "text-[#696B79] font-medium"
          }`}
        >
          <User className={`h-[18px] w-[18px] ${pathname === "/account" ? "stroke-[2.2]" : "stroke-[1.7]"}`} />
          <span>Profile</span>
        </Link>
      </div>
    </nav>
  )
}
