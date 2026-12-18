import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getStorefrontCatalog } from "@/lib/strapi"
import { SafeImage } from "@/components/safe-image"

export default async function BrandsDirectoryPage() {
  const { brands } = await getStorefrontCatalog()
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 pb-24 md:pb-16">
      <div className="border-b border-border pb-6 mb-10">
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          Curated Partners
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-medium mt-1">
          Our Brands
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-2xl">
          Six independent labels bringing distinct points of view on tailoring, natural
          fibres, and everyday silhouettes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={`/brands/${brand.id}`}
            className="group border border-border bg-card overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
              <SafeImage
                src={brand.heroImage}
                alt={brand.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-3 left-3 bg-background/90 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em]">
                {brand.origin}
              </span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-accent font-medium">
                  {brand.aesthetic}
                </p>
                <h2 className="font-heading text-2xl font-medium tracking-[0.06em] mt-1">
                  {brand.name}
                </h2>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  {brand.description}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs font-medium">
                <span>Explore {brand.name}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
