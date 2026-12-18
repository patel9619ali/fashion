import { Suspense } from "react"
import { notFound } from "next/navigation"
import { CatalogView } from "@/components/catalog-view"
import { getStorefrontCatalog } from "@/lib/strapi"
import { CategorySlug } from "@/lib/types"

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { categories } = await getStorefrontCatalog()
  const category = categories.find((c) => c.slug === slug)
  if (!category) notFound()

  return (
    <Suspense fallback={<div className="p-10 text-xs text-muted-foreground">Loading {category.label}...</div>}>
      <CatalogView
        title={category.label}
        description={category.description}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/new-arrivals" },
          { label: category.label },
        ]}
        presetCategory={category.slug as CategorySlug}
      />
    </Suspense>
  )
}
