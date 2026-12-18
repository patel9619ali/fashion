import { BRANDS } from "./data/brands"
import { CATEGORY_TILES } from "./data/collections"
import { getProductBySlug as getStaticProductBySlug, PRODUCTS } from "./data/products"
import { Brand, CategorySlug, CategoryTile, ColorVariant, Gender, Product } from "./types"

const STRAPI_URL =
  process.env.STRAPI_URL ||
  process.env.NEXT_PUBLIC_STRAPI_URL ||
  "http://127.0.0.1:1337"

const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN

const FALLBACK_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&auto=format&fit=crop&q=80"

const FALLBACK_BRAND_IMAGE =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=80"

interface StrapiMedia {
  url?: string | null
}

interface StrapiVariant {
  id: number
  documentId?: string
  sku?: string | null
  size?: string | null
  colour?: string | null
  colourHex?: string | null
  sellingPriceInPaise?: number | null
  mrpInPaise?: number | null
  stockQuantity?: number | null
}

interface StrapiSeller {
  id: number
  documentId?: string
  displayName?: string | null
  slug?: string | null
  city?: string | null
  state?: string | null
  sellerCode?: string | null
  logo?: StrapiMedia | null
}

interface StrapiCategory {
  id: number
  documentId?: string
  name?: string | null
  slug?: string | null
  description?: string | null
  image?: StrapiMedia | null
}

interface StrapiProduct {
  id: number
  documentId?: string
  title: string
  slug: string
  description?: string | null
  brand?: string | null
  productType?: string | null
  gender?: string | null
  fit?: string | null
  fabric?: string | null
  featured?: boolean | null
  seller?: StrapiSeller | null
  category?: StrapiCategory | null
  mainImage?: StrapiMedia | null
  gallery?: StrapiMedia[] | null
  variants?: StrapiVariant[] | null
}

export interface StorefrontCatalog {
  products: Product[]
  brands: Brand[]
  categories: CategoryTile[]
  source: "strapi" | "fallback"
}

function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null
  if (url.startsWith("http://") || url.startsWith("https://")) return url
  return `${STRAPI_URL.replace(/\/$/, "")}${url.startsWith("/") ? "" : "/"}${url}`
}

const VALID_CATEGORY_SLUGS = new Set<CategorySlug>([
  "tshirts",
  "shirts",
  "jeans",
  "trousers",
  "dresses",
  "tops",
  "co-ord-sets",
  "jackets",
  "sneakers",
  "accessories",
])

function normalizeCategorySlug(slug?: string | null): CategorySlug {
  if (slug && VALID_CATEGORY_SLUGS.has(slug as CategorySlug)) {
    return slug as CategorySlug
  }
  return "tshirts"
}

function normalizeGender(gender?: string | null): Gender {
  if (gender === "men" || gender === "women" || gender === "kids" || gender === "unisex") {
    return gender
  }
  return "unisex"
}

function normalizeFit(fit?: string | null): Product["fit"] {
  if (
    fit === "Relaxed" ||
    fit === "Regular" ||
    fit === "Slim" ||
    fit === "Oversized" ||
    fit === "Tailored"
  ) {
    return fit
  }
  return "Regular"
}

function mapStrapiProductToProduct(item: StrapiProduct): Product {
  const variants = Array.isArray(item.variants) ? item.variants : []
  const firstVariant = variants[0]

  const pricePaise = firstVariant?.sellingPriceInPaise ?? 99900
  const mrpPaise = firstVariant?.mrpInPaise ?? pricePaise
  const price = Math.round(pricePaise / 100)
  const mrp = Math.max(price, Math.round(mrpPaise / 100))
  const discountPercent = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0

  const colorMap = new Map<string, ColorVariant>()
  const sizeSet = new Set<string>()

  for (const v of variants) {
    if (v.colour) {
      colorMap.set(v.colour, {
        name: v.colour,
        hex: v.colourHex || "#1E293B",
      })
    }
    if (v.size) {
      sizeSet.add(v.size)
    }
  }

  const colors: ColorVariant[] =
    colorMap.size > 0 ? Array.from(colorMap.values()) : [{ name: "Classic Black", hex: "#111827" }]
  const sizes = sizeSet.size > 0 ? Array.from(sizeSet) : ["S", "M", "L", "XL"]

  const imageUrls: string[] = []
  const mainUrl = resolveMediaUrl(item.mainImage?.url)
  if (mainUrl) imageUrls.push(mainUrl)
  if (Array.isArray(item.gallery)) {
    for (const g of item.gallery) {
      const u = resolveMediaUrl(g?.url)
      if (u && !imageUrls.includes(u)) imageUrls.push(u)
    }
  }
  if (imageUrls.length === 0) {
    imageUrls.push(FALLBACK_PRODUCT_IMAGE)
  }

  const brandName = item.seller?.displayName || item.brand || "THE EDIT"
  const brandId = item.seller?.slug || brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  const categorySlug = normalizeCategorySlug(item.category?.slug)
  const categoryLabel = item.category?.name || "Apparel"

  return {
    id: item.documentId || `strapi-${item.id}`,
    slug: item.slug,
    name: item.title,
    brandId,
    brandName,
    gender: normalizeGender(item.gender),
    category: categorySlug,
    categoryLabel,
    price,
    mrp,
    discountPercent,
    rating: 4.5,
    reviewCount: 0,
    badge: item.featured ? "BESTSELLER" : discountPercent >= 25 ? "SALE" : "NEW",
    isNewArrival: true,
    isBestSeller: Boolean(item.featured),
    isTrending: Boolean(item.featured),
    colors,
    sizes,
    fit: normalizeFit(item.fit),
    fabric: item.fabric || "Cotton Blend",
    description: item.description || `${item.title} by ${brandName}.`,
    care: ["Machine wash cold", "Do not bleach", "Line dry in shade"],
    specifications: {
      Fit: normalizeFit(item.fit),
      Fabric: item.fabric || "Cotton Blend",
      Brand: brandName,
      ...(item.productType ? { Type: item.productType } : {}),
    },
    images: imageUrls,
    collections: [],
    tags: [categoryLabel.toLowerCase(), brandName.toLowerCase()],
  }
}

