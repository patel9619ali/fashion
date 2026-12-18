import { notFound } from "next/navigation"
import { getStrapiProductBySlug } from "@/lib/strapi"
import { ProductDetailView } from "@/components/product-detail-view"

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getStrapiProductBySlug(slug)
  if (!product) notFound()

  return <ProductDetailView product={product} />
}
