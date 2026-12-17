"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { Menu, Moon, Search, Sun } from "lucide-react"
import { useTheme } from "@/app/components/ThemeProvider"
import { COMMAND_PALETTE_EVENT } from "@/app/components/CommandPalette"
import { platformFromPath } from "@/lib/navigation"
import { useHealth } from "@/lib/use-health"
import { cn } from "@/lib/utils"

function Clock() {
  const [time, setTime] = useState("")

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString("zh-CN", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      )
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <span className="hidden font-mono text-[10px] tabular-nums text-muted-foreground md:inline">
      {time}
    </span>
  )
}

function useBreadcrumb() {
  const pathname = usePathname()
  const platform = platformFromPath(pathname)

  if (pathname === "/overview" || pathname === "/") {
    return { section: "工作台", title: "概览" }
  }
  if (platform) {
    return {
      section: "招聘平台",
      title: pathname.includes("/analysis") ? `${platform.name} · 投递分析` : platform.name,
    }
  }
  if (pathname.startsWith("/ai-config")) {
    return { section: "配置", title: "固定打招呼语" }
  }
  if (pathname.startsWith("/env-config")) {
    return { section: "配置", title: "环境配置" }
  }
  return { section: "Get Jobs", title: "工作台" }
}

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
  unknown: "bg-faint",
} as const

export default function TopBar({ onOpenNav }: { onOpenNav: () => void }) {
  const { section, title } = useBreadcrumb()
  const { health } = useHealth()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return (
    <header className="sticky top-0 z-30 flex h-[52px] shrink-0 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onOpenNav}
        aria-label="打开导航"
        className="grid h-8 w-8 place-items-center rounded-[5px] border border-border text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground lg:hidden"
      >
        <Menu className="h-4 w-4" strokeWidth={1.6} />
      </button>

      <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] uppercase leading-none">
        <span className="hidden text-muted-foreground sm:inline">{section}</span>
        <span className="hidden text-border-strong sm:inline">/</span>
        <span className="truncate text-foreground">{title}</span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(COMMAND_PALETTE_EVENT))}
          className="hidden h-8 items-center gap-2 rounded-[5px] border border-border bg-surface/60 px-2 text-[11px] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground lg:flex"
        >
          <Search className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>搜索</span>
          <kbd className="rounded-[3px] border border-border bg-surface-2 px-1 font-mono text-[9px]">Ctrl K</kbd>
        </button>
        <div className="hidden items-center gap-2 rounded-[4px] border border-border bg-surface/60 px-2 py-1 sm:flex">
          <span className={cn("h-1.5 w-1.5 rounded-full", HEALTH_DOT[health])} />
          <span className="font-mono text-[10px] text-muted-foreground">{HEALTH_LABEL[health]}</span>
        </div>
        <div className="hidden h-4 w-px bg-border md:block" />
        <Clock />
        {mounted && (
          <button
            type="button"
            aria-label="切换主题"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="grid h-8 w-8 place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground lg:hidden"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        )}
      </div>
    </header>
  )
}
