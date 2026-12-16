"use client"

import * as React from "react"

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80"

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string
  alt: string
}

export function SafeImage({ src, alt, className = "", ...props }: SafeImageProps) {
  const [imgSrc, setImgSrc] = React.useState(src || FALLBACK_IMAGE)

  React.useEffect(() => {
    setImgSrc(src || FALLBACK_IMAGE)
  }, [src])

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading={props.loading ?? "lazy"}
      decoding="async"
      onError={() => {
        if (imgSrc !== FALLBACK_IMAGE) {
          setImgSrc(FALLBACK_IMAGE)
        }
      }}
      className={className}
      {...props}
    />
  )
}
