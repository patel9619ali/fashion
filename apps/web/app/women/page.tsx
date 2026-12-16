import { Suspense } from "react"
import { CatalogView } from "@/components/catalog-view"

export default function WomenPage() {
  return (
    <Suspense fallback={<div className="p-10 text-xs text-muted-foreground">Loading Women&apos;s Edit...</div>}>
      <CatalogView
        title="Women's Edit"
        description="Fluid linen co-ord sets, bias-cut slip dresses, tailored trousers, and sculptural knitwear curated for effortless dressing."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Women" }]}
        presetGender="women"
      />
    </Suspense>
  )
}
