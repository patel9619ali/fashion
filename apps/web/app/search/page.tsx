import { Suspense } from "react"
import { CatalogView } from "@/components/catalog-view"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q = "" } = await searchParams

  return (
    <Suspense fallback={<div className="p-10 text-xs text-muted-foreground">Searching...</div>}>
      <CatalogView
        title={q ? `Results for "${q}"` : "All Products"}
        description={
          q
            ? `Showing curated pieces matching "${q}" across our multi-brand catalogue.`
            : "Explore our complete multi-brand fashion catalogue."
        }
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Search" }]}
        initialQuery={q}
      />
    </Suspense>
  )
}
