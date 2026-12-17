"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, ArrowUpRight, Check, RefreshCw, Radio } from "lucide-react"
import PlatformMark from "@/app/components/PlatformMark"
import StatusBadge from "@/app/components/StatusBadge"
import { Button } from "@/components/ui/button"
import { API_BASE } from "@/lib/api"
import { PLATFORMS } from "@/lib/navigation"
import { usePlatformStatus } from "@/lib/use-platform-status"
import { useHealth } from "@/lib/use-health"
import { cn } from "@/lib/utils"

function parseMessages(raw: unknown): string[] {
  if (typeof raw !== "string" || !raw.trim()) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.map((item) => String(item ?? "")).filter(Boolean)
  } catch {
    return [raw]
  }
  return []
}

function useDateLabel() {
  const [label, setLabel] = useState("")

  useEffect(() => {
    const now = new Date()
    const formatted = new Intl.DateTimeFormat("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "long",
    })
      .format(now)
      .replace("星期", "周")
    setLabel(`${now.getFullYear()} / ${formatted}`)
  }, [])

  return label
}

function StatCell({
  label,
  value,
  suffix,
  note,
  accent,
}: {
  label: string
  value: string | number
  suffix?: string
  note?: string
  accent?: boolean
}) {
  return (
    <div className="bg-background p-4">
      <div className="font-mono text-[10px] uppercase leading-none text-muted-foreground">{label}</div>
      <div className="mt-3 flex items-baseline gap-1">
        <span
          className={cn(
            "font-mono text-[30px] font-medium leading-none tabular-nums",
            accent && "text-foreground",
          )}
        >
          {value}
        </span>
        {suffix && <span className="text-[11px] text-faint">{suffix}</span>}
      </div>
      {note && <div className="mt-1.5 text-[11px] leading-4 text-faint">{note}</div>}
    </div>
  )
}

function SignalMeter({ active }: { active: boolean }) {
  const bars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, index) => {
        const height = 0.25 + Math.abs(Math.sin(index * 1.7)) * 0.75
        return Math.round(height * 100) / 100
      }),
    [],
  )

  return (
    <div className="flex h-5 items-end gap-[3px]" aria-hidden="true">
      {bars.map((height, index) => (
        <span
          key={index}
          className={cn(
            "w-[2px] rounded-full transition-colors",
            active ? "bg-accent" : "bg-border-strong",
          )}
          style={{
            height: `${height * 100}%`,
            opacity: active ? 0.35 + height * 0.65 : 0.5,
            animation: active
              ? `signal-bar ${1.8 + (index % 5) * 0.3}s ease-in-out ${index * 0.06}s infinite alternate`
              : undefined,
          }}
        />
      ))}
    </div>
  )
}

