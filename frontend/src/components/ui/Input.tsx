import * as React from "react"
import { cn } from "@/lib/utils"

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-[13px] border border-[#EADFE2] bg-white/88 backdrop-blur-md px-3.5 py-2 text-sm text-[#30252A] shadow-[inset_0_1px_2px_rgba(48,37,42,0.04),0_1px_2px_rgba(72,22,41,0.03)] file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#786A70]/75 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#641E35]/15 focus-visible:border-[#641E35] focus-visible:bg-white focus-visible:shadow-[0_0_0_4px_rgba(100,30,53,0.05),0_4px_12px_-4px_rgba(72,22,41,0.08)] disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 hover:border-[#DFBFC9] hover:bg-white/95",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[108px] w-full rounded-[13px] border border-[#EADFE2] bg-white/88 backdrop-blur-md px-3.5 py-2.5 text-sm text-[#30252A] shadow-[inset_0_1px_2px_rgba(48,37,42,0.04),0_1px_2px_rgba(72,22,41,0.03)] placeholder:text-[#786A70]/75 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#641E35]/15 focus-visible:border-[#641E35] focus-visible:bg-white focus-visible:shadow-[0_0_0_4px_rgba(100,30,53,0.05),0_4px_12px_-4px_rgba(72,22,41,0.08)] disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 hover:border-[#DFBFC9] hover:bg-white/95 resize-y",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Input, Textarea }
