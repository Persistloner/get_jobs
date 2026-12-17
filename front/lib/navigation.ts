export type PlatformKey = "boss" | "liepin" | "51job" | "zhilian"

export type PlatformMeta = {
  key: PlatformKey
  name: string
  shortName: string
  code: string
  href: string
  color: string
  softColor: string
  tagline: string
  statusPath: string
}

export const PLATFORMS: PlatformMeta[] = [
  {
    key: "boss",
    name: "Boss直聘",
    shortName: "BOSS",
    code: "BO",
    href: "/boss",
    color: "var(--platform-boss)",
    softColor: "color-mix(in srgb, var(--platform-boss) 10%, transparent)",
    tagline: "直聘模式 · 沟通优先",
    statusPath: "/api/boss/status",
  },
  {
    key: "liepin",
    name: "猎聘",
    shortName: "LIEPIN",
    code: "LP",
    href: "/liepin",
    color: "var(--platform-liepin)",
    softColor: "color-mix(in srgb, var(--platform-liepin) 10%, transparent)",
    tagline: "中高端岗位 · 猎头视角",
    statusPath: "/api/liepin/status",
  },
  {
    key: "51job",
    name: "51job",
    shortName: "51JOB",
    code: "51",
    href: "/51job",
    color: "var(--platform-51job)",
    softColor: "color-mix(in srgb, var(--platform-51job) 10%, transparent)",
    tagline: "前程无忧 · 海量岗位",
    statusPath: "/api/51job/status",
  },
  {
    key: "zhilian",
    name: "智联招聘",
    shortName: "ZHILIAN",
    code: "ZL",
    href: "/zhilian",
    color: "var(--platform-zhilian)",
    softColor: "color-mix(in srgb, var(--platform-zhilian) 10%, transparent)",
    tagline: "综合招聘 · 全行业覆盖",
    statusPath: "/api/zhilian/status",
  },
]

export const PLATFORM_BY_KEY = Object.fromEntries(
  PLATFORMS.map((platform) => [platform.key, platform]),
) as Record<PlatformKey, PlatformMeta>

export const SETTINGS_NAV = [
  { href: "/ai-config", index: "06", label: "固定打招呼语", description: "首次沟通的消息段" },
  { href: "/env-config", index: "07", label: "环境配置", description: "通知与 Webhook" },
] as const

export function platformFromPath(pathname: string): PlatformMeta | null {
  return PLATFORMS.find((platform) => pathname.startsWith(platform.href)) ?? null
}
