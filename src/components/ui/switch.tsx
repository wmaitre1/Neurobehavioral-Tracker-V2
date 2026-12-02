import { cn } from "@/lib/utils"
import {
  composeRenderProps,
  Switch as SwitchPrimitive,
  type SwitchProps as SwitchPrimitiveProps,
} from "react-aria-components"

/**
 * shadcn Switch (React Aria base), restructured so the label sits beside the
 * track. The generated version rendered children inside the fixed-size track,
 * which squeezed any label text into a 32px column.
 */
function Switch({
  className,
  size = "default",
  children,
  ...props
}: SwitchPrimitiveProps & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive
      data-slot="switch"
      data-size={size}
      className={composeRenderProps(className, (className) =>
        cn(
          "group/switch inline-flex cursor-pointer items-center gap-2 outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
          className
        )
      )}
      {...props}
    >
      {composeRenderProps(children, (children, { isSelected, isFocusVisible }) => (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors",
              size === "default" ? "h-[18.4px] w-[32px]" : "h-[14px] w-[24px]",
              isSelected ? "bg-primary" : "bg-input dark:bg-input/80",
              isFocusVisible && "outline-3 outline-offset-2 outline-[var(--focus-ring)]"
            )}
          >
            <span
              className={cn(
                "pointer-events-none block rounded-full bg-background ring-0 transition-transform",
                size === "default" ? "size-4" : "size-3",
                isSelected ? "translate-x-[calc(100%-2px)] dark:bg-primary-foreground" : "translate-x-0 dark:bg-foreground"
              )}
            />
          </span>
          {children}
        </>
      ))}
    </SwitchPrimitive>
  )
}

export { Switch }