export default function OverviewPage() {
  const { status, lastSync, refreshing, refresh } = usePlatformStatus()
  const { health, latency } = useHealth()
  const dateLabel = useDateLabel()
  const [messages, setMessages] = useState<string[]>([])
  const [messagesLoaded, setMessagesLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch(`${API_BASE}/api/boss/config`, { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (cancelled) return
        setMessages(parseMessages(result?.config?.sayHi))
      })
      .catch(() => {
        if (!cancelled) setMessages([])
      })
      .finally(() => {
        if (!cancelled) setMessagesLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const runningCount = PLATFORMS.filter((platform) => status[platform.key].running).length
  const loggedInCount = PLATFORMS.filter((platform) => status[platform.key].loggedIn).length
  const readyCount = PLATFORMS.filter((platform) => status[platform.key].loggedIn && !status[platform.key].running).length
  const primaryPlatform = PLATFORMS.find((platform) => status[platform.key].loggedIn) ?? PLATFORMS[0]
  const hasGreeting = messages.length > 0

  return (
    <div className="space-y-8">
      {/* Masthead */}
      <section>
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase leading-none text-muted-foreground">
              <span>{dateLabel || "—"}</span>
              <span className="h-1 w-1 rounded-full bg-border-strong" />
              <span>工作台</span>
            </div>
            <h1 className="mt-3 text-[34px] font-semibold leading-[1.08] tracking-normal sm:text-[42px]">
              求职控制台
            </h1>
            <p className="mt-2 max-w-[58ch] text-[13px] leading-6 text-muted-foreground">
              四个招聘平台的登录与投递状态集中在这里。配置一次打招呼语，随时开始或停止。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={runningCount > 0 ? "live" : "idle"} pulse={runningCount > 0}>
              {runningCount > 0 ? `${runningCount} 个任务运行中` : "全部待命"}
            </StatusBadge>
            <Button variant="outline" size="sm" onClick={refresh}>
              <RefreshCw className={cn(refreshing && "animate-spin")} strokeWidth={1.7} />
              刷新
            </Button>
            {hasGreeting ? (
              <Button size="sm" asChild>
                <Link href={primaryPlatform.href}>
                  去投递
                  <ArrowRight strokeWidth={1.8} />
                </Link>
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link href="/ai-config">
                  配置打招呼语
                  <ArrowRight strokeWidth={1.8} />
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Live metrics */}
        <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
          <StatCell label="平台" value={4} suffix="个" note="全部已接入" />
          <StatCell
            label="已登录"
            value={lastSync === null ? "—" : loggedInCount}
            suffix="/ 4"
            note={loggedInCount > 0 ? "可直接开始投递" : "等待登录"}
            accent={loggedInCount > 0}
          />
          <StatCell
            label="运行中"
            value={lastSync === null ? "—" : runningCount}
            suffix="个"
            note={runningCount > 0 ? "正在自动沟通" : `${readyCount} 个平台待命`}
            accent={runningCount > 0}
          />
          <StatCell
            label="服务"
            value={health === "up" ? "在线" : health === "unknown" ? "—" : "异常"}
            note={latency !== null ? `响应 ${latency}ms` : "等待后端响应"}
            accent={health === "up"}
          />
        </div>
      </section>

      {/* Channels + side panels */}
      <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-faint">01</span>
              <h2 className="text-[13px] font-semibold tracking-normal">招聘平台</h2>
            </div>
            <span className="font-mono text-[10px] uppercase text-faint">
              {lastSync === null ? "同步中" : "实时"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PLATFORMS.map((platform, index) => {
              const runtime = status[platform.key]
              const running = runtime.running
              const loggedIn = runtime.loggedIn

              return (
                <motion.div
                  key={platform.key}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * index, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={platform.href}
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-surface p-4 shadow-panel transition-colors hover:border-border-strong"
                  >
                    <div
                      className="absolute inset-x-0 top-0 h-[2px] transition-opacity"
                      style={{ backgroundColor: platform.color, opacity: running ? 1 : 0.35 }}
                    />

                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <PlatformMark platform={platform} size="md" />
                        <div>
                          <div className="text-[14px] font-semibold leading-5 tracking-normal">
                            {platform.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[9px] uppercase leading-none text-faint">
                            {platform.shortName}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                        strokeWidth={1.6}
                      />
                    </div>

                    <div className="mt-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase text-muted-foreground">登录</span>
                        <span className={cn("text-[11px]", loggedIn ? "text-foreground" : "text-faint")}>
                          {loggedIn ? "已登录" : "未登录"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase text-muted-foreground">状态</span>
                        <span className="flex items-center gap-1.5 text-[11px]">
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              running
                                ? "bg-accent"
                                : loggedIn
                                  ? "bg-success"
                                  : "bg-border-strong",
                            )}
                          />
                          {running ? "运行中" : loggedIn ? "待命" : "待登录"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <span className="font-mono text-[9px] uppercase text-faint">
                        {platform.tagline}
                      </span>
                      <span className="font-mono text-[10px] text-faint opacity-0 transition-opacity group-hover:opacity-100">
                        进入 →
                      </span>
                    </div>

                    {running && (
                      <div className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden">
                        <motion.span
                          className="block h-full w-1/3 bg-accent"
                          animate={{ x: ["-120%", "360%"] }}
                          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
                        />
                      </div>
                    )}
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>

        <div className="space-y-4 xl:col-span-4">
          {/* Greeting preview */}
          <section className="rounded-lg border border-border bg-surface p-4 shadow-panel">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-faint">02</span>
                  <h2 className="text-[13px] font-semibold tracking-normal">打招呼语</h2>
                </div>
                <p className="mt-1 text-[11px] leading-4 text-faint">
                  首次沟通按顺序连续发送
                </p>
              </div>
              <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-[11px]">
                <Link href="/ai-config">
                  编辑
                  <ArrowRight strokeWidth={1.7} />
                </Link>
              </Button>
            </div>

            <div className="mt-4 space-y-2.5">
              {!messagesLoaded ? (
                <div className="py-6 text-center text-[11px] text-faint">读取中…</div>
              ) : hasGreeting ? (
                <>
                  {messages.slice(0, 2).map((message, index) => {
                    const previewText = message.length > 100 ? `${message.slice(0, 100)}…` : message
                    return (
                      <div key={index} className="flex items-start gap-2">
                        <span className="mt-2 font-mono text-[9px] text-faint">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <p className="ml-auto max-w-[92%] whitespace-pre-wrap rounded-[6px] rounded-br-[2px] bg-surface-3 px-3 py-2 text-[12px] leading-5 text-foreground-2">
                          {previewText}
                        </p>
                      </div>
                    )
                  })}
                  {messages.length > 2 && (
                    <p className="pt-1 text-right font-mono text-[10px] text-faint">
                      +{messages.length - 2} 段
                    </p>
                  )}
                </>
              ) : (
                <Link
                  href="/ai-config"
                  className="flex flex-col items-center justify-center rounded-md border border-dashed border-border-strong px-4 py-6 text-center transition-colors hover:border-border-strong hover:bg-surface-2"
                >
                  <span className="text-[12px] text-foreground-2">尚未配置打招呼语</span>
                  <span className="mt-1 text-[11px] text-faint">添加消息段后才能开始投递</span>
                </Link>
              )}
            </div>
          </section>

          {/* System readout */}
          <section className="rounded-lg border border-border bg-surface p-4 shadow-panel">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-faint">03</span>
                <h2 className="text-[13px] font-semibold tracking-normal">运行环境</h2>
              </div>
              <Radio className="h-3.5 w-3.5 text-faint" strokeWidth={1.6} />
            </div>

            <div className="mt-3">
              <SignalMeter active={health === "up"} />
            </div>

            <dl className="mt-4 space-y-2.5">
              {[
                ["后端服务", "127.0.0.1:9527", health === "up" ? "在线" : health === "unknown" ? "检测中" : "离线"],
                ["工作台", "127.0.0.1:6866", "运行中"],
                ["自动化浏览器", "CDP · 7866", "待命"],
                ["状态同步", lastSync === null ? "等待中" : "每 6 秒", lastSync === null ? "—" : "live"],
              ].map(([label, value, note]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <dt className="text-[11px] text-muted-foreground">{label}</dt>
                  <dd className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-foreground-2">
                    {value}
                    <span className="text-[9px] uppercase text-faint">{note}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </section>

      {/* Workflow */}
      <section className="rounded-lg border border-border bg-surface p-4 shadow-panel sm:p-5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-faint">04</span>
          <h2 className="text-[13px] font-semibold tracking-normal">开始一次投递</h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              step: "01",
              title: "登录平台",
              description: "打开招聘网站并完成扫码登录",
              done: loggedInCount > 0,
              href: primaryPlatform.href,
            },
            {
              step: "02",
              title: "配置话术",
              description: "按顺序设置首次沟通的消息段",
              done: hasGreeting,
              href: "/ai-config",
            },
            {
              step: "03",
              title: "开始投递",
              description: "在平台页启动自动搜索与沟通",
              done: runningCount > 0,
              href: primaryPlatform.href,
            },
          ].map((item) => (
            <Link
              key={item.step}
              href={item.href}
              className="group flex items-start gap-3 rounded-md border border-transparent p-3 transition-colors hover:border-border hover:bg-surface-2"
            >
              <span
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-[5px] border font-mono text-[10px]",
                  item.done
                    ? "border-accent bg-accent-soft text-foreground"
                    : "border-border bg-surface text-faint",
                )}
              >
                {item.done ? <Check className="h-3.5 w-3.5" strokeWidth={1.8} /> : item.step}
              </span>
              <div>
                <div className="text-[12px] font-medium text-foreground">{item.title}</div>
                <p className="mt-0.5 text-[11px] leading-4 text-faint">{item.description}</p>
              </div>
              <ArrowRight
                className="ml-auto mt-1 h-3.5 w-3.5 text-faint opacity-0 transition-opacity group-hover:opacity-100"
                strokeWidth={1.6}
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
