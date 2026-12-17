"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUp,
  CornerDownLeft,
  Globe2,
  LayoutDashboard,
  MessageSquareText,
  Moon,
  Search,
  Settings2,
  Sun,
} from "lucide-react"
import { PLATFORMS } from "@/lib/navigation"
import { useTheme } from "@/app/components/ThemeProvider"
import { cn } from "@/lib/utils"

type Command = {
  id: string
  label: string
  group: string
  meta?: string
  icon: React.ElementType
  href?: string
  run?: () => void
}

export const COMMAND_PALETTE_EVENT = "getjobs:command-palette"

export default function CommandPalette() {
  const router = useRouter()
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const commands = useMemo<Command[]>(() => {
    const destinations: Command[] = [
      {
        id: "overview",
        label: "概览",
        group: "前往",
        meta: "01",
        icon: LayoutDashboard,
        href: "/overview",
      },
      ...PLATFORMS.map((platform, index) => ({
        id: platform.key,
        label: platform.name,
        group: "前往",
        meta: `PLATFORM 0${index + 2}`,
        icon: Globe2,
        href: platform.href,
      })),
      {
        id: "greeting",
        label: "固定打招呼语",
        group: "前往",
        meta: "06",
        icon: MessageSquareText,
        href: "/ai-config",
      },
      {
        id: "env",
        label: "环境配置",
        group: "前往",
        meta: "07",
        icon: Settings2,
        href: "/env-config",
      },
      {
        id: "theme",
        label: theme === "dark" ? "切换到浅色主题" : "切换到深色主题",
        group: "操作",
        meta: "THEME",
        icon: theme === "dark" ? Sun : Moon,
        run: () => setTheme(theme === "dark" ? "light" : "dark"),
      },
      {
        id: "top",
        label: "回到页面顶部",
        group: "操作",
        meta: "SCROLL",
        icon: ArrowUp,
        run: () => window.scrollTo({ top: 0, behavior: "smooth" }),
      },
    ]

    const normalized = query.trim().toLowerCase()
    return normalized
      ? destinations.filter((command) => command.label.toLowerCase().includes(normalized))
      : destinations
  }, [query, theme])

  const close = useCallback(() => {
    setOpen(false)
    setQuery("")
    setActiveIndex(0)
  }, [])

  const execute = useCallback(
    (command: Command) => {
      close()
      if (command.href) {
        router.push(command.href)
      } else {
        command.run?.()
      }
    },
    [close, router],
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener("keydown", onKey)
    window.addEventListener(COMMAND_PALETTE_EVENT, onOpen)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(COMMAND_PALETTE_EVENT, onOpen)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60)
    return () => {
      document.body.style.overflow = previous
      window.clearTimeout(timer)
    }
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-command-index="${activeIndex}"]`)
    node?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault()
      close()
      return
    }
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex((current) => Math.min(current + 1, Math.max(commands.length - 1, 0)))
      return
    }
    if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex((current) => Math.max(current - 1, 0))
      return
    }
    if (event.key === "Enter") {
      event.preventDefault()
      const command = commands[activeIndex]
      if (command) execute(command)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[120] flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-[3px]"
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="命令面板"
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.995 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[560px] overflow-hidden rounded-lg border border-border bg-surface shadow-float"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-12 items-center gap-3 border-b border-border px-4">
              <Search className="h-4 w-4 shrink-0 text-faint" strokeWidth={1.7} />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder="搜索平台、设置或操作"
                className="h-full flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-faint"
              />
              <kbd className="rounded-[3px] border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] uppercase text-faint">
                esc
              </kbd>
            </div>

            <div ref={listRef} className="max-h-[340px] overflow-y-auto p-2">
              {commands.length === 0 ? (
                <p className="px-3 py-8 text-center text-[12px] text-faint">没有匹配的结果</p>
              ) : (
                ["前往", "操作"].map((group) => {
                  const items = commands.filter((command) => command.group === group)
                  if (items.length === 0) return null
                  return (
                    <div key={group} className="mb-1 last:mb-0">
                      <div className="px-2.5 pb-1 pt-2 font-mono text-[9px] uppercase text-faint">
                        {group}
                      </div>
                      {items.map((command) => {
                        const index = commands.indexOf(command)
                        const Icon = command.icon
                        const isActive = index === activeIndex
                        const isCurrent = command.href === pathname
                        return (
                          <button
                            key={command.id}
                            type="button"
                            data-command-index={index}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => execute(command)}
                            className={cn(
                              "flex h-9 w-full items-center gap-3 rounded-[4px] px-2.5 text-left text-[13px] transition-colors",
                              isActive ? "bg-accent-soft text-foreground" : "text-foreground-2",
                            )}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.6} />
                            <span className="truncate">{command.label}</span>
                            {command.meta && (
                              <span className="ml-auto font-mono text-[9px] uppercase text-faint">
                                {command.meta}
                              </span>
                            )}
                            {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                            {isActive && (
                              <CornerDownLeft className="h-3 w-3 text-faint" strokeWidth={1.6} />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  )
                })
              )}
            </div>

            <div className="flex items-center gap-4 border-t border-border px-4 py-2">
              <span className="flex items-center gap-1.5 text-[10px] text-faint">
                <kbd className="rounded-[3px] border border-border bg-surface-2 px-1 font-mono text-[9px]">↑</kbd>
                <kbd className="rounded-[3px] border border-border bg-surface-2 px-1 font-mono text-[9px]">↓</kbd>
                选择
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-faint">
                <kbd className="rounded-[3px] border border-border bg-surface-2 px-1 font-mono text-[9px]">↵</kbd>
                打开
              </span>
              <span className="ml-auto font-mono text-[9px] uppercase text-faint">get jobs · command</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
