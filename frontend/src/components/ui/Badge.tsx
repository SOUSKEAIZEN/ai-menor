import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "ai" | "success" | "warning" | "danger"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[10px] border px-2.5 py-1 text-[11px] font-semibold tracking-wide transition-colors",
        {
          "border-[#481629]/20 bg-[#641E35] text-white": variant === "default",
          "border-[#EAC2CE] bg-[#FAEDF0] text-[#641E35]": variant === "secondary",
          "border-[#EADFE2] bg-white/80 text-[#30252A]": variant === "outline",
          "border-[#35B6B0]/35 bg-[#DDF3F0] text-[#168F91]": variant === "ai",
          "border-[#35B6B0]/40 bg-[#DDF3F0] text-[#168F91]": variant === "success",
          "border-[#EAC2CE] bg-[#F4DCE2] text-[#7B2945]": variant === "warning",
          "border-[#641E35]/30 bg-[#F4DCE2] text-[#481629]": variant === "danger",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
