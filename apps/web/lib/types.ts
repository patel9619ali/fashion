export type Gender = "men" | "women" | "kids" | "unisex"

export type CategorySlug =
  | "tshirts"
  | "shirts"
  | "jeans"
  | "trousers"
  | "dresses"
  | "tops"
  | "co-ord-sets"
  | "jackets"
  | "sneakers"
  | "accessories"

export type ProductBadge = "NEW" | "BESTSELLER" | "SALE"

export interface ColorVariant {
  name: string
  hex: string
}

export interface ProductReview {
  id: string
  author: string
  city: string
  rating: number
  date: string
  title: string
  comment: string
  fitFeedback: "Runs Small" | "True to Size" | "Runs Large"
  sizePurchased: string
  verified: boolean
  images?: string[]
}

export interface Product {
  id: string
  slug: string
  name: string
  brandId: string
  brandName: string
  gender: Gender
  category: CategorySlug
  categoryLabel: string
  price: number
  mrp: number
  discountPercent: number
  rating: number
  reviewCount: number
  badge?: ProductBadge
  isNewArrival?: boolean
  isBestSeller?: boolean
  isTrending?: boolean
  colors: ColorVariant[]
  sizes: string[]
  fit: "Relaxed" | "Regular" | "Slim" | "Oversized" | "Tailored"
  fabric: string
  description: string
  care: string[]
  specifications: Record<string, string>
  images: string[]
  colorImages?: Record<string, string[]>
  collections: string[]
  tags: string[]
  reviews?: ProductReview[]
}

export interface Brand {
  id: string
  name: string
  tagline: string
  origin: string
  description: string
  aesthetic: string
  heroImage: string
  featuredCount: number
}

export interface EditorialCollection {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  image: string
  tag: string
}

export interface CategoryTile {
  slug: CategorySlug
  label: string
  image: string
  description: string
  genderHint?: Gender
}

export interface CartItem {
  id: string // productId + size + color
  productId: string
  slug: string
  name: string
  brandName: string
  image: string
  price: number
  mrp: number
  size: string
  color: ColorVariant
  quantity: number
  availableSizes: string[]
}

export interface Address {
  id: string
  name: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
  type: "Home" | "Work" | "Other"
  isDefault?: boolean
}

export interface OrderItem {
  productId: string
  slug: string
  name: string
  brandName: string
  image: string
  price: number
  size: string
  color: string
  quantity: number
}

export interface Order {
  id: string
  orderNumber: string
  date: string
  status: "Confirmed" | "Shipped" | "Delivered"
  items: OrderItem[]
  subtotalMrp: number
  discount: number
  couponDiscount: number
  shipping: number
  total: number
  paymentMethod: "UPI" | "Card" | "COD"
  address: Address
  estimatedDelivery: string
}

export type SortOption =
  | "recommended"
  | "newest"
  | "popularity"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "discount"

export interface FilterState {
  categories: CategorySlug[]
  brands: string[]
  genders: Gender[]
  sizes: string[]
  colors: string[]
  fits: string[]
  fabrics: string[]
  minPrice: number
  maxPrice: number
  minRating: number
  minDiscount: number
}
