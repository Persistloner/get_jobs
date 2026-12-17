import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-[5px] border border-input bg-surface px-3 py-2 text-[13px] leading-5 text-foreground shadow-none transition-colors",
          "placeholder:text-faint hover:border-border-strong",
          "focus-visible:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-surface-2",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
          "[&:-webkit-autofill]:bg-surface [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_var(--surface)]",
          "[&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)]",
          className,
        )}
        ref={ref}
        {...props}
      />
    )
  },
)
Input.displayName = "Input"

export { Input }
