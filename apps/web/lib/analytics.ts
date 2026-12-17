import { CartItem, Order, Product } from "./types"

export const ANALYTICS_CURRENCY = "INR" as const
export const CONSENT_STORAGE_KEY = "the_edit_consent_v1"

export type ConsentStatus = "granted" | "denied"

export interface ConsentPreferences {
  analytics_storage: ConsentStatus
  ad_storage: ConsentStatus
  ad_user_data: ConsentStatus
  ad_personalization: ConsentStatus
  updatedAt: string
}

export interface Ga4Item {
  item_id: string
  item_name: string
  item_brand: string
  item_category: string
  item_variant?: string
  price: number
  quantity: number
  index?: number
  item_list_name?: string
}

export interface MetaContent {
  id: string
  quantity: number
  item_price: number
}

export interface MetaPayload {
  event_name:
    | "PageView"
    | "ViewContent"
    | "Search"
    | "AddToWishlist"
    | "AddToCart"
    | "InitiateCheckout"
    | "AddPaymentInfo"
    | "DemoCheckoutCompleted"
  content_ids?: string[]
  contents?: MetaContent[]
  content_type?: "product"
  content_name?: string
  content_category?: string
  search_string?: string
  value?: number
  currency?: typeof ANALYTICS_CURRENCY
  num_items?: number
  is_demo?: boolean
}

export type EcommerceEventName =
  | "page_view"
  | "view_item_list"
  | "select_item"
  | "view_item"
  | "search"
  | "add_to_wishlist"
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "add_shipping_info"
  | "add_payment_info"
  | "demo_checkout_completed"

export interface EcommerceEventData {
  items?: Ga4Item[]
  value?: number
  currency?: typeof ANALYTICS_CURRENCY
  item_list_id?: string
  item_list_name?: string
  search_term?: string
  coupon?: string
  shipping_tier?: string
  payment_type?: string
  page_path?: string
  page_location?: string
  page_title?: string
  item_count?: number
  is_demo?: boolean
  meta_event_name?: MetaPayload["event_name"]
}

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[]
    gtag?: (...args: unknown[]) => void
  }
}

export function isValidGtmId(gtmId: string | undefined): gtmId is string {
  if (!gtmId) return false
  const trimmed = gtmId.trim()
  return /^GTM-[A-Z0-9]+$/i.test(trimmed) && trimmed.toUpperCase() !== "GTM-XXXXXXXX"
}

function ensureDataLayer(): Record<string, unknown>[] | null {
  if (typeof window === "undefined") return null
  window.dataLayer = window.dataLayer || []
  return window.dataLayer
}

export function calculateItemsValue(items: Ga4Item[]): number {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return Math.round(total * 100) / 100
}

export function mapProductToGa4Item(
  product: Product,
  options?: {
    variant?: string
    quantity?: number
    index?: number
    listName?: string
  }
): Ga4Item {
  const defaultColor = product.colors[0]?.name
  const variant = options?.variant ?? defaultColor

  return {
    item_id: product.id,
    item_name: product.name,
    item_brand: product.brandName,
    item_category: `${product.gender}/${product.categoryLabel}`,
    ...(variant ? { item_variant: variant } : {}),
    price: product.price,
    quantity: options?.quantity ?? 1,
    ...(typeof options?.index === "number" ? { index: options.index } : {}),
    ...(options?.listName ? { item_list_name: options.listName } : {}),
  }
}

export function mapCartItemToGa4Item(
  item: CartItem,
  options?: {
    index?: number
    quantityOverride?: number
    category?: string
  }
): Ga4Item {
  return {
    item_id: item.productId,
    item_name: item.name,
    item_brand: item.brandName,
    item_category: options?.category ?? "Apparel",
    item_variant: `${item.color.name} / ${item.size}`,
    price: item.price,
    quantity: options?.quantityOverride ?? item.quantity,
    ...(typeof options?.index === "number" ? { index: options.index } : {}),
  }
}

export function mapOrderToGa4Items(order: Order): Ga4Item[] {
  return order.items.map((item, idx) => ({
    item_id: item.productId,
    item_name: item.name,
    item_brand: item.brandName,
    item_category: "Apparel",
    item_variant: `${item.color} / ${item.size}`,
    price: item.price,
    quantity: item.quantity,
    index: idx,
  }))
}

export function buildMetaPayload(
  eventName: MetaPayload["event_name"],
  items: Ga4Item[] = [],
  extra?: Partial<MetaPayload>
): MetaPayload {
  const contents: MetaContent[] = items.map((item) => ({
    id: item.item_id,
    quantity: item.quantity,
    item_price: item.price,
  }))
  const content_ids = Array.from(new Set(items.map((item) => item.item_id)))
  const value = extra?.value ?? calculateItemsValue(items)
  const num_items = items.reduce((sum, item) => sum + item.quantity, 0)

  return {
    event_name: eventName,
    ...(content_ids.length > 0 ? { content_ids } : {}),
    ...(contents.length > 0 ? { contents } : {}),
    ...(items.length > 0 ? { content_type: "product" as const } : {}),
    ...(items.length > 0 ? { value, currency: ANALYTICS_CURRENCY, num_items } : {}),
    ...extra,
  }
}

const GA4_ECOMMERCE_EVENTS = new Set<EcommerceEventName>([
  "view_item_list",
  "select_item",
  "view_item",
  "add_to_wishlist",
  "add_to_cart",
  "remove_from_cart",
  "view_cart",
  "begin_checkout",
  "add_shipping_info",
  "add_payment_info",
])

