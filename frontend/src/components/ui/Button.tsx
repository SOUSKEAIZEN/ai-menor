import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "link" | "ai" | "accent"
  size?: "default" | "sm" | "lg" | "icon"
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-[14px] text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641E35]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F7] disabled:pointer-events-none disabled:opacity-50 tracking-tight cursor-pointer whitespace-nowrap max-w-full",
          {
            "bg-gradient-to-b from-[#641E35] to-[#481629] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_20px_-6px_rgba(100,30,53,0.48)] hover:from-[#7B2945] hover:to-[#641E35] hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_24px_-6px_rgba(100,30,53,0.55)] border border-[#7B2945]/45 btn-premium": variant === "primary",
            "bg-[#FAEDF0]/90 text-[#641E35] border border-[#EAC2CE] hover:bg-[#F4DCE2] hover:border-[#7B2945]/40 hover:shadow-[0_4px_12px_-6px_rgba(72,22,41,0.14)] btn-premium": variant === "secondary",
            "bg-white/80 backdrop-blur-md border border-[#EADFE2] text-[#30252A] hover:border-[#7B2945]/40 hover:bg-white/95 hover:text-[#641E35] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(72,22,41,0.06)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_16px_-6px_rgba(72,22,41,0.12)] btn-premium": variant === "outline",
            "text-[#30252A] hover:bg-[#FAEDF0]/80 hover:text-[#641E35]": variant === "ghost",
            "bg-gradient-to-b from-[#8A223D] to-[#641E35] text-white shadow-[0_6px_16px_-6px_rgba(100,30,53,0.45)] hover:opacity-95 btn-premium": variant === "danger",
            "text-[#641E35] underline-offset-4 hover:underline p-0 h-auto": variant === "link",
            "bg-[#DDF3F0] text-[#168F91] border border-[#35B6B0]/35 hover:bg-[#CBECE8] hover:border-[#168F91]/45 btn-premium": variant === "ai",
            "bg-gradient-to-b from-[#35B6B0] to-[#168F91] text-white shadow-[0_8px_18px_-6px_rgba(22,143,145,0.45)] hover:brightness-105 hover:-translate-y-0.5 btn-premium": variant === "accent",
            "h-10 px-4 py-2": size === "default",
            "h-9 rounded-[12px] px-3.5 text-xs": size === "sm",
            "h-12 rounded-[15px] px-6 text-base": size === "lg",
            "h-10 w-10 rounded-[12px] p-0": size === "icon",
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"
export { Button }
