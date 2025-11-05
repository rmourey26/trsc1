import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const gradients = {
  primary: "bg-gradient-to-r from-[hsl(260,80%,62%)] to-[hsl(235,70%,62%)]",
  primaryVertical: "bg-gradient-to-b from-[hsl(260,80%,62%)] to-[hsl(235,70%,62%)]",
  primaryDiagonal: "bg-gradient-to-br from-[hsl(260,80%,62%)] to-[hsl(235,70%,62%)]",
  
  accent: "bg-gradient-to-r from-[hsl(280,70%,65%)] to-[hsl(260,75%,60%)]",
  accentVertical: "bg-gradient-to-b from-[hsl(280,70%,65%)] to-[hsl(260,75%,60%)]",
  
  success: "bg-gradient-to-r from-[hsl(165,75%,55%)] to-[hsl(145,70%,50%)]",
  successVertical: "bg-gradient-to-b from-[hsl(165,75%,55%)] to-[hsl(145,70%,50%)]",
  
  energy: "bg-gradient-to-r from-[hsl(340,85%,65%)] to-[hsl(20,95%,60%)]",
  energyVertical: "bg-gradient-to-b from-[hsl(340,85%,65%)] to-[hsl(20,95%,60%)]",
  
  subtle: "bg-gradient-to-r from-[hsl(235,70%,95%)] to-[hsl(240,20%,98%)]",
  subtleVertical: "bg-gradient-to-b from-[hsl(235,70%,95%)] to-[hsl(240,20%,98%)]",
  
  dark: "bg-gradient-to-r from-[hsl(240,25%,8%)] to-[hsl(240,20%,12%)]",
  darkVertical: "bg-gradient-to-b from-[hsl(240,25%,8%)] to-[hsl(240,20%,12%)]",
} as const

export const gradientText = {
  primary: "bg-gradient-to-r from-[hsl(260,80%,62%)] to-[hsl(235,70%,62%)] bg-clip-text text-transparent",
  accent: "bg-gradient-to-r from-[hsl(280,70%,65%)] to-[hsl(260,75%,60%)] bg-clip-text text-transparent",
  success: "bg-gradient-to-r from-[hsl(165,75%,55%)] to-[hsl(145,70%,50%)] bg-clip-text text-transparent",
  energy: "bg-gradient-to-r from-[hsl(340,85%,65%)] to-[hsl(20,95%,60%)] bg-clip-text text-transparent",
} as const

export const glassmorphism = {
  light: "bg-white/70 backdrop-blur-xl border border-white/20",
  dark: "bg-black/30 backdrop-blur-xl border border-white/10",
  card: "bg-card/70 backdrop-blur-xl border border-card-border/50",
  strong: "bg-background/90 backdrop-blur-2xl border border-border/50",
  subtle: "bg-background/50 backdrop-blur-md border border-border/30",
} as const

export const shadows = {
  xs: "shadow-xs",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
  xl: "shadow-xl",
  "2xl": "shadow-2xl",
  none: "shadow-none",
} as const

export const glowEffects = {
  primary: "shadow-[0_0_20px_hsl(var(--primary)/0.3)]",
  primaryHover: "hover:shadow-[0_0_30px_hsl(var(--primary)/0.5)]",
  primaryStrong: "shadow-[0_0_40px_hsl(var(--primary)/0.6)]",
  
  accent: "shadow-[0_0_20px_hsl(var(--accent)/0.3)]",
  accentHover: "hover:shadow-[0_0_30px_hsl(var(--accent)/0.5)]",
  accentStrong: "shadow-[0_0_40px_hsl(var(--accent)/0.6)]",
  
  success: "shadow-[0_0_20px_hsl(165,75%,55%,0.3)]",
  successHover: "hover:shadow-[0_0_30px_hsl(165,75%,55%,0.5)]",
  
  soft: "shadow-[0_0_15px_hsl(var(--foreground)/0.1)]",
} as const

