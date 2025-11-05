import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { LucideIcon, AlertCircle, CheckCircle2, Info, Sparkles } from "lucide-react"
import { Link } from "wouter"
import { cn } from "@/lib/utils"

type EmptyStateVariant = "default" | "noData" | "error" | "success" | "firstTime"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  actionLabel?: string
  actionHref?: string
  actionOnClick?: () => void
  secondaryActionLabel?: string
  secondaryActionHref?: string
  secondaryActionOnClick?: () => void
  testId?: string
  variant?: EmptyStateVariant
  animated?: boolean
  className?: string
}

const variantConfig = {
  default: {
    iconBg: "bg-muted/50",
    iconColor: "text-muted-foreground",
    icon: Info,
  },
  noData: {
    iconBg: "bg-muted/50",
    iconColor: "text-muted-foreground",
    icon: Info,
  },
  error: {
    iconBg: "bg-destructive/10",
    iconColor: "text-destructive",
    icon: AlertCircle,
  },
  success: {
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    icon: CheckCircle2,
  },
  firstTime: {
    iconBg: "bg-accent/10",
    iconColor: "text-accent",
    icon: Sparkles,
  },
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  actionOnClick,
  secondaryActionLabel,
  secondaryActionHref,
  secondaryActionOnClick,
  testId = "empty-state",
  variant = "default",
  animated = true,
  className,
}: EmptyStateProps) {
  const config = variantConfig[variant]
  const IconComponent = icon || config.icon

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: "easeOut" },
    },
  }

  const iconVariants = {
    hidden: { opacity: 0, scale: 0.8, rotate: -10 },
    visible: {
      opacity: 1,
      scale: 1,
      rotate: 0,
      transition: {
        duration: 0.4,
        ease: "easeOut",
        type: "spring",
        stiffness: 200,
      },
    },
  }

  const shouldAnimate = animated && !prefersReducedMotion

  const CardWrapper = shouldAnimate ? motion.div : "div"
  const ContentWrapper = shouldAnimate ? motion.div : "div"
  const IconWrapper = shouldAnimate ? motion.div : "div"

  return (
    <Card className={cn("border-dashed", className)} data-testid={testId}>
      <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <CardWrapper
          {...(shouldAnimate && {
            initial: "hidden",
            animate: "visible",
            variants: containerVariants,
          })}
        >
          <IconWrapper
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center mb-4",
              config.iconBg
            )}
            {...(shouldAnimate && {
              variants: iconVariants,
            })}
            data-testid={`${testId}-icon`}
          >
            <IconComponent className={cn("w-8 h-8", config.iconColor)} />
          </IconWrapper>

          <ContentWrapper
            {...(shouldAnimate && {
              variants: itemVariants,
            })}
          >
            <h3 className="text-lg font-semibold mb-2" data-testid={`${testId}-title`}>
              {title}
            </h3>
          </ContentWrapper>

          <ContentWrapper
            {...(shouldAnimate && {
              variants: itemVariants,
            })}
          >
            <p
              className="text-sm text-muted-foreground mb-6 max-w-sm leading-relaxed"
              data-testid={`${testId}-description`}
            >
              {description}
            </p>
          </ContentWrapper>

          <ContentWrapper
            className="flex flex-col sm:flex-row gap-3"
            {...(shouldAnimate && {
              variants: itemVariants,
            })}
          >
            {actionLabel && (actionHref || actionOnClick) && (
              actionHref ? (
                <Link href={actionHref}>
                  <Button data-testid={`${testId}-action`}>
                    {actionLabel}
                  </Button>
                </Link>
              ) : (
                <Button onClick={actionOnClick} data-testid={`${testId}-action`}>
                  {actionLabel}
                </Button>
              )
            )}
            {secondaryActionLabel && (secondaryActionHref || secondaryActionOnClick) && (
              secondaryActionHref ? (
                <Link href={secondaryActionHref}>
                  <Button variant="outline" data-testid={`${testId}-secondary-action`}>
                    {secondaryActionLabel}
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="outline"
                  onClick={secondaryActionOnClick}
                  data-testid={`${testId}-secondary-action`}
                >
                  {secondaryActionLabel}
                </Button>
              )
            )}
          </ContentWrapper>
        </CardWrapper>
      </CardContent>
    </Card>
  )
}

interface CompactEmptyStateProps {
  icon?: LucideIcon
  message: string
  actionLabel?: string
  onAction?: () => void
  testId?: string
  variant?: EmptyStateVariant
  className?: string
}

export function CompactEmptyState({
  icon,
  message,
  actionLabel,
  onAction,
  testId = "compact-empty-state",
  variant = "default",
  className,
}: CompactEmptyStateProps) {
  const config = variantConfig[variant]
  const IconComponent = icon || config.icon

  return (
    <motion.div
      className={cn("flex flex-col items-center justify-center py-8 px-4 text-center", className)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid={testId}
    >
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-3", config.iconBg)}>
        <IconComponent className={cn("w-6 h-6", config.iconColor)} />
      </div>
      <p className="text-sm text-muted-foreground mb-4" data-testid={`${testId}-message`}>
        {message}
      </p>
      {actionLabel && onAction && (
        <Button size="sm" onClick={onAction} data-testid={`${testId}-action`}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  )
}

interface InlineEmptyStateProps {
  icon?: LucideIcon
  message: string
  testId?: string
  variant?: EmptyStateVariant
  className?: string
}

export function InlineEmptyState({
  icon,
  message,
  testId = "inline-empty-state",
  variant = "default",
  className,
}: InlineEmptyStateProps) {
  const config = variantConfig[variant]
  const IconComponent = icon || config.icon

  return (
    <motion.div
      className={cn("flex items-center gap-3 py-4 px-3 text-sm text-muted-foreground", className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      data-testid={testId}
    >
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", config.iconBg)}>
        <IconComponent className={cn("w-4 h-4", config.iconColor)} />
      </div>
      <span data-testid={`${testId}-message`}>{message}</span>
    </motion.div>
  )
}
