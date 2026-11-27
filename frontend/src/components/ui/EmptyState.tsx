import * as React from "react"
import { cn } from "@/lib/utils"

export const EmptyState = ({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center p-10 text-center rounded-[20px] border border-dashed border-[#EAC2CE] bg-[#FAEDF0]/50",
      className
    )}
  >
    {icon && (
      <div className="mb-3 w-12 h-12 rounded-[14px] bg-white border border-[#EADFE2] text-[#641E35] flex items-center justify-center shadow-xs">
        {icon}
      </div>
    )}
    <h3 className="text-base font-bold font-display text-[#30252A]">{title}</h3>
    {description && <p className="text-sm text-[#786A70] mt-1.5 max-w-sm mx-auto">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)
