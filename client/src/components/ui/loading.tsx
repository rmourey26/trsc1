import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface SpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
  variant?: "default" | "primary" | "accent"
}

export function Spinner({ size = "md", className, variant = "default" }: SpinnerProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  }

  const variantClasses = {
    default: "text-foreground",
    primary: "text-primary",
    accent: "text-accent",
  }

  return (
    <Loader2
      className={cn(
        "animate-spin",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      data-testid="spinner"
    />
  )
}

interface LoadingDotsProps {
  size?: "sm" | "md" | "lg"
  className?: string
  variant?: "default" | "primary" | "accent"
}

export function LoadingDots({ size = "md", className, variant = "default" }: LoadingDotsProps) {
  const sizeClasses = {
    sm: "w-1.5 h-1.5",
    md: "w-2.5 h-2.5",
    lg: "w-4 h-4",
  }

  const variantClasses = {
    default: "bg-foreground",
    primary: "bg-primary",
    accent: "bg-accent",
  }

  const dotVariants = {
    initial: { opacity: 0.3, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
  }

  return (
    <div className={cn("flex items-center gap-1.5", className)} data-testid="loading-dots">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className={cn("rounded-full", sizeClasses[size], variantClasses[variant])}
          variants={dotVariants}
          initial="initial"
          animate="animate"
          transition={{
            duration: 0.6,
            repeat: Infinity,
            repeatType: "reverse",
            delay: i * 0.15,
            ease: "easeInOut",
          }}
          data-testid={`loading-dot-${i}`}
        />
      ))}
    </div>
  )
}

interface PulseLoaderProps {
  size?: "sm" | "md" | "lg"
  className?: string
  variant?: "default" | "primary" | "accent"
}

export function PulseLoader({ size = "md", className, variant = "default" }: PulseLoaderProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  }

  const variantClasses = {
    default: "bg-foreground",
    primary: "bg-primary",
    accent: "bg-accent",
  }

  return (
    <div className={cn("relative", sizeClasses[size], className)} data-testid="pulse-loader">
      <motion.div
        className={cn(
          "absolute inset-0 rounded-full opacity-20",
          variantClasses[variant]
        )}
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.3, 0.1, 0.3],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className={cn(
          "absolute inset-0 rounded-full opacity-30",
          variantClasses[variant]
        )}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.5, 0.2, 0.5],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.3,
        }}
      />
      <motion.div
        className={cn("absolute inset-0 rounded-full", variantClasses[variant])}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [1, 0.7, 1],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.6,
        }}
      />
    </div>
  )
}

interface ProgressBarProps {
  value: number
  max?: number
  showLabel?: boolean
  variant?: "default" | "primary" | "accent"
  className?: string
}

export function ProgressBar({
  value,
  max = 100,
  showLabel = true,
  variant = "primary",
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  const variantClasses = {
    default: "[&>div]:bg-foreground",
    primary: "[&>div]:bg-primary",
    accent: "[&>div]:bg-accent",
  }

  return (
    <div className={cn("space-y-2", className)} data-testid="progress-bar">
      {showLabel && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground" data-testid="progress-label">
            Loading...
          </span>
          <span className="font-medium" data-testid="progress-percentage">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      <Progress value={percentage} className={variantClasses[variant]} />
    </div>
  )
}

interface CircularProgressProps {
  value: number
  max?: number
  size?: "sm" | "md" | "lg"
  showLabel?: boolean
  variant?: "default" | "primary" | "accent"
  className?: string
}

export function CircularProgress({
  value,
  max = 100,
  size = "md",
  showLabel = true,
  variant = "primary",
  className,
}: CircularProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  const circumference = 2 * Math.PI * 45

  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
  }

  const textSizeClasses = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  }

  const strokeColors = {
    default: "stroke-foreground",
    primary: "stroke-primary",
    accent: "stroke-accent",
  }

  return (
    <div className={cn("relative", sizeClasses[size], className)} data-testid="circular-progress">
      <svg className="w-full h-full -rotate-90">
        <circle
          cx="50%"
          cy="50%"
          r="45"
          className="stroke-muted"
          strokeWidth="8"
          fill="none"
        />
        <motion.circle
          cx="50%"
          cy="50%"
          r="45"
          className={strokeColors[variant]}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{
            strokeDashoffset: circumference - (percentage / 100) * circumference,
          }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn("font-semibold", textSizeClasses[size])} data-testid="circular-progress-label">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  )
}

interface SkeletonLoaderProps {
  lines?: number
  className?: string
}

export function SkeletonLoader({ lines = 3, className }: SkeletonLoaderProps) {
  return (
    <div className={cn("space-y-3 w-full", className)} data-testid="skeleton-loader">
      {Array.from({ length: lines }).map((_, i) => (
        <motion.div
          key={i}
          className="h-4 bg-muted rounded overflow-hidden relative"
          style={{ width: `${100 - (i === lines - 1 ? 30 : 0)}%` }}
          data-testid={`skeleton-line-${i}`}
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
            animate={{
              x: ["-100%", "200%"],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear",
              delay: i * 0.1,
            }}
          />
        </motion.div>
      ))}
    </div>
  )
}

interface FullPageLoaderProps {
  message?: string
  variant?: "default" | "primary" | "accent"
}

export function FullPageLoader({ message = "Loading...", variant = "primary" }: FullPageLoaderProps) {
  return (
    <motion.div
      className="fixed inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="full-page-loader"
    >
      <div className="text-center space-y-6">
        <PulseLoader size="lg" variant={variant} className="mx-auto" />
        <motion.p
          className="text-lg text-muted-foreground"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          data-testid="full-page-loader-message"
        >
          {message}
        </motion.p>
      </div>
    </motion.div>
  )
}
