"use client"

import * as React from "react"
import { usePathname, useSearchParams } from "next/navigation"

export function NavigationLoader() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [progress, setProgress] = React.useState(0)
  const [visible, setVisible] = React.useState(false)
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const hideRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const finish = React.useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    setProgress(100)
    if (hideRef.current) clearTimeout(hideRef.current)
    hideRef.current = setTimeout(() => {
      setVisible(false)
      setProgress(0)
    }, 220)
  }, [])

  React.useEffect(() => {
    finish()
  }, [pathname, searchParams, finish])

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = (e.target as HTMLElement | null)?.closest("a")
      if (!target) return
      const href = target.getAttribute("href")
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        target.target === "_blank" ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return
      }

      const currentFull = `${window.location.pathname}${window.location.search}`
      if (href === currentFull) return

      if (hideRef.current) clearTimeout(hideRef.current)
      if (timerRef.current) clearInterval(timerRef.current)

      setVisible(true)
      setProgress(22)
      timerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 88) return prev
          return prev + Math.max(2, (90 - prev) * 0.18)
        })
      }, 120)
    }

    document.addEventListener("click", handleClick, true)
    return () => {
      document.removeEventListener("click", handleClick, true)
      if (timerRef.current) clearInterval(timerRef.current)
      if (hideRef.current) clearTimeout(hideRef.current)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-[100] h-[3px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#FF3F6C] via-[#FF6E8E] to-[#FF905A] shadow-[0_0_8px_rgba(255,63,108,0.65)] transition-[width,opacity] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
