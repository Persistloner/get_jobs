import * as React from "react"
import { cn } from "@/lib/utils"

export interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    { checked, onCheckedChange, disabled, id, className, "aria-label": ariaLabel, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "border-accent bg-accent" : "border-border-strong bg-surface-3",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "block h-3.5 w-3.5 rounded-full shadow-sm transition-transform duration-200",
          checked ? "translate-x-[17px] bg-accent-foreground" : "translate-x-[3px] bg-muted-foreground",
        )}
      />
    </button>
  ),
)
Switch.displayName = "Switch"

export { Switch }
