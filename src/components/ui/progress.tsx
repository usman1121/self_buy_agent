import * as React from "react"
import { cn } from "@/lib/utils"

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  max?: number
}

function Progress({ className, value = 0, max = 100, ...props }: ProgressProps) {
  const percentage = max > 0 ? (value / max) * 100 : 0
  
  return (
    <div className={cn("relative h-4 w-full overflow-hidden rounded-full bg-secondary", className)} {...props}>
      <div 
        className="h-full bg-primary transition-all" 
        style={{ width: `${percentage}%` }} 
      />
    </div>
  )
}

export { Progress }