export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col bg-white border border-[#F0F0F2] rounded-[4px] overflow-hidden">
      <div className="aspect-[3/4] w-full animate-pulse bg-[#F0F0F3]" />
      <div className="p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-20 animate-pulse rounded bg-[#EAEAEC]" />
          <div className="h-3.5 w-3.5 animate-pulse rounded-full bg-[#EAEAEC]" />
        </div>
        <div className="h-2.5 w-4/5 animate-pulse rounded bg-[#F5F5F6]" />
        <div className="flex items-center gap-2 pt-0.5">
          <div className="h-3 w-12 animate-pulse rounded bg-[#EAEAEC]" />
          <div className="h-2.5 w-10 animate-pulse rounded bg-[#F5F5F6]" />
        </div>
        <div className="flex gap-1.5 pt-1">
          <div className="h-3 w-3 animate-pulse rounded-full bg-[#EAEAEC]" />
          <div className="h-3 w-3 animate-pulse rounded-full bg-[#EAEAEC]" />
          <div className="h-3 w-3 animate-pulse rounded-full bg-[#EAEAEC]" />
        </div>
      </div>
    </div>
  )
}

export function HomeSkeleton() {
  return (
    <div className="w-full bg-white" aria-busy="true" aria-label="Loading homepage">
      {/* Offer strip skeleton */}
      <div className="h-9 w-full animate-pulse bg-[#282C3F]/15" />

      {/* Desktop Split Hero + Mobile Hero Skeleton */}
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-8 h-[390px] sm:h-[420px] xl:h-[450px] rounded-2xl animate-pulse bg-[#EAECEF]" />
          <div className="hidden lg:flex lg:col-span-4 flex-col gap-3.5 h-[420px] xl:h-[450px]">
            <div className="flex-1 rounded-2xl animate-pulse bg-[#EAECEF]" />
            <div className="flex-1 rounded-2xl animate-pulse bg-[#EAECEF]" />
          </div>
        </div>
      </div>

      {/* Perks strip skeleton */}
      <div className="mt-4 border-y border-[#EAEAEC] bg-[#FAFAFB] py-3">
        <div className="mx-auto max-w-[1440px] grid grid-cols-2 sm:grid-cols-4 gap-4 px-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="mx-auto h-3 w-32 animate-pulse rounded bg-[#EAEAEC]" />
          ))}
        </div>
      </div>

      {/* Second section: Category shortcuts skeleton */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-5">
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3 sm:gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="w-full aspect-square rounded-xl animate-pulse bg-[#F0F0F3]" />
              <div className="h-2.5 w-12 animate-pulse rounded bg-[#EAEAEC]" />
            </div>
          ))}
        </div>
      </div>

      {/* Product row skeleton */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6">
        <div className="h-5 w-48 animate-pulse rounded bg-[#EAEAEC] mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function CatalogSkeleton() {
  return (
    <div
      className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 py-5 sm:py-8"
      aria-busy="true"
      aria-label="Loading collection"
    >
      <div className="h-3 w-40 animate-pulse rounded bg-[#EAEAEC] mb-3" />
      <div className="h-7 w-64 animate-pulse rounded bg-[#EAEAEC] mb-2" />
      <div className="h-3.5 w-80 max-w-full animate-pulse rounded bg-[#F5F5F6] mb-6" />

      {/* Filter pills skeleton */}
      <div className="flex items-center gap-2 overflow-hidden pb-4 mb-5 border-b border-[#EAEAEC]">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-8 w-20 shrink-0 animate-pulse rounded-full bg-[#F0F0F3]" />
        ))}
      </div>

      {/* Product grid skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div
      className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 py-5 sm:py-8"
      aria-busy="true"
      aria-label="Loading product"
    >
      <div className="h-3 w-48 animate-pulse rounded bg-[#EAEAEC] mb-5" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="aspect-[3/4] animate-pulse rounded-lg bg-[#F0F0F3]" />
          <div className="hidden sm:block aspect-[3/4] animate-pulse rounded-lg bg-[#F0F0F3]" />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="h-4 w-28 animate-pulse rounded bg-[#EAEAEC]" />
          <div className="h-7 w-4/5 animate-pulse rounded bg-[#EAEAEC]" />
          <div className="h-6 w-40 animate-pulse rounded bg-[#F0F0F3]" />
          <div className="pt-2 space-y-2">
            <div className="h-3 w-24 animate-pulse rounded bg-[#EAEAEC]" />
            <div className="flex gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 w-12 animate-pulse rounded bg-[#F0F0F3]" />
              ))}
            </div>
          </div>
          <div className="pt-3 flex gap-3">
            <div className="h-12 flex-1 animate-pulse rounded bg-[#FF3F6C]/25" />
            <div className="h-12 w-32 animate-pulse rounded bg-[#F0F0F3]" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function GenericPageSkeleton() {
  return (
    <div
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="h-7 w-56 animate-pulse rounded bg-[#EAEAEC] mb-2" />
      <div className="h-3.5 w-72 animate-pulse rounded bg-[#F5F5F6] mb-6" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-xl bg-[#F0F0F3]" />
        ))}
      </div>
    </div>
  )
}
