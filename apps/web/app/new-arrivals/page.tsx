import { Suspense } from "react"
import { CatalogView } from "@/components/catalog-view"

export default function NewArrivalsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-xs text-muted-foreground">Loading New Arrivals...</div>}>
      <CatalogView
        title="New Arrivals"
        description="The latest seasonal drops from NORTHLINE, STUDIO 08, FARAK, FORM & THREAD, MORROW, and OFFDUTY CLUB."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "New Arrivals" }]}
        presetNewOnly
      />
    </Suspense>
  )
}
