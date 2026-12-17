"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { Globe2, LayoutDashboard, MessageSquareText } from "lucide-react"
import { PLATFORMS, SETTINGS_NAV } from "@/lib/navigation"
import { cn } from "@/lib/utils"

function NavItem({
  href,
  index,
  label,
  active,
  dot,
}: {
  href: string
  index: string
  label: string
  active: boolean
  dot?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex h-9 items-center gap-3 rounded-[5px] px-3 transition-colors duration-150",
        active ? "bg-white/[0.07] text-white" : "text-[#aeb6ac] hover:bg-white/[0.04] hover:text-white",
      )}
    >
      {active && (
        <motion.span
          layoutId="nav-active-bar"
          className="absolute -left-3 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-accent"
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
        />
      )}
      <span
        className={cn(
          "w-5 shrink-0 font-mono text-[10px] leading-none transition-colors",
          active ? "text-accent" : "text-white/25 group-hover:text-white/50",
        )}
      >
        {index}
      </span>
      <span className="text-[13px] font-medium leading-none">{label}</span>
      {dot && (
        <span
          className="ml-auto h-1.5 w-1.5 rounded-full opacity-50 transition-opacity group-hover:opacity-90"
          style={{ backgroundColor: dot }}
        />
      )}
    </Link>
  )
}

function SectionLabel({ children, icon: Icon }: { children: React.ReactNode; icon: React.ElementType }) {
  return (
    <div className="mb-2 flex items-center gap-2 px-3 font-mono text-[9px] uppercase leading-none text-white/30">
      <Icon className="h-3 w-3" strokeWidth={1.5} />
      {children}
    </div>
  )
}

export default function NavList() {
  const pathname = usePathname()

  return (
    <nav className="space-y-6">
      <div>
        <SectionLabel icon={LayoutDashboard}>工作台</SectionLabel>
        <div className="space-y-0.5">
          <NavItem href="/overview" index="01" label="概览" active={pathname === "/overview"} />
        </div>
      </div>

      <div>
        <SectionLabel icon={Globe2}>招聘平台</SectionLabel>
        <div className="space-y-0.5">
          {PLATFORMS.map((platform, index) => (
            <NavItem
              key={platform.key}
              href={platform.href}
              index={String(index + 2).padStart(2, "0")}
              label={platform.name}
              active={pathname.startsWith(platform.href)}
              dot={platform.color}
            />
          ))}
        </div>
      </div>

      <div>
        <SectionLabel icon={MessageSquareText}>配置</SectionLabel>
        <div className="space-y-0.5">
          {SETTINGS_NAV.map((item) => (
            <NavItem
              key={item.href}
              href={item.href}
              index={item.index}
              label={item.label}
              active={pathname === item.href}
            />
          ))}
        </div>
      </div>
    </nav>
  )
}
