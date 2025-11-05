import { cn } from "@/lib/utils"
import { motion } from "framer-motion"

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "card" | "list" | "chart" | "text" | "avatar" | "button"
  shimmer?: boolean
  count?: number
}

function Skeleton({
  className,
  variant = "default",
  shimmer = true,
  count = 1,
  ...props
}: SkeletonProps) {
  const baseClasses = "rounded-md bg-muted overflow-hidden"
  
  const variantClasses = {
    default: "h-4 w-full",
    card: "h-32 w-full",
    list: "h-16 w-full",
    chart: "h-64 w-full",
    text: "h-4 w-3/4",
    avatar: "h-10 w-10 rounded-full",
    button: "h-9 w-24",
  }

  const shimmerAnimation = shimmer ? (
    <motion.div
      className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent"
      animate={{
        translateX: ["100%", "100%"],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "linear",
        repeatDelay: 0.5,
      }}
      data-testid="skeleton-shimmer"
    />
  ) : null

  if (count > 1) {
    return (
      <div className="space-y-3" data-testid="skeleton-group">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className={cn(
              baseClasses,
              variantClasses[variant],
              "relative",
              className
            )}
            data-testid={`skeleton-${variant}-${i}`}
            {...props}
          >
            {shimmerAnimation}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className={cn(
        baseClasses,
        variantClasses[variant],
        "relative",
        className
      )}
      data-testid={`skeleton-${variant}`}
      {...props}
    >
      {shimmerAnimation}
    </div>
  )
}

function SkeletonCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("space-y-4 p-6", className)} data-testid="skeleton-card" {...props}>
      <div className="flex items-center gap-3">
        <Skeleton variant="avatar" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="w-1/2" />
          <Skeleton variant="text" className="w-1/3" />
        </div>
      </div>
      <Skeleton variant="chart" className="h-48" />
      <div className="space-y-2">
        <Skeleton variant="text" />
        <Skeleton variant="text" className="w-5/6" />
      </div>
    </div>
  )
}

function SkeletonList({ count = 3, className, ...props }: SkeletonProps) {
  return (
    <div className={cn("space-y-3", className)} data-testid="skeleton-list" {...props}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3" data-testid={`skeleton-list-item-${i}`}>
          <Skeleton variant="avatar" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" className="w-3/4" />
            <Skeleton variant="text" className="w-1/2" />
          </div>
          <Skeleton variant="button" />
        </div>
      ))}
    </div>
  )
}

function SkeletonChart({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("space-y-4", className)} data-testid="skeleton-chart" {...props}>
      <div className="flex items-center justify-between">
        <Skeleton variant="text" className="w-32" />
        <Skeleton variant="button" />
      </div>
      <Skeleton variant="chart" className="h-64" />
      <div className="flex gap-4 justify-center">
        <Skeleton variant="text" className="w-20" />
        <Skeleton variant="text" className="w-20" />
        <Skeleton variant="text" className="w-20" />
      </div>
    </div>
  )
}

export { Skeleton, SkeletonCard, SkeletonList, SkeletonChart }
