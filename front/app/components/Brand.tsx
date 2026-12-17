import { cn } from "@/lib/utils"

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="var(--accent)" />
      <circle cx="16" cy="16" r="7.25" fill="none" stroke="#10130f" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="2.1" fill="#10130f" />
      <path
        d="M16 3.75v4.5M16 23.75v4.5M3.75 16h4.5M23.75 16h4.5"
        stroke="#10130f"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <BrandMark />
      <div className="leading-none">
        <div className="flex items-center gap-1.5">
          <span className="text-[15px] font-semibold leading-none text-white">get jobs</span>
          {!compact && <span className="mb-0.5 h-1.5 w-1.5 bg-accent" />}
        </div>
        <div className="mt-1.5 font-mono text-[9px] uppercase leading-none text-white/40">
          job search os
        </div>
      </div>
    </div>
  )
}
