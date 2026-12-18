"use client"

import * as React from "react"
import { BRANDS } from "./data/brands"
import { CATEGORY_TILES } from "./data/collections"
import { PRODUCTS } from "./data/products"
import type { StorefrontCatalog } from "./strapi"
import { Brand, CategoryTile, Product } from "./types"

const DEFAULT_CATALOG: StorefrontCatalog = {
  products: PRODUCTS,
  brands: BRANDS,
  categories: CATEGORY_TILES,
  source: "fallback",
}

const CatalogContext = React.createContext<StorefrontCatalog>(DEFAULT_CATALOG)

export function CatalogProvider({
  initialCatalog,
  children,
}: {
  initialCatalog?: StorefrontCatalog
  children: React.ReactNode
}) {
  const value = initialCatalog ?? DEFAULT_CATALOG
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog(): {
  products: Product[]
  brands: Brand[]
  categories: CategoryTile[]
  source: "strapi" | "fallback"
} {
  return React.useContext(CatalogContext)
}
