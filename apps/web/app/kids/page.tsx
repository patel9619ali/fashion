import { Suspense } from "react"
import { CatalogView } from "@/components/catalog-view"

export default function KidsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-xs text-muted-foreground">Loading Kids&apos; Edit...</div>}>
      <CatalogView
        title="Kids' Edit"
        description="GOTS organic cotton tees, softened linen play sets, and durable everyday layers crafted for movement."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Kids" }]}
        presetGender="kids"
      />
    </Suspense>
  )
}
