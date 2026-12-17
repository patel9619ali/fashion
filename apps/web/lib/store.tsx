"use client"

import * as React from "react"
import { Address, CartItem, ColorVariant, Order, Product } from "./types"
import { DEMO_COUPONS, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "./format"
import { PRODUCTS } from "./data/products"
import {
  mapCartItemToGa4Item,
  mapProductToGa4Item,
  trackEcommerceEvent,
} from "./analytics"

interface UserProfile {
  name: string
  email: string
  phone: string
  isSignedIn: boolean
}

export interface DeliveryLocation {
  pincode: string
  city?: string
  area?: string
  permissionStatus: "prompt" | "granted" | "denied"
}

interface StoreContextValue {
  hydrated: boolean
  cart: CartItem[]
  wishlist: string[] // product IDs
  recentlyViewed: string[] // product IDs
  recentSearches: string[]
  orders: Order[]
  addresses: Address[]
  user: UserProfile
  appliedCoupon: string | null
  isCartOpen: boolean
  isSearchOpen: boolean
  isLocationModalOpen: boolean
  deliveryLocation: DeliveryLocation
  toastMessage: string | null
  setCartOpen: (open: boolean) => void
  setSearchOpen: (open: boolean) => void
  setLocationModalOpen: (open: boolean) => void
  setDeliveryLocation: (loc: DeliveryLocation) => void
  showToast: (msg: string) => void
  addToCart: (product: Product, size: string, color?: ColorVariant, quantity?: number) => void
  removeFromCart: (itemId: string) => void
  updateCartQuantity: (itemId: string, quantity: number) => void
  updateCartSize: (itemId: string, newSize: string) => void
  clearCart: () => void
  toggleWishlist: (productId: string, productName?: string) => void
  isWishlisted: (productId: string) => boolean
  moveCartItemToWishlist: (item: CartItem) => void
  applyCoupon: (code: string) => { ok: boolean; message: string }
  removeCoupon: () => void
  addSearchHistory: (query: string) => void
  clearSearchHistory: () => void
  markProductViewed: (productId: string) => void
  placeOrder: (order: Omit<Order, "id" | "orderNumber" | "date" | "status" | "estimatedDelivery">) => Order
  signInDemo: (name: string, email: string) => void
  signOutDemo: () => void
  updateProfile: (profile: Partial<UserProfile>) => void
  addAddress: (address: Omit<Address, "id">) => void
  removeAddress: (id: string) => void
  totals: {
    itemCount: number
    totalMrp: number
    sellingTotal: number
    discountSavings: number
    couponDiscount: number
    shippingFee: number
    finalTotal: number
    freeShippingRemaining: number
    freeShippingProgress: number
  }
}

const DEFAULT_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    name: "Aarav Mehta",
    phone: "+91 98201 44510",
    line1: "402, Sea Breeze Apartments, 14th Road",
    line2: "Bandra West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    type: "Home",
    isDefault: true,
  },
  {
    id: "addr-2",
    name: "Aarav Mehta",
    phone: "+91 98201 44510",
    line1: "Level 6, Indiranagar 100 Feet Road",
    line2: "HAL 2nd Stage",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    type: "Work",
  },
]

const DEFAULT_ORDERS: Order[] = [
  {
    id: "ord-demo-1",
    orderNumber: "EDIT-849201",
    date: "08 Dec 2026",
    status: "Delivered",
    items: [
      {
        productId: "ed-001",
        slug: "ed-001-relaxed-fit-cotton-oxford-shirt",
        name: "Relaxed Fit Cotton Oxford Shirt",
        brandName: "NORTHLINE",
        image:
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
        price: 1499,
        size: "M",
        color: "Warm Ivory",
        quantity: 1,
      },
    ],
    subtotalMrp: 2199,
    discount: 700,
    couponDiscount: 0,
    shipping: 149,
    total: 1648,
    paymentMethod: "UPI",
    address: DEFAULT_ADDRESSES[0]!,
    estimatedDelivery: "Delivered on 11 Dec 2026",
  },
]

