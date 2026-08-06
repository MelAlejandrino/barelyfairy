import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        // §8.2 — 1px border thickens to 2px primary on focus, no shadow
        "h-9 w-full min-w-0 rounded-sm border border-outline-variant bg-surface-container-low px-3 py-1 text-base text-on-surface transition-colors outline-none placeholder:text-on-surface-variant/60 focus-visible:border-2 focus-visible:border-primary-container focus-visible:px-[11px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-error md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
