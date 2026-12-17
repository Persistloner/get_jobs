"use client"

import { usePathname } from "next/navigation"
import { ReactNode } from "react"
import { motion } from "framer-motion"
import { platformFromPath } from "@/lib/navigation"

export default function ContentArea({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const platform = platformFromPath(pathname)

  return (
    <main className="relative min-h-[calc(100vh-52px)] flex-1 overflow-hidden">
      <div className="page-field pointer-events-none absolute inset-0" aria-hidden="true" />
      {platform && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[340px]"
          style={{
            background: `radial-gradient(ellipse 55% 65% at 18% 0%, ${platform.softColor}, transparent 72%)`,
          }}
        />
      )}

      <div className="relative mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </div>
    </main>
  )
}
