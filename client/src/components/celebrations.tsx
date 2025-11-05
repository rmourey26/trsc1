import { useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"
import { Check, Trophy, Star, Sparkles, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface ConfettiCelebrationProps {
  trigger?: boolean
  onComplete?: () => void
  type?: "default" | "stars" | "fireworks" | "cannon"
}

export function ConfettiCelebration({ 
  trigger = false, 
  onComplete,
  type = "default" 
}: ConfettiCelebrationProps) {
  const fireConfetti = useCallback(() => {
    const colors = ["#9333EA", "#7C3AED", "#3B82F6", "#06B6D4", "#10B981"]
    
    switch (type) {
      case "stars":
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors,
          shapes: ["star"],
          scalar: 1.2,
        })
        break
      
      case "fireworks":
        const duration = 2000
        const animationEnd = Date.now() + duration
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0, colors }

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

        const interval = setInterval(() => {
          const timeLeft = animationEnd - Date.now()

          if (timeLeft <= 0) {
            clearInterval(interval)
            onComplete?.()
            return
          }

          const particleCount = 50 * (timeLeft / duration)

          confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
          })
          confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
          })
        }, 250)
        return
      
      case "cannon":
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors,
        })
        setTimeout(() => onComplete?.(), 1000)
        break
      
      default:
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors,
        })
        setTimeout(() => onComplete?.(), 1000)
    }
  }, [type, onComplete])

  useEffect(() => {
    if (trigger) {
      fireConfetti()
    }
  }, [trigger, fireConfetti])

  return null
}

interface SuccessToastProps {
  show: boolean
  title: string
  description?: string
  onClose?: () => void
  icon?: "check" | "star" | "trophy" | "sparkles"
}

export function SuccessToast({ 
  show, 
  title, 
  description, 
  onClose,
  icon = "check" 
}: SuccessToastProps) {
  const icons = {
    check: Check,
    star: Star,
    trophy: Trophy,
    sparkles: Sparkles,
  }
  
  const Icon = icons[icon]

  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose?.()
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [show, onClose])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed top-4 right-4 z-50 max-w-sm"
          initial={{ opacity: 0, y: -50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          data-testid="success-toast"
        >
          <Card className="border-2 glow-primary">
            <CardContent className="flex items-start gap-3 p-4">
              <motion.div
                className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.1, duration: 0.4, type: "spring", stiffness: 200 }}
              >
                <Icon className="w-5 h-5 text-primary" data-testid="success-toast-icon" />
              </motion.div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm mb-1" data-testid="success-toast-title">{title}</h4>
                {description && (
                  <p className="text-sm text-muted-foreground" data-testid="success-toast-description">
                    {description}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 flex-shrink-0"
                onClick={onClose}
                data-testid="success-toast-close"
              >
                ×
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface MilestoneCelebrationProps {
  show: boolean
  title: string
  description: string
  amount?: string
  milestone: string
  onClose: () => void
  onShare?: () => void
}

export function MilestoneCelebration({
  show,
  title,
  description,
  amount,
  milestone,
  onClose,
  onShare,
}: MilestoneCelebrationProps) {
  return (
    <AnimatePresence>
      {show && (
        <>
          <motion.div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            data-testid="milestone-overlay"
          />
          <motion.div
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md p-4"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            data-testid="milestone-modal"
          >
            <Card className="border-2 glow-primary">
              <CardHeader className="text-center pb-4">
                <motion.div
                  className="mx-auto w-20 h-20 rounded-full gradient-primary flex items-center justify-center mb-4"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, duration: 0.5, type: "spring", stiffness: 150 }}
                >
                  <Trophy className="w-10 h-10 text-white" data-testid="milestone-icon" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <CardTitle className="text-2xl mb-2" data-testid="milestone-title">{title}</CardTitle>
                  <CardDescription className="text-base" data-testid="milestone-description">
                    {description}
                  </CardDescription>
                </motion.div>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                {amount && (
                  <motion.div
                    className="text-4xl font-bold gradient-text"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                    data-testid="milestone-amount"
                  >
                    {amount}
                  </motion.div>
                )}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <Badge variant="secondary" className="text-sm px-4 py-1" data-testid="milestone-badge">
                    {milestone}
                  </Badge>
                </motion.div>
                <motion.div
                  className="flex gap-2 pt-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  {onShare && (
                    <Button
                      variant="default"
                      className="flex-1"
                      onClick={onShare}
                      data-testid="milestone-share"
                    >
                      Share Achievement
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={onClose}
                    data-testid="milestone-close"
                  >
                    Continue
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

interface LevelUpAnimationProps {
  show: boolean
  level: number
  title: string
  rewards?: string[]
  onClose: () => void
}

export function LevelUpAnimation({
  show,
  level,
  title,
  rewards,
  onClose,
}: LevelUpAnimationProps) {
  return (
    <AnimatePresence>
      {show && (
        <>
          <motion.div
            className="fixed inset-0 bg-background/90 backdrop-blur-md z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-testid="levelup-overlay"
          />
          <motion.div
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 text-center"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4, type: "spring", stiffness: 150 }}
            data-testid="levelup-content"
          >
            <motion.div
              className="relative"
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <motion.div
                className="text-8xl font-bold gradient-text mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                data-testid="levelup-number"
              >
                {level}
              </motion.div>
              <motion.div
                className="absolute -top-4 -right-4"
                initial={{ opacity: 0, rotate: -45, scale: 0 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
              >
                <Sparkles className="w-12 h-12 text-accent" data-testid="levelup-sparkle-1" />
              </motion.div>
              <motion.div
                className="absolute -bottom-4 -left-4"
                initial={{ opacity: 0, rotate: 45, scale: 0 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                transition={{ delay: 0.4, type: "spring" }}
              >
                <Star className="w-10 h-10 text-primary" data-testid="levelup-sparkle-2" />
              </motion.div>
            </motion.div>
            
            <motion.h2
              className="text-3xl font-bold mb-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              data-testid="levelup-title"
            >
              {title}
            </motion.h2>
            
            {rewards && rewards.length > 0 && (
              <motion.div
                className="mt-6 bg-card/50 rounded-lg p-6 max-w-sm mx-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <h3 className="text-sm font-semibold text-muted-foreground mb-3" data-testid="levelup-rewards-title">
                  New Rewards Unlocked
                </h3>
                <div className="space-y-2">
                  {rewards.map((reward, i) => (
                    <motion.div
                      key={i}
                      className="flex items-center gap-2 text-sm"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + i * 0.1 }}
                      data-testid={`levelup-reward-${i}`}
                    >
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span>{reward}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <Button
                onClick={onClose}
                className="mt-8"
                size="lg"
                data-testid="levelup-close"
              >
                Awesome!
              </Button>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
