"use client"

import { AnimatePresence, motion } from "motion/react"
import { Check } from "lucide-react"
import { useStore } from "@/lib/store"

export function ToastBanner() {
  const { toastMessage } = useStore()

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2 bg-foreground text-background px-4 py-2.5 text-xs tracking-wide shadow-lg"
        >
          <Check className="h-3.5 w-3.5 text-accent-foreground shrink-0" />
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
