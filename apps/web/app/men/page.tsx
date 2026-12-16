import { Suspense } from "react"
import { CatalogView } from "@/components/catalog-view"

export default function MenPage() {
  return (
    <Suspense fallback={<div className="p-10 text-xs text-muted-foreground">Loading Men&apos;s Edit...</div>}>
      <CatalogView
        title="Men's Edit"
        description="Structured shirting, heavyweight organic jersey, selvedge-inspired denim, and modern utility outerwear from independent labels."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Men" }]}
        presetGender="men"
      />
    </Suspense>
  )
}
