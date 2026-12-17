"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { BrandLockup } from "@/app/components/Brand"
import { useTheme } from "@/app/components/ThemeProvider"
import NavList from "@/app/components/NavList"
import { useHealth } from "@/lib/use-health"
import { cn } from "@/lib/utils"

const HEALTH_LABEL = {
  up: "服务在线",
  degraded: "服务降级",
  down: "服务异常",
  unknown: "未连接",
} as const

const HEALTH_DOT = {
  up: "bg-accent",
  degraded: "bg-warning",
  down: "bg-destructive",
  unknown: "bg-white/30",
} as const

export default function Sidebar() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const { health, latency } = useHealth()

  useEffect(() => setMounted(true), [])

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-white/[0.06] bg-[#0e110e] text-white lg:flex">
      {/* Fine engineering grid, barely visible */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "linear-gradient(to bottom, #000, transparent 55%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000, transparent 55%)",
        }}
      />

      <div className="relative flex h-[72px] shrink-0 items-center border-b border-white/[0.08] px-5">
        <BrandLockup />
      </div>

      <div className="relative flex-1 overflow-y-auto px-6 py-6">
        <NavList />
      </div>

      <div className="relative shrink-0 space-y-3 border-t border-white/[0.08] p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-1.5 w-1.5">
              {health === "up" && (
                <span className="absolute inset-0 rounded-full bg-accent opacity-60 motion-safe:animate-signal-ping" />
              )}
              <span className={cn("relative h-1.5 w-1.5 rounded-full", HEALTH_DOT[health])} />
            </span>
            <span className="text-[11px] font-medium text-[#aeb6ac]">{HEALTH_LABEL[health]}</span>
          </div>
          <span className="font-mono text-[10px] tabular-nums text-white/30">
            {latency !== null ? `${latency}ms` : "—"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase text-white/25">local build</span>
          {mounted && (
            <div className="flex items-center gap-1 rounded-[5px] border border-white/10 p-0.5">
              <button
                type="button"
                aria-label="切换到浅色主题"
                onClick={() => setTheme("light")}
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-[3px] transition-colors",
                  theme === "light" ? "bg-white/10 text-white" : "text-white/35 hover:text-white/70",
                )}
              >
                <Sun className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                aria-label="切换到深色主题"
                onClick={() => setTheme("dark")}
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-[3px] transition-colors",
                  theme === "dark" ? "bg-white/10 text-white" : "text-white/35 hover:text-white/70",
                )}
              >
                <Moon className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