/**
 * Central typed ecommerce tracking helper.
 * Pushes GA4-recommended ecommerce payloads and Meta Pixel helper objects into window.dataLayer.
 * Never sends PII (names, emails, phones, addresses, payment details).
 * Never emits GA4 `purchase` or Meta `Purchase` for demo orders.
 */
export function trackEcommerceEvent(
  eventName: EcommerceEventName,
  eventData: EcommerceEventData = {}
): void {
  const dataLayer = ensureDataLayer()
  if (!dataLayer) return

  if (eventName === "page_view") {
    dataLayer.push({
      event: "page_view",
      page_path: eventData.page_path ?? window.location.pathname,
      page_location: eventData.page_location ?? window.location.href,
      page_title: eventData.page_title ?? document.title,
      meta: buildMetaPayload("PageView"),
    })
    return
  }

  if (eventName === "search") {
    const searchTerm = (eventData.search_term ?? "").trim()
    if (!searchTerm) return
    dataLayer.push({
      event: "search",
      search_term: searchTerm,
      meta: buildMetaPayload("Search", [], { search_string: searchTerm }),
    })
    return
  }

  const items = eventData.items ?? []
  const computedValue =
    typeof eventData.value === "number" ? eventData.value : calculateItemsValue(items)

  if (eventName === "demo_checkout_completed") {
    const itemCount =
      eventData.item_count ?? items.reduce((sum, item) => sum + item.quantity, 0)

    dataLayer.push({ ecommerce: null })
    dataLayer.push({
      event: "demo_checkout_completed",
      demo_order: {
        is_demo: true,
        currency: ANALYTICS_CURRENCY,
        item_count: itemCount,
        demo_value: computedValue,
        ...(eventData.payment_type ? { payment_type: eventData.payment_type } : {}),
        ...(eventData.shipping_tier ? { shipping_tier: eventData.shipping_tier } : {}),
        ...(eventData.coupon ? { coupon: eventData.coupon } : {}),
        items,
      },
      meta: buildMetaPayload("DemoCheckoutCompleted", items, {
        value: computedValue,
        num_items: itemCount,
        is_demo: true,
      }),
    })
    return
  }

  if (GA4_ECOMMERCE_EVENTS.has(eventName)) {
    // Clear previous ecommerce object per Google's GTM specification
    dataLayer.push({ ecommerce: null })

    const ecommercePayload: Record<string, unknown> = {
      currency: eventData.currency ?? ANALYTICS_CURRENCY,
      items,
    }

    if (eventName !== "view_item_list" && eventName !== "select_item") {
      ecommercePayload.value = computedValue
    }
    if (eventData.item_list_id) ecommercePayload.item_list_id = eventData.item_list_id
    if (eventData.item_list_name) ecommercePayload.item_list_name = eventData.item_list_name
    if (eventData.coupon) ecommercePayload.coupon = eventData.coupon
    if (eventData.shipping_tier) ecommercePayload.shipping_tier = eventData.shipping_tier
    if (eventData.payment_type) ecommercePayload.payment_type = eventData.payment_type

    const metaEventMap: Partial<Record<EcommerceEventName, MetaPayload["event_name"]>> = {
      view_item: "ViewContent",
      add_to_wishlist: "AddToWishlist",
      add_to_cart: "AddToCart",
      begin_checkout: "InitiateCheckout",
      add_payment_info: "AddPaymentInfo",
    }

    const metaEventName = eventData.meta_event_name ?? metaEventMap[eventName]

    dataLayer.push({
      event: eventName,
      ecommerce: ecommercePayload,
      ...(metaEventName
        ? {
            meta: buildMetaPayload(metaEventName, items, {
              value: computedValue,
              ...(eventName === "view_item" && items[0]
                ? {
                    content_name: items[0].item_name,
                    content_category: items[0].item_category,
                  }
                : {}),
            }),
          }
        : {}),
    })
  }
}

export function getSavedConsent(): ConsentPreferences | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ConsentPreferences
    if (
      parsed &&
      (parsed.analytics_storage === "granted" || parsed.analytics_storage === "denied") &&
      (parsed.ad_storage === "granted" || parsed.ad_storage === "denied")
    ) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export function updateConsentPreferences(prefs: Omit<ConsentPreferences, "updatedAt">): void {
  if (typeof window === "undefined") return
  const payload: ConsentPreferences = {
    ...prefs,
    updatedAt: new Date().toISOString(),
  }

  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // ignore storage errors
  }

  const dataLayer = ensureDataLayer()
  if (dataLayer) {
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: prefs.analytics_storage,
        ad_storage: prefs.ad_storage,
        ad_user_data: prefs.ad_user_data,
        ad_personalization: prefs.ad_personalization,
      })
    } else {
      dataLayer.push([
        "consent",
        "update",
        {
          analytics_storage: prefs.analytics_storage,
          ad_storage: prefs.ad_storage,
          ad_user_data: prefs.ad_user_data,
          ad_personalization: prefs.ad_personalization,
        },
      ] as unknown as Record<string, unknown>)
    }
    dataLayer.push({
      event: "consent_updated",
      consent_state: {
        analytics_storage: prefs.analytics_storage,
        ad_storage: prefs.ad_storage,
        ad_user_data: prefs.ad_user_data,
        ad_personalization: prefs.ad_personalization,
      },
    })
  }
}
