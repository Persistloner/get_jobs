import * as React from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

type OptionItem = { value: string; label: React.ReactNode }

export interface SelectProps {
  value?: string
  onChange?: (e: { target: { value: string } }) => void
  placeholder?: string
  className?: string
  id?: string
  disabled?: boolean
  children?: React.ReactNode
}

const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  ({ className, children, value, onChange, placeholder, disabled, id, ...props }, ref) => {
    const [open, setOpen] = React.useState(false)
    const [mounted, setMounted] = React.useState(false)
    const wrapperRef = React.useRef<HTMLDivElement>(null)
    const buttonRef = React.useRef<HTMLButtonElement>(null)
    const dropdownRef = React.useRef<HTMLDivElement>(null)
    const [dropdownPosition, setDropdownPosition] = React.useState({ top: 0, left: 0, width: 0 })

    React.useEffect(() => setMounted(true), [])

    const options = React.useMemo<OptionItem[]>(() => {
      return React.Children.toArray(children)
        .filter((child) => React.isValidElement(child) && (child as any).type === "option")
        .map((child: any) => ({
          value: String(child.props.value ?? child.props.children),
          label: child.props.children,
        }))
    }, [children])

    const selected = options.find((option) => String(value ?? "") === String(option.value))

    const emitChange = (nextValue: string) => onChange?.({ target: { value: nextValue } } as any)

    const updatePosition = React.useCallback(() => {
      if (!buttonRef.current) return
      const rect = buttonRef.current.getBoundingClientRect()
      setDropdownPosition({ top: rect.bottom + 6, left: rect.left, width: rect.width })
    }, [])

    React.useEffect(() => {
      if (!open) return
      updatePosition()
      const handleUpdate = () => updatePosition()
      window.addEventListener("scroll", handleUpdate, true)
      window.addEventListener("resize", handleUpdate)
      return () => {
        window.removeEventListener("scroll", handleUpdate, true)
        window.removeEventListener("resize", handleUpdate)
      }
    }, [open, updatePosition])

    React.useEffect(() => {
      if (!open) return
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node
        if (!wrapperRef.current?.contains(target) && !dropdownRef.current?.contains(target)) {
          setOpen(false)
        }
      }
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") setOpen(false)
      }
      document.addEventListener("mousedown", handleClickOutside)
      document.addEventListener("keydown", handleEscape)
      return () => {
        document.removeEventListener("mousedown", handleClickOutside)
        document.removeEventListener("keydown", handleEscape)
      }
    }, [open])

    return (
      <div ref={ref} {...props}>
        <div ref={wrapperRef} className="relative">
          <button
            ref={buttonRef}
            id={id as string}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((current) => !current)}
            className={cn(
              "flex h-9 w-full items-center rounded-[5px] border border-input bg-surface px-3 py-2 text-left text-[13px] leading-5 text-foreground transition-colors",
              "hover:border-border-strong focus-visible:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
              disabled && "cursor-not-allowed opacity-50",
              className,
            )}
          >
            <span className={cn("truncate", !selected && "text-faint")}>
              {selected ? selected.label : (placeholder ?? "")}
            </span>
            <ChevronDown
              className={cn("ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
              strokeWidth={1.6}
            />
          </button>

          {open && mounted && createPortal(
            <div
              ref={dropdownRef}
              className="dropdown-panel"
              style={{
                top: `${dropdownPosition.top}px`,
                left: `${dropdownPosition.left}px`,
                width: `${dropdownPosition.width}px`,
              }}
            >
              <ul>
                {options.map((option) => {
                  const active = String(value ?? "") === String(option.value)
                  return (
                    <li
                      key={String(option.value)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-3 rounded-[3px] px-2.5 py-2 text-[13px] transition-colors",
                        active ? "bg-accent-soft text-foreground" : "text-foreground-2 hover:bg-surface-3 hover:text-foreground",
                      )}
                      onClick={() => {
                        emitChange(String(option.value))
                        setOpen(false)
                      }}
                    >
                      <span className="truncate">{option.label}</span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />}
                    </li>
                  )
                })}
              </ul>
            </div>,
            document.body,
          )}
        </div>
      </div>
    )
  },
)
Select.displayName = "Select"

export { Select }
