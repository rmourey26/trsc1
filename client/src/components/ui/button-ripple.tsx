import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button, ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface RippleProps {
  x: number
  y: number
  size: number
  id: number
}

interface ButtonRippleProps extends ButtonProps {
  rippleColor?: string
  rippleDuration?: number
  hoverPulse?: boolean
}

export function ButtonRipple({
  children,
  className,
  rippleColor = "rgba(255, 255, 255, 0.4)",
  rippleDuration = 0.6,
  hoverPulse = true,
  onClick,
  ...props
}: ButtonRippleProps) {
  const [ripples, setRipples] = useState<RippleProps[]>()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const nextId = useRef(0)

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return

    const button = buttonRef.current
    const rect = button.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const x = e.clientX - rect.left - size / 2
    const y = e.clientY - rect.top - size / 2

    const newRipple: RippleProps = {
      x,
      y,
      size,
      id: nextId.current++,
    }

    setRipples((prev = []) => [...prev, newRipple])

    setTimeout(() => {
      setRipples((prev = []) => prev.filter((r) => r.id !== newRipple.id))
    }, rippleDuration * 1000)

    onClick?.(e)
  }

  return (
    <Button
      ref={buttonRef}
      className={cn("relative overflow-hidden", className)}
      onClick={handleClick}
      data-testid="button-ripple"
      {...props}
    >
      <motion.span
        className="relative z-10"
        whileHover={hoverPulse ? { scale: 1.02 } : undefined}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.span>
      
      <AnimatePresence>
        {ripples?.map((ripple) => (
          <motion.span
            key={ripple.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
              backgroundColor: rippleColor,
            }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: rippleDuration, ease: "easeOut" }}
            data-testid={`ripple-${ripple.id}`}
          />
        ))}
      </AnimatePresence>
    </Button>
  )
}

interface IconButtonRippleProps extends ButtonRippleProps {
  icon: React.ReactNode
}

export function IconButtonRipple({
  icon,
  rippleColor = "rgba(255, 255, 255, 0.3)",
  ...props
}: IconButtonRippleProps) {
  return (
    <ButtonRipple
      size="icon"
      rippleColor={rippleColor}
      data-testid="icon-button-ripple"
      {...props}
    >
      {icon}
    </ButtonRipple>
  )
}
