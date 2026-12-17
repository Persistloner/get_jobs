"use client"

import { AlertCircle, CheckCircle2, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export type StatusDialogTone = "success" | "error" | "info"

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

const TONES = {
  success: "border-success/25 bg-success/10 text-success",
  error: "border-destructive/25 bg-destructive-soft text-destructive",
  info: "border-border bg-surface-3 text-foreground-2",
}

export default function StatusDialog({
  open,
  onClose,
  tone,
  title,
  message,
  actionLabel = "知道了",
}: {
  open: boolean
  onClose: () => void
  tone: StatusDialogTone
  title: string
  message: string
  actionLabel?: string
}) {
  const Icon = ICONS[tone]

  return (
    <Dialog open={open} onClose={onClose} className="max-w-[380px]">
      <DialogHeader className="flex items-start gap-3">
        <span
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-md border",
            TONES[tone],
          )}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </span>
        <div>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </div>
      </DialogHeader>
      <DialogFooter>
        <Button onClick={onClose}>{actionLabel}</Button>
      </DialogFooter>
    </Dialog>
  )
}
