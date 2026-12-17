import Script from "next/script"
import { CONSENT_STORAGE_KEY, isValidGtmId } from "@/lib/analytics"

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-TMM7WLMQ"

export function GtmHeadScript() {
  const validGtm = isValidGtmId(GTM_ID)

  return (
    <>
      <Script id="gtm-consent-init" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = window.gtag || gtag;
          gtag('js', new Date());
          var savedConsent = null;
          try {
            var raw = window.localStorage.getItem('${CONSENT_STORAGE_KEY}');
            if (raw) savedConsent = JSON.parse(raw);
          } catch (e) {}
          gtag('consent', 'default', {
            analytics_storage: (savedConsent && savedConsent.analytics_storage) || 'denied',
            ad_storage: (savedConsent && savedConsent.ad_storage) || 'denied',
            ad_user_data: (savedConsent && savedConsent.ad_user_data) || 'denied',
            ad_personalization: (savedConsent && savedConsent.ad_personalization) || 'denied',
            wait_for_update: 500
          });
        `}
      </Script>
      {validGtm && (
        <Script id="gtm-loader" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GTM_ID}');
          `}
        </Script>
      )}
    </>
  )
}

export function GtmNoScript() {
  if (!isValidGtmId(GTM_ID)) return null

  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  )
}
