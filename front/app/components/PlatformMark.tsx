import { cn } from "@/lib/utils"
import type { PlatformMeta } from "@/lib/navigation"

const SIZES = {
  sm: "h-7 w-7 rounded-[5px] text-[10px]",
  md: "h-9 w-9 rounded-md text-[11px]",
  lg: "h-12 w-12 rounded-md text-[13px]",
} as const

export default function PlatformMark({
  platform,
  size = "md",
  className,
}: {
  platform: PlatformMeta
  size?: keyof typeof SIZES
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center border font-mono font-semibold leading-none",
        SIZES[size],
        className,
      )}
      style={{
        color: platform.color,
        background: platform.softColor,
        borderColor: `color-mix(in srgb, ${platform.color} 28%, transparent)`,
      }}
      aria-hidden="true"
    >
      {platform.code}
    </span>
  )
}
