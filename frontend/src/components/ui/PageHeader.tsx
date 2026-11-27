import * as React from "react"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: string
  eyebrow?: string
  action?: React.ReactNode
  className?: string
}

export const PageHeader = ({ title, description, eyebrow, action, className }: PageHeaderProps) => (
  <div className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6", className)}>
    <div className="min-w-0">
      {eyebrow && (
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#168F91] mb-1">
          {eyebrow}
        </p>
      )}
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#481629] font-display break-words">
        {title}
      </h1>
      {description && (
        <p className="text-[#786A70] mt-1 text-sm font-normal max-w-2xl">
          {description}
        </p>
      )}
    </div>
    {action && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{action}</div>}
  </div>
)
