import type { MetadataRoute } from "next"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fashion-kappa-blush.vercel.app"

const STATIC_ROUTES = [
  "",
  "/men",
  "/women",
  "/kids",
  "/new-arrivals",
  "/sale",
  "/brands",
  "/search",
]

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }))
}
