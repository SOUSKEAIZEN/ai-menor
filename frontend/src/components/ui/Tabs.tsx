"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

const TabsContext = React.createContext<{ value: string; onValueChange: (v: string) => void }>({
  value: '',
  onValueChange: () => {},
})

export const Tabs = ({
  className,
  children,
  defaultValue,
  value,
  onValueChange,
  tabs,
}: {
  className?: string
  children?: React.ReactNode
  defaultValue?: string
  value?: string
  onValueChange?: (v: string) => void
  tabs?: { id: string; label: string; content: React.ReactNode }[]
}) => {
  const [internalValue, setInternalValue] = React.useState(defaultValue || (tabs && tabs.length > 0 ? tabs[0].id : ""))
  const currentValue = value !== undefined ? value : internalValue
  const handleValueChange = (v: string) => {
    setInternalValue(v)
    if (onValueChange) onValueChange(v)
  }

  return (
    <TabsContext.Provider value={{ value: currentValue, onValueChange: handleValueChange }}>
      <div className={cn("w-full", className)}>
        {tabs ? (
          <>
            <TabsList>
              {tabs.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.map((tab) => (
              <TabsContent key={tab.id} value={tab.id}>
                {tab.content}
              </TabsContent>
            ))}
          </>
        ) : (
          children
        )}
      </div>
    </TabsContext.Provider>
  )
}

export const TabsList = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div
    className={cn(
      "inline-flex max-w-full overflow-x-auto items-center gap-1 rounded-[16px] bg-[#FAEDF0]/90 backdrop-blur-md border border-[#EADFE2] p-1.5 text-[#786A70] custom-scrollbar",
      className
    )}
  >
    {children}
  </div>
)

export const TabsTrigger = ({
  className,
  value,
  active,
  children,
  onClick,
}: {
  className?: string
  value?: string
  active?: boolean
  children: React.ReactNode
  onClick?: () => void
}) => {
  const ctx = React.useContext(TabsContext)
  const isActive = active !== undefined ? active : value !== undefined && ctx.value === value
  const handleClick = () => {
    if (value !== undefined) ctx.onValueChange(value)
    if (onClick) onClick()
  }
  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-[12px] px-4 py-2 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641E35]/30 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        isActive
          ? "bg-white text-[#641E35] shadow-[0_4px_12px_-4px_rgba(72,22,41,0.12)] border border-[#EADFE2]"
          : "text-[#786A70] hover:text-[#30252A] hover:bg-white/60",
        className
      )}
    >
      {children}
    </button>
  )
}

export const TabsContent = ({
  className,
  value,
  active,
  children,
}: {
  className?: string
  value?: string
  active?: boolean
  children: React.ReactNode
}) => {
  const ctx = React.useContext(TabsContext)
  const isActive = active !== undefined ? active : value !== undefined && ctx.value === value
  return isActive ? <div className={cn("mt-5 outline-none", className)}>{children}</div> : null
}
