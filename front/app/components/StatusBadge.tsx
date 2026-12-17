import { cn } from "@/lib/utils"

export type StatusTone = "live" | "idle" | "off" | "warn" | "danger"

const TONES: Record<StatusTone, string> = {
  live: "border-accent/40 bg-accent-soft text-foreground",
  idle: "border-border bg-surface-2 text-muted-foreground",
  off: "border-border bg-transparent text-faint",
  warn: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-destructive/30 bg-destructive-soft text-destructive",
}

const DOTS: Record<StatusTone, string> = {
  live: "bg-foreground",
  idle: "bg-success",
  off: "bg-faint",
  warn: "bg-warning",
  danger: "bg-destructive",
}

export default function StatusBadge({
  tone,
  children,
  pulse = false,
  className,
}: {
  tone: StatusTone
  children: React.ReactNode
  pulse?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[4px] border px-2 font-mono text-[10px] font-medium uppercase leading-none",
        TONES[tone],
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        {pulse && (
          <span
            className={cn("absolute inset-0 rounded-full opacity-60 motion-safe:animate-signal-ping", DOTS[tone])}
          />
        )}
        <span className={cn("relative h-1.5 w-1.5 rounded-full", DOTS[tone])} />
      </span>
      {children}
    </span>
  )
}
