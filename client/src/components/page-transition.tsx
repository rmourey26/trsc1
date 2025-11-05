import { motion, AnimatePresence, Variants } from "framer-motion"
import { useLocation } from "wouter"
import { ReactNode } from "react"

interface PageTransitionProps {
  children: ReactNode
  variant?: "fade" | "slide" | "slideUp" | "slideDown" | "scale" | "slideScale"
  duration?: number
  className?: string
}

const transitionVariants: Record<string, Variants> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  
  slide: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
  },
  
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  },
  
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  },
  
  scale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.05 },
  },
  
  slideScale: {
    initial: { opacity: 0, x: -20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: 20, scale: 0.95 },
  },
}

export function PageTransition({
  children,
  variant = "fade",
  duration = 0.3,
  className,
}: PageTransitionProps) {
  const [location] = useLocation()
  const variants = transitionVariants[variant]

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches

  const transition = prefersReducedMotion
    ? { duration: 0.1 }
    : { duration, ease: "easeInOut" }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants}
        transition={transition}
        className={className}
        data-testid="page-transition"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

interface FadeTransitionProps {
  children: ReactNode
  show: boolean
  duration?: number
  className?: string
}

export function FadeTransition({
  children,
  show,
  duration = 0.3,
  className,
}: FadeTransitionProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          className={className}
          data-testid="fade-transition"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface SlideTransitionProps {
  children: ReactNode
  show: boolean
  direction?: "left" | "right" | "up" | "down"
  duration?: number
  className?: string
}

export function SlideTransition({
  children,
  show,
  direction = "right",
  duration = 0.3,
  className,
}: SlideTransitionProps) {
  const slideVariants: Record<string, Variants> = {
    left: {
      initial: { x: "-100%" },
      animate: { x: 0 },
      exit: { x: "-100%" },
    },
    right: {
      initial: { x: "100%" },
      animate: { x: 0 },
      exit: { x: "100%" },
    },
    up: {
      initial: { y: "-100%" },
      animate: { y: 0 },
      exit: { y: "-100%" },
    },
    down: {
      initial: { y: "100%" },
      animate: { y: 0 },
      exit: { y: "100%" },
    },
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial="initial"
          animate="animate"
          exit="exit"
          variants={slideVariants[direction]}
          transition={{ duration, ease: "easeInOut" }}
          className={className}
          data-testid="slide-transition"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface ScaleTransitionProps {
  children: ReactNode
  show: boolean
  duration?: number
  className?: string
}

export function ScaleTransition({
  children,
  show,
  duration = 0.3,
  className,
}: ScaleTransitionProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration, ease: "easeOut" }}
          className={className}
          data-testid="scale-transition"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface StaggerContainerProps {
  children: ReactNode
  staggerDelay?: number
  initialDelay?: number
  className?: string
}

export function StaggerContainer({
  children,
  staggerDelay = 0.07,
  initialDelay = 0.1,
  className,
}: StaggerContainerProps) {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: initialDelay,
      },
    },
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className={className}
      data-testid="stagger-container"
    >
      {children}
    </motion.div>
  )
}

interface StaggerItemProps {
  children: ReactNode
  variant?: "fadeIn" | "slideUp" | "slideLeft" | "scale"
  className?: string
}

export function StaggerItem({
  children,
  variant = "fadeIn",
  className,
}: StaggerItemProps) {
  const itemVariants: Record<string, Variants> = {
    fadeIn: {
      hidden: { opacity: 0 },
      visible: { opacity: 1 },
    },
    slideUp: {
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0 },
    },
    slideLeft: {
      hidden: { opacity: 0, x: 20 },
      visible: { opacity: 1, x: 0 },
    },
    scale: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { opacity: 1, scale: 1 },
    },
  }

  return (
    <motion.div
      variants={itemVariants[variant]}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={className}
      data-testid="stagger-item"
    >
      {children}
    </motion.div>
  )
}

interface ModalTransitionProps {
  children: ReactNode
  show: boolean
  onClose?: () => void
  className?: string
}

export function ModalTransition({
  children,
  show,
  onClose,
  className,
}: ModalTransitionProps) {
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
            data-testid="modal-overlay"
          />
          <motion.div
            className={`fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 ${className}`}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            data-testid="modal-content"
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

interface ListAnimationProps {
  children: ReactNode[]
  staggerDelay?: number
  className?: string
}

export function ListAnimation({
  children,
  staggerDelay = 0.05,
  className,
}: ListAnimationProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
      data-testid="list-animation"
    >
      {children.map((child, index) => (
        <motion.div
          key={index}
          variants={{
            hidden: { opacity: 0, y: 10 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          data-testid={`list-item-${index}`}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  )
}
