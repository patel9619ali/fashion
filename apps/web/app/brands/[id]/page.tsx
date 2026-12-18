import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getStorefrontCatalog } from "@/lib/strapi"
import { CatalogView } from "@/components/catalog-view"

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { brands } = await getStorefrontCatalog()
  const brand = brands.find((b) => b.id === id)
  if (!brand) notFound()

  return (
    <Suspense fallback={<div className="p-10 text-xs text-muted-foreground">Loading {brand.name}...</div>}>
      <CatalogView
        title={brand.name}
        description={`${brand.tagline} ${brand.description}`}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Brands", href: "/brands" },
          { label: brand.name },
        ]}
        presetBrandId={brand.id}
      />
    </Suspense>
  )
}