const STORAGE_KEYS = {
  cart: "the_edit_cart_v1",
  wishlist: "the_edit_wishlist_v1",
  recentlyViewed: "the_edit_recent_v1",
  searches: "the_edit_searches_v1",
  orders: "the_edit_orders_v1",
  addresses: "the_edit_addresses_v1",
  user: "the_edit_user_v1",
  coupon: "the_edit_coupon_v1",
  location: "the_edit_location_v1",
}

const DEFAULT_LOCATION: DeliveryLocation = {
  pincode: "400104",
  city: "Mumbai",
  area: "Goregaon West",
  permissionStatus: "prompt",
}

const StoreContext = React.createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = React.useState(false)
  const [cart, setCart] = React.useState<CartItem[]>([])
  const [wishlist, setWishlist] = React.useState<string[]>([])
  const [recentlyViewed, setRecentlyViewed] = React.useState<string[]>([
    "ed-001",
    "ed-015",
    "ed-027",
    "ed-016",
    "ed-008",
  ])
  const [recentSearches, setRecentSearches] = React.useState<string[]>([
    "Linen shirt",
    "Oversized T-shirt",
  ])
  const [orders, setOrders] = React.useState<Order[]>(DEFAULT_ORDERS)
  const [addresses, setAddresses] = React.useState<Address[]>(DEFAULT_ADDRESSES)
  const [user, setUser] = React.useState<UserProfile>({
    name: "Aarav Mehta",
    email: "aarav.mehta@example.in",
    phone: "+91 98201 44510",
    isSignedIn: false,
  })
  const [appliedCoupon, setAppliedCoupon] = React.useState<string | null>(null)
  const [isCartOpen, setCartOpen] = React.useState(false)
  const [isSearchOpen, setSearchOpen] = React.useState(false)
  const [isLocationModalOpen, setLocationModalOpen] = React.useState(false)
  const [deliveryLocation, setDeliveryLocationState] = React.useState<DeliveryLocation>(DEFAULT_LOCATION)
  const [toastMessage, setToastMessage] = React.useState<string | null>(null)
  const toastTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const cartRef = React.useRef<CartItem[]>(cart)
  const wishlistRef = React.useRef<string[]>(wishlist)
  type PendingCartAnalyticsEvent =
    | { type: "add_to_cart"; product: Product; size: string; color: ColorVariant; quantity: number }
    | { type: "remove_from_cart"; item: CartItem; quantity: number }
  const pendingCartEventsRef = React.useRef<PendingCartAnalyticsEvent[]>([])

  React.useEffect(() => {
    cartRef.current = cart
  }, [cart])

  React.useEffect(() => {
    wishlistRef.current = wishlist
  }, [wishlist])

  React.useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEYS.cart)
      if (savedCart) setCart(JSON.parse(savedCart))
      const savedWish = localStorage.getItem(STORAGE_KEYS.wishlist)
      if (savedWish) setWishlist(JSON.parse(savedWish))
      const savedRecent = localStorage.getItem(STORAGE_KEYS.recentlyViewed)
      if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent))
      const savedSearches = localStorage.getItem(STORAGE_KEYS.searches)
      if (savedSearches) setRecentSearches(JSON.parse(savedSearches))
      const savedOrders = localStorage.getItem(STORAGE_KEYS.orders)
      if (savedOrders) setOrders(JSON.parse(savedOrders))
      const savedAddresses = localStorage.getItem(STORAGE_KEYS.addresses)
      if (savedAddresses) setAddresses(JSON.parse(savedAddresses))
      const savedUser = localStorage.getItem(STORAGE_KEYS.user)
      if (savedUser) setUser(JSON.parse(savedUser))
      const savedCoupon = localStorage.getItem(STORAGE_KEYS.coupon)
      if (savedCoupon) setAppliedCoupon(savedCoupon)
      const savedLocation = localStorage.getItem(STORAGE_KEYS.location)
      if (savedLocation) setDeliveryLocationState(JSON.parse(savedLocation))
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true)
    }
  }, [])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart))
    } catch {}

    if (pendingCartEventsRef.current.length > 0) {
      const events = pendingCartEventsRef.current.splice(0)
      for (const evt of events) {
        if (evt.type === "add_to_cart") {
          const ga4Item = mapProductToGa4Item(evt.product, {
            variant: `${evt.color.name} / ${evt.size}`,
            quantity: evt.quantity,
          })
          trackEcommerceEvent("add_to_cart", {
            items: [ga4Item],
            value: ga4Item.price * ga4Item.quantity,
          })
        } else if (evt.type === "remove_from_cart") {
          const matchedProduct = PRODUCTS.find((p) => p.id === evt.item.productId)
          const ga4Item = mapCartItemToGa4Item(evt.item, {
            quantityOverride: evt.quantity,
            category: matchedProduct
              ? `${matchedProduct.gender}/${matchedProduct.categoryLabel}`
              : undefined,
          })
          trackEcommerceEvent("remove_from_cart", {
            items: [ga4Item],
            value: ga4Item.price * ga4Item.quantity,
          })
        }
      }
    }
  }, [cart, hydrated])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist))
    } catch {}
  }, [wishlist, hydrated])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEYS.recentlyViewed, JSON.stringify(recentlyViewed))
    } catch {}
  }, [recentlyViewed, hydrated])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEYS.searches, JSON.stringify(recentSearches))
    } catch {}
  }, [recentSearches, hydrated])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders))
    } catch {}
  }, [orders, hydrated])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEYS.addresses, JSON.stringify(addresses))
    } catch {}
  }, [addresses, hydrated])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user))
    } catch {}
  }, [user, hydrated])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      if (appliedCoupon) {
        localStorage.setItem(STORAGE_KEYS.coupon, appliedCoupon)
      } else {
        localStorage.removeItem(STORAGE_KEYS.coupon)
      }
    } catch {}
  }, [appliedCoupon, hydrated])

  const showToast = React.useCallback((msg: string) => {
    setToastMessage(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => {
      setToastMessage(null)
    }, 2800)
  }, [])

  const addToCart = React.useCallback(
    (product: Product, size: string, color?: ColorVariant, quantity = 1) => {
      if (!product || !size || quantity <= 0) return
      const chosenColor = color ?? product.colors[0] ?? { name: "Default", hex: "#181715" }
      const itemId = `${product.id}__${size}__${chosenColor.name}`
      pendingCartEventsRef.current.push({
        type: "add_to_cart",
        product,
        size,
        color: chosenColor,
        quantity,
      })
      setCart((prev) => {
        const existing = prev.find((i) => i.id === itemId)
        if (existing) {
          return prev.map((i) =>
            i.id === itemId ? { ...i, quantity: Math.min(10, i.quantity + quantity) } : i
          )
        }
        return [
          ...prev,
          {
            id: itemId,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brandName: product.brandName,
            image: product.images[0] ?? "",
            price: product.price,
            mrp: product.mrp,
            size,
            color: chosenColor,
            quantity,
            availableSizes: product.sizes,
          },
        ]
      })
      showToast(`Added ${product.name} (${size}) to bag`)
    },
    [showToast]
  )

  const removeFromCart = React.useCallback((itemId: string) => {
    const target = cartRef.current.find((i) => i.id === itemId)
    if (target) {
      pendingCartEventsRef.current.push({
        type: "remove_from_cart",
        item: target,
        quantity: target.quantity,
      })
    }
    setCart((prev) => prev.filter((i) => i.id !== itemId))
  }, [])

  const updateCartQuantity = React.useCallback((itemId: string, quantity: number) => {
    const target = cartRef.current.find((i) => i.id === itemId)
    if (quantity <= 0) {
      if (target) {
        pendingCartEventsRef.current.push({
          type: "remove_from_cart",
          item: target,
          quantity: target.quantity,
        })
      }
      setCart((prev) => prev.filter((i) => i.id !== itemId))
      return
    }
    const clamped = Math.min(10, quantity)
    if (target && clamped !== target.quantity) {
      if (clamped > target.quantity) {
        const matchedProduct = PRODUCTS.find((p) => p.id === target.productId)
        if (matchedProduct) {
          pendingCartEventsRef.current.push({
            type: "add_to_cart",
            product: matchedProduct,
            size: target.size,
            color: target.color,
            quantity: clamped - target.quantity,
          })
        }
      } else {
        pendingCartEventsRef.current.push({
          type: "remove_from_cart",
          item: target,
          quantity: target.quantity - clamped,
        })
      }
    }
    setCart((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity: clamped } : i))
    )
  }, [])

  const updateCartSize = React.useCallback((itemId: string, newSize: string) => {
    setCart((prev) => {
      const target = prev.find((i) => i.id === itemId)
      if (!target) return prev
      const newId = `${target.productId}__${newSize}__${target.color.name}`
      if (newId === itemId) return prev
      const duplicate = prev.find((i) => i.id === newId)
      if (duplicate) {
        return prev
          .filter((i) => i.id !== itemId)
          .map((i) =>
            i.id === newId ? { ...i, quantity: Math.min(10, i.quantity + target.quantity) } : i
          )
      }
      return prev.map((i) => (i.id === itemId ? { ...i, id: newId, size: newSize } : i))
    })
  }, [])

  const clearCart = React.useCallback(() => {
    setCart([])
    setAppliedCoupon(null)
  }, [])

  const toggleWishlist = React.useCallback(
    (productId: string, productName?: string) => {
      const exists = wishlistRef.current.includes(productId)
      if (!exists) {
        const product = PRODUCTS.find((p) => p.id === productId)
        if (product) {
          const item = mapProductToGa4Item(product)
          trackEcommerceEvent("add_to_wishlist", {
            items: [item],
            value: item.price,
          })
        }
      }
      setWishlist((prev) => {
        const currentlyExists = prev.includes(productId)
        if (currentlyExists) {
          showToast(productName ? `Removed ${productName} from wishlist` : "Removed from wishlist")
          return prev.filter((id) => id !== productId)
        }
        showToast(productName ? `Saved ${productName} to wishlist` : "Saved to wishlist")
        return [productId, ...prev]
      })
    },
    [showToast]
  )

  const isWishlisted = React.useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  )

  const moveCartItemToWishlist = React.useCallback(
    (item: CartItem) => {
      pendingCartEventsRef.current.push({
        type: "remove_from_cart",
        item,
        quantity: item.quantity,
      })
      if (!wishlistRef.current.includes(item.productId)) {
        const product = PRODUCTS.find((p) => p.id === item.productId)
        if (product) {
          const ga4Item = mapProductToGa4Item(product, {
            variant: `${item.color.name} / ${item.size}`,
          })
          trackEcommerceEvent("add_to_wishlist", {
            items: [ga4Item],
            value: ga4Item.price,
          })
        }
      }
      setWishlist((prev) => (prev.includes(item.productId) ? prev : [item.productId, ...prev]))
      setCart((prev) => prev.filter((i) => i.id !== item.id))
      showToast(`Moved ${item.name} to wishlist`)
    },
    [showToast]
  )

  const totals = React.useMemo(() => {
    const itemCount = cart.reduce((acc, i) => acc + i.quantity, 0)
    const totalMrp = cart.reduce((acc, i) => acc + i.mrp * i.quantity, 0)
    const sellingTotal = cart.reduce((acc, i) => acc + i.price * i.quantity, 0)
    const discountSavings = Math.max(0, totalMrp - sellingTotal)

    let couponDiscount = 0
    if (appliedCoupon && DEMO_COUPONS[appliedCoupon]) {
      const c = DEMO_COUPONS[appliedCoupon]!
      if (sellingTotal >= c.minOrder) {
        couponDiscount =
          c.type === "percent" ? Math.round((sellingTotal * c.value) / 100) : c.value
      }
    }

    const afterCoupon = Math.max(0, sellingTotal - couponDiscount)
    const shippingFee =
      afterCoupon === 0 || afterCoupon >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE
    const finalTotal = afterCoupon + shippingFee
    const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - afterCoupon)
    const freeShippingProgress = Math.min(100, Math.round((afterCoupon / FREE_SHIPPING_THRESHOLD) * 100))

    return {
      itemCount,
      totalMrp,
      sellingTotal,
      discountSavings,
      couponDiscount,
      shippingFee,
      finalTotal,
      freeShippingRemaining,
      freeShippingProgress,
    }
  }, [cart, appliedCoupon])

  const applyCoupon = React.useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const code = rawCode.trim().toUpperCase()
      const coupon = DEMO_COUPONS[code]
      if (!coupon) {
        return { ok: false, message: "Invalid coupon code. Try EDIT15, FIRST500 or NEWSEASON." }
      }
      if (totals.sellingTotal < coupon.minOrder) {
        return {
          ok: false,
          message: `${code} requires a minimum bag value of ₹${coupon.minOrder.toLocaleString("en-IN")}.`,
        }
      }
      setAppliedCoupon(code)
      showToast(`Coupon ${code} applied`)
      return { ok: true, message: `Applied ${code}: ${coupon.description}` }
    },
    [totals.sellingTotal, showToast]
  )

  const removeCoupon = React.useCallback(() => {
    setAppliedCoupon(null)
    showToast("Coupon removed")
  }, [showToast])

  const addSearchHistory = React.useCallback((query: string) => {
    const trimmed = query.trim()
    if (!trimmed) return
    setRecentSearches((prev) => [trimmed, ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6))
  }, [])

  const clearSearchHistory = React.useCallback(() => {
    setRecentSearches([])
  }, [])

  const markProductViewed = React.useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 10))
  }, [])

  const placeOrder = React.useCallback(
    (input: Omit<Order, "id" | "orderNumber" | "date" | "status" | "estimatedDelivery">): Order => {
      const now = new Date()
      const deliveryDate = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000)
      const order: Order = {
        ...input,
        id: `ord-${Date.now()}`,
        orderNumber: `EDIT-${Math.floor(100000 + Math.random() * 900000)}`,
        date: now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        status: "Confirmed",
        estimatedDelivery: deliveryDate.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "2-digit",
          month: "short",
        }),
      }
      setOrders((prev) => [order, ...prev])
      clearCart()
      return order
    },
    [clearCart]
  )

  const signInDemo = React.useCallback(
    (name: string, email: string) => {
      setUser((prev) => ({
        ...prev,
        name: name || prev.name,
        email: email || prev.email,
        isSignedIn: true,
      }))
      showToast(`Welcome back, ${name || "Guest"}`)
    },
    [showToast]
  )

  const signOutDemo = React.useCallback(() => {
    setUser((prev) => ({ ...prev, isSignedIn: false }))
    showToast("Signed out")
  }, [showToast])

  const updateProfile = React.useCallback(
    (profile: Partial<UserProfile>) => {
      setUser((prev) => ({ ...prev, ...profile }))
      showToast("Profile updated")
    },
    [showToast]
  )

  const addAddress = React.useCallback(
    (address: Omit<Address, "id">) => {
      setAddresses((prev) => [
        ...prev.map((a) => (address.isDefault ? { ...a, isDefault: false } : a)),
        { ...address, id: `addr-${Date.now()}` },
      ])
      showToast("Address saved")
    },
    [showToast]
  )

  const removeAddress = React.useCallback(
    (id: string) => {
      setAddresses((prev) => prev.filter((a) => a.id !== id))
      showToast("Address removed")
    },
    [showToast]
  )

  const value: StoreContextValue = {
    hydrated,
    cart,
    wishlist,
    recentlyViewed,
    recentSearches,
    orders,
    addresses,
    user,
    appliedCoupon,
    isCartOpen,
    isSearchOpen,
    isLocationModalOpen,
    deliveryLocation,
    toastMessage,
    setCartOpen,
    setSearchOpen,
    setLocationModalOpen,
    setDeliveryLocation: (loc: DeliveryLocation) => {
      setDeliveryLocationState(loc)
      try {
        localStorage.setItem(STORAGE_KEYS.location, JSON.stringify(loc))
      } catch {}
    },
    showToast,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    updateCartSize,
    clearCart,
    toggleWishlist,
    isWishlisted,
    moveCartItemToWishlist,
    applyCoupon,
    removeCoupon,
    addSearchHistory,
    clearSearchHistory,
    markProductViewed,
    placeOrder,
    signInDemo,
    signOutDemo,
    updateProfile,
    addAddress,
    removeAddress,
    totals,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreContextValue {
  const ctx = React.useContext(StoreContext)
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider")
  }
  return ctx
}
