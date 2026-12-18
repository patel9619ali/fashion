import type { Metadata } from "next"
import { Suspense } from "react"
import { Geist_Mono, Noto_Sans, Plus_Jakarta_Sans } from "next/font/google"

import "@workspace/ui/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@workspace/ui/lib/utils"
import { StoreProvider } from "@/lib/store"
import { AnnouncementBar } from "@/components/announcement-bar"
import { Header } from "@/components/header"
import { SearchOverlay } from "@/components/search-overlay"
import { CartDrawer } from "@/components/cart-drawer"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import { Footer } from "@/components/footer"
import { ToastBanner } from "@/components/toast-banner"
import { LocationModal } from "@/components/location-modal"
import { NavigationLoader } from "@/components/navigation-loader"
import { GtmHeadScript, GtmNoScript } from "@/components/gtm-script"
import { AnalyticsProvider } from "@/components/analytics-provider"
import { ConsentBanner } from "@/components/consent-banner"
import { CatalogProvider } from "@/lib/catalog-context"
import { getStorefrontCatalog } from "@/lib/strapi"

const plusJakartaHeading = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-heading",
})

const notoSans = Noto_Sans({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "THE EDIT — Discover Your Style | Curated Multi-Brand Fashion Marketplace",
  description:
    "Discover thoughtfully selected fashion from emerging and independent clothing brands in one curated destination.",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const catalog = await getStorefrontCatalog()

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        notoSans.variable,
        plusJakartaHeading.variable
      )}
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <GtmHeadScript />
        <GtmNoScript />
        <ThemeProvider>
          <CatalogProvider initialCatalog={catalog}>
            <StoreProvider>
            <Suspense fallback={null}>
              <NavigationLoader />
              <AnalyticsProvider />
            </Suspense>
            <AnnouncementBar />
            <Header />
            <main className="flex-1 min-w-0 w-full">{children}</main>
            <Footer />
            <MobileBottomNav />
            <SearchOverlay />
            <CartDrawer />
            <LocationModal />
            <ToastBanner />
            <ConsentBanner />
            </StoreProvider>
          </CatalogProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
