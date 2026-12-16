import { Suspense } from "react"
import { CatalogView } from "@/components/catalog-view"

export default function SalePage() {
  return (
    <Suspense fallback={<div className="p-10 text-xs text-muted-foreground">Loading Seasonal Sale...</div>}>
      <CatalogView
        title="Seasonal Sale"
        description="Selected archive pieces and seasonal essentials at 25% or more off MRP while stocks last."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Sale" }]}
        presetSaleOnly
      />
    </Suspense>
  )
}
