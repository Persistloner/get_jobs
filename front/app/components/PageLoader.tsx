import { Loader2 } from "lucide-react"

export default function PageLoader({
  label = "正在读取配置",
  compact = false,
}: {
  label?: string
  compact?: boolean
}) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${compact ? "min-h-[160px]" : "min-h-[60vh]"}`}>
      <Loader2 className="h-3.5 w-3.5 animate-spin text-faint" strokeWidth={1.6} />
      <span className="font-mono text-[10px] uppercase text-faint">{label}</span>
    </div>
  )
}