export const animationTimings = {
  fastest: "100ms",
  fast: "200ms",
  normal: "300ms",
  slow: "500ms",
  slowest: "700ms",
} as const

export const easings = {
  spring: [0.25, 0.1, 0.25, 1],
  easeOut: [0, 0, 0.2, 1],
  easeIn: [0.4, 0, 1, 1],
  easeInOut: [0.4, 0, 0.2, 1],
  bounce: [0.68, -0.55, 0.265, 1.55],
} as const

export const borderGradients = {
  primary: "border-2 border-transparent bg-gradient-to-r from-[hsl(260,80%,62%)] to-[hsl(235,70%,62%)] bg-clip-border",
  accent: "border-2 border-transparent bg-gradient-to-r from-[hsl(280,70%,65%)] to-[hsl(260,75%,60%)] bg-clip-border",
  subtle: "border border-transparent bg-gradient-to-r from-[hsl(var(--border))] to-[hsl(var(--border)/0.5)] bg-clip-border",
} as const

export function generateGradient(
  from: string,
  to: string,
  direction: "r" | "l" | "t" | "b" | "br" | "bl" | "tr" | "tl" = "r"
): string {
  const directionMap = {
    r: "to-r",
    l: "to-l",
    t: "to-t",
    b: "to-b",
    br: "to-br",
    bl: "to-bl",
    tr: "to-tr",
    tl: "to-tl",
  }
  
  return `bg-gradient-${directionMap[direction]} from-[${from}] to-[${to}]`
}

export function generateGlassmorphism(
  bgOpacity: number = 0.7,
  blurStrength: "sm" | "md" | "lg" | "xl" | "2xl" = "xl",
  borderOpacity: number = 0.2
): string {
  const blurMap = {
    sm: "backdrop-blur-sm",
    md: "backdrop-blur-md",
    lg: "backdrop-blur-lg",
    xl: "backdrop-blur-xl",
    "2xl": "backdrop-blur-2xl",
  }
  
  return cn(
    `bg-background/${Math.round(bgOpacity * 100)}`,
    blurMap[blurStrength],
    `border border-border/${Math.round(borderOpacity * 100)}`
  )
}

export function generateGlowEffect(
  color: string,
  intensity: "weak" | "medium" | "strong" = "medium"
): string {
  const intensityMap = {
    weak: 0.2,
    medium: 0.4,
    strong: 0.6,
  }
  
  const spread = {
    weak: 15,
    medium: 25,
    strong: 40,
  }
  
  return `shadow-[0_0_${spread[intensity]}px_${color}/${intensityMap[intensity]}]`
}

export const motionPresets = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  },
  
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 10 },
  },
  
  slideLeft: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -10 },
  },
  
  slideRight: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 10 },
  },
  
  scale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },
  
  scaleIn: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
  },
  
  bounce: {
    initial: { opacity: 0, y: -20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 15,
      },
    },
    exit: { opacity: 0, y: 10 },
  },
} as const

export const staggerPresets = {
  list: {
    visible: {
      transition: {
        staggerChildren: 0.07,
        delayChildren: 0.1,
      },
    },
  },
  
  grid: {
    visible: {
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  },
  
  slow: {
    visible: {
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  },
  
  fast: {
    visible: {
      transition: {
        staggerChildren: 0.03,
        delayChildren: 0.05,
      },
    },
  },
} as const

export function withReducedMotion<T>(
  normalAnimation: T,
  reducedAnimation?: Partial<T>
): T {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches

  if (prefersReducedMotion && reducedAnimation) {
    return { ...normalAnimation, ...reducedAnimation } as T
  }

  return normalAnimation
}

export const transitions = {
  fast: { duration: 0.2, ease: "easeOut" },
  normal: { duration: 0.3, ease: "easeOut" },
  slow: { duration: 0.5, ease: "easeOut" },
  spring: { type: "spring", stiffness: 300, damping: 30 },
  springBouncy: { type: "spring", stiffness: 400, damping: 20 },
  springGentle: { type: "spring", stiffness: 200, damping: 25 },
} as const