async function fetchStrapi<T>(path: string): Promise<T | null> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }
    if (STRAPI_API_TOKEN) {
      headers.Authorization = `Bearer ${STRAPI_API_TOKEN}`
    }
    const res = await fetch(`${STRAPI_URL.replace(/\/$/, "")}${path}`, {
      headers,
      next: { revalidate: 30 },
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export async function getStorefrontCatalog(): Promise<StorefrontCatalog> {
  const [productsRes, categoriesRes] = await Promise.all([
    fetchStrapi<{ data?: StrapiProduct[] }>(
      "/api/products?populate[0]=seller&populate[1]=category&populate[2]=mainImage&populate[3]=gallery&populate[4]=variants&pagination[pageSize]=100"
    ),
    fetchStrapi<{ data?: StrapiCategory[] }>(
      "/api/categories?populate[0]=image&sort=sortOrder:asc&pagination[pageSize]=50"
    ),
  ])

  const strapiProducts = Array.isArray(productsRes?.data)
    ? productsRes.data.map(mapStrapiProductToProduct)
    : []

  const strapiCategories: CategoryTile[] = Array.isArray(categoriesRes?.data)
    ? categoriesRes.data
        .filter((c) => c.slug && VALID_CATEGORY_SLUGS.has(c.slug as CategorySlug))
        .map((c) => {
          const fallbackTile = CATEGORY_TILES.find((t) => t.slug === c.slug)
          return {
            slug: c.slug as CategorySlug,
            label: c.name || fallbackTile?.label || c.slug || "Category",
            image: resolveMediaUrl(c.image?.url) || fallbackTile?.image || FALLBACK_PRODUCT_IMAGE,
            description: c.description || fallbackTile?.description || "",
            genderHint: fallbackTile?.genderHint,
          }
        })
    : []

  if (strapiProducts.length === 0) {
    return {
      products: PRODUCTS,
      brands: BRANDS,
      categories: strapiCategories.length > 0 ? strapiCategories : CATEGORY_TILES,
      source: "fallback",
    }
  }

  // Merge Strapi products first, followed by static demo products not duplicated by slug
  const strapiSlugs = new Set(strapiProducts.map((p) => p.slug))
  const mergedProducts = [
    ...strapiProducts,
    ...PRODUCTS.filter((p) => !strapiSlugs.has(p.slug)),
  ]

  const brandMap = new Map<string, Brand>()
  for (const b of BRANDS) {
    brandMap.set(b.id, b)
  }
  for (const p of strapiProducts) {
    if (!brandMap.has(p.brandId)) {
      brandMap.set(p.brandId, {
        id: p.brandId,
        name: p.brandName,
        tagline: "Independent Label on THE EDIT",
        origin: "India",
        description: `Curated styles from ${p.brandName}.`,
        aesthetic: "Contemporary",
        heroImage: p.images[0] || FALLBACK_BRAND_IMAGE,
        featuredCount: 1,
      })
    }
  }

  return {
    products: mergedProducts,
    brands: Array.from(brandMap.values()),
    categories: strapiCategories.length > 0 ? strapiCategories : CATEGORY_TILES,
    source: "strapi",
  }
}

export async function getStrapiProductBySlug(slug: string): Promise<Product | undefined> {
  const res = await fetchStrapi<{ data?: StrapiProduct[] }>(
    `/api/products?filters[slug][$eq]=${encodeURIComponent(
      slug
    )}&populate[0]=seller&populate[1]=category&populate[2]=mainImage&populate[3]=gallery&populate[4]=variants`
  )
  const first = res?.data?.[0]
  if (first) {
    return mapStrapiProductToProduct(first)
  }
  return getStaticProductBySlug(slug)
}
