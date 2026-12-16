"use client"

import * as React from "react"

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80"

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string
  alt: string
}

export function SafeImage({ src, alt, className = "", onLoad, ...props }: SafeImageProps) {
  const [imgSrc, setImgSrc] = React.useState(src || FALLBACK_IMAGE)
  const [loaded, setLoaded] = React.useState(false)

  React.useEffect(() => {
    setImgSrc(src || FALLBACK_IMAGE)
    setLoaded(false)
  }, [src])

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading={props.loading ?? "lazy"}
      decoding="async"
      onLoad={(e) => {
        setLoaded(true)
        onLoad?.(e)
      }}
      onError={() => {
        if (imgSrc !== FALLBACK_IMAGE) {
          setImgSrc(FALLBACK_IMAGE)
        }
        setLoaded(true)
      }}
      className={`${className} transition-opacity duration-300 ${
        loaded ? "opacity-100" : "opacity-85 bg-[#F0F0F3]"
      }`}
      {...props}
    />
  )
}
