"use client"

import { ReactNode } from "react"
import { motion } from "framer-motion"
import PlatformMark from "@/app/components/PlatformMark"
import type { PlatformMeta } from "@/lib/navigation"

export default function PageHeader({
  title,
  subtitle,
  eyebrow,
  platform,
  status,
  actions,
}: {
  title: string
  subtitle?: string
  eyebrow?: string
  platform?: PlatformMeta
  status?: ReactNode
  actions?: ReactNode
  /** Legacy props kept so older call sites still type-check. */
  icon?: ReactNode
  iconClass?: string
  accentBgClass?: string
}) {
  return (
    <header className="relative mb-8 border-b border-border pb-6">
      <div className="relative z-10 flex flex-wrap items-start gap-x-5 gap-y-4">
        {platform && <PlatformMark platform={platform} size="lg" className="mt-1" />}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase leading-none text-muted-foreground">
            {eyebrow && <span>{eyebrow}</span>}
            {platform && (
              <>
                <span className="text-border-strong">/</span>
                <span>{platform.tagline}</span>
              </>
            )}
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 text-[30px] font-semibold leading-[1.12] tracking-normal text-foreground sm:text-[34px]"
          >
            {title}
          </motion.h1>
          {subtitle && (
            <p className="mt-2 max-w-[64ch] text-[13px] leading-6 text-muted-foreground">{subtitle}</p>
          )}
          {status && <div className="mt-3 flex flex-wrap items-center gap-2">{status}</div>}
        </div>

        {actions && (
          <div className="relative z-20 flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            {actions}
          </div>
        )}
      </div>
    </header>
  )
}
