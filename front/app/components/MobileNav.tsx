"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { X } from "lucide-react"
import { BrandLockup } from "@/app/components/Brand"
import NavList from "@/app/components/NavList"

export default function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()

  useEffect(() => {
    onClose()
  }, [pathname, onClose])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="关闭导航"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] lg:hidden"
          />
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
            className="fixed inset-y-0 left-0 z-50 flex w-[288px] max-w-[86vw] flex-col bg-[#0e110e] text-white lg:hidden"
          >
            <div className="flex h-[72px] items-center justify-between border-b border-white/[0.08] px-5">
              <BrandLockup />
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭导航"
                className="grid h-8 w-8 place-items-center rounded-[5px] text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <NavList />
            </div>
            <div className="border-t border-white/[0.08] p-5">
              <p className="font-mono text-[9px] uppercase text-white/25">get jobs · local build</p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
