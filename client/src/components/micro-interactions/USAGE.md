# SaverFlow Micro-Interactions Library

A comprehensive collection of polished, production-ready micro-interaction components and visual utilities built with Framer Motion and Tailwind CSS.

## Table of Contents

- [Loading Skeletons](#loading-skeletons)
- [Celebrations](#celebrations)
- [Button Ripple Effects](#button-ripple-effects)
- [Loading States](#loading-states)
- [Empty States](#empty-states)
- [Page Transitions](#page-transitions)
- [Visual Effects Utilities](#visual-effects-utilities)

---

## Loading Skeletons

Shimmer-animated loading placeholders that respect reduced motion preferences.

### Basic Usage

```tsx
import { Skeleton, SkeletonCard, SkeletonList, SkeletonChart } from "@/components/micro-interactions"

// Simple skeleton
<Skeleton variant="text" />
<Skeleton variant="avatar" />
<Skeleton variant="button" />

// Multiple skeletons with auto-spacing
<Skeleton variant="text" count={3} />

// Pre-built composite skeletons
<SkeletonCard />
<SkeletonList count={5} />
<SkeletonChart />
```

### Variants

- `default` - Full width rectangle
- `card` - Card-sized rectangle
- `list` - List item sized
- `chart` - Chart container sized
- `text` - Text line (75% width)
- `avatar` - Circular avatar
- `button` - Button sized

### Props

```tsx
interface SkeletonProps {
  variant?: "default" | "card" | "list" | "chart" | "text" | "avatar" | "button"
  shimmer?: boolean  // default: true
  count?: number     // default: 1
  className?: string
}
```

---

## Celebrations

Canvas-based confetti and celebration animations for achievements and milestones.

### Confetti Celebration

```tsx
import { ConfettiCelebration } from "@/components/micro-interactions"

function GoalCompleted() {
  const [celebrate, setCelebrate] = useState(false)
  
  return (
    <>
      <Button onClick={() => setCelebrate(true)}>Complete Goal</Button>
      <ConfettiCelebration 
        trigger={celebrate}
        type="fireworks"
        onComplete={() => setCelebrate(false)}
      />
    </>
  )
}
```

**Types:**
- `default` - Standard burst
- `stars` - Star-shaped particles
- `fireworks` - Continuous fireworks (2s)
- `cannon` - Powerful single burst

### Success Toast

```tsx
import { SuccessToast } from "@/components/micro-interactions"

<SuccessToast
  show={showToast}
  title="Goal Achieved!"
  description="You've saved $500 this month"
  icon="trophy"
  onClose={() => setShowToast(false)}
/>
```

**Icons:** `check`, `star`, `trophy`, `sparkles`

### Milestone Celebration Modal

```tsx
import { MilestoneCelebration } from "@/components/micro-interactions"

<MilestoneCelebration
  show={showMilestone}
  title="Amazing Progress!"
  description="You've reached a major savings milestone"
  amount="$5,000"
  milestone="5K Savings Club"
  onClose={() => setShowMilestone(false)}
  onShare={handleShare}
/>
```

### Level Up Animation

```tsx
import { LevelUpAnimation } from "@/components/micro-interactions"

<LevelUpAnimation
  show={leveledUp}
  level={5}
  title="Level Up!"
  rewards={[
    "Unlock advanced forecasting",
    "Custom savings challenges",
    "Priority support"
  ]}
  onClose={() => setLeveledUp(false)}
/>
```

---

## Button Ripple Effects

Material Design ripple animations with hover pulse effects.

### Basic Usage

```tsx
import { ButtonRipple, IconButtonRipple } from "@/components/micro-interactions"

<ButtonRipple variant="default" hoverPulse>
  Click Me
</ButtonRipple>

<IconButtonRipple 
  icon={<Heart />}
  variant="ghost"
  rippleColor="rgba(255, 100, 100, 0.4)"
/>
```

### Props

```tsx
interface ButtonRippleProps extends ButtonProps {
  rippleColor?: string         // default: "rgba(255, 255, 255, 0.4)"
  rippleDuration?: number      // default: 0.6 (seconds)
  hoverPulse?: boolean        // default: true
}
```

---

## Loading States

Production-ready loading indicators with brand colors.

### Spinner

```tsx
import { Spinner } from "@/components/micro-interactions"

<Spinner size="md" variant="primary" />
```

**Sizes:** `sm`, `md`, `lg`  
**Variants:** `default`, `primary`, `accent`

### Loading Dots

```tsx
import { LoadingDots } from "@/components/micro-interactions"

<LoadingDots size="md" variant="primary" />
```

### Pulse Loader

```tsx
import { PulseLoader } from "@/components/micro-interactions"

<PulseLoader size="lg" variant="accent" />
```

### Progress Bar

```tsx
import { ProgressBar } from "@/components/micro-interactions"

<ProgressBar 
  value={progress}
  max={100}
  showLabel
  variant="primary"
/>
```

### Circular Progress

```tsx
import { CircularProgress } from "@/components/micro-interactions"

<CircularProgress
  value={75}
  size="md"
  showLabel
  variant="primary"
/>
```

### Full Page Loader

```tsx
import { FullPageLoader } from "@/components/micro-interactions"

{isLoading && <FullPageLoader message="Loading your data..." variant="primary" />}
```

---

## Empty States

Delightful empty state components with animated entry.

### Full Empty State

```tsx
import { EmptyState } from "@/components/micro-interactions"

<EmptyState
  variant="noData"
  title="No transactions yet"
  description="Start by connecting your bank account to see your transactions here."
  actionLabel="Connect Account"
  actionHref="/connections"
  secondaryActionLabel="Learn More"
  secondaryActionHref="/how-it-works"
  animated
/>
```

**Variants:**
- `default` - Neutral state
- `noData` - No data available
- `error` - Error occurred
- `success` - Success state
- `firstTime` - First-time user

### Compact Empty State

```tsx
import { CompactEmptyState } from "@/components/micro-interactions"

<CompactEmptyState
  variant="noData"
  message="No goals set yet"
  actionLabel="Create Goal"
  onAction={handleCreateGoal}
/>
```

### Inline Empty State

```tsx
import { InlineEmptyState } from "@/components/micro-interactions"

<InlineEmptyState
  variant="noData"
  message="No notifications"
/>
```

---

## Page Transitions

Smooth page and component transitions with reduced motion support.

### Page Transition Wrapper

```tsx
import { PageTransition } from "@/components/micro-interactions"

function MyPage() {
  return (
    <PageTransition variant="slideUp" duration={0.3}>
      <div>Page content...</div>
    </PageTransition>
  )
}
```

**Variants:** `fade`, `slide`, `slideUp`, `slideDown`, `scale`, `slideScale`

### Fade Transition

```tsx
import { FadeTransition } from "@/components/micro-interactions"

<FadeTransition show={isVisible}>
  <div>Content</div>
</FadeTransition>
```

### Slide Transition

```tsx
import { SlideTransition } from "@/components/micro-interactions"

<SlideTransition show={isOpen} direction="right">
  <Sidebar />
</SlideTransition>
```

**Directions:** `left`, `right`, `up`, `down`

### Modal Transition

```tsx
import { ModalTransition } from "@/components/micro-interactions"

<ModalTransition show={showModal} onClose={handleClose}>
  <Card className="p-6">
    Modal content
  </Card>
</ModalTransition>
```

### Stagger Animations

```tsx
import { StaggerContainer, StaggerItem } from "@/components/micro-interactions"

<StaggerContainer staggerDelay={0.1}>
  {items.map(item => (
    <StaggerItem key={item.id} variant="slideUp">
      <Card>{item.content}</Card>
    </StaggerItem>
  ))}
</StaggerContainer>
```

### List Animation

```tsx
import { ListAnimation } from "@/components/micro-interactions"

<ListAnimation staggerDelay={0.05}>
  {items.map(item => (
    <div key={item.id}>{item.content}</div>
  ))}
</ListAnimation>
```

---

## Visual Effects Utilities

Helper functions and constants for consistent visual effects.

### Gradients

```tsx
import { gradients, gradientText } from "@/components/micro-interactions"

// Pre-defined gradients
<div className={gradients.primary}>Gradient background</div>
<h1 className={gradientText.primary}>Gradient text</h1>

// Generate custom gradient
import { generateGradient } from "@/components/micro-interactions"
const customGrad = generateGradient("hsl(260,80%,62%)", "hsl(235,70%,62%)", "br")
```

**Available Gradients:**
- `primary`, `primaryVertical`, `primaryDiagonal`
- `accent`, `accentVertical`
- `success`, `successVertical`
- `energy`, `energyVertical`
- `subtle`, `subtleVertical`
- `dark`, `darkVertical`

### Glassmorphism

```tsx
import { glassmorphism, generateGlassmorphism } from "@/components/micro-interactions"

// Pre-defined
<div className={glassmorphism.card}>Glass card</div>

// Custom
const customGlass = generateGlassmorphism(0.8, "xl", 0.3)
<div className={customGlass}>Custom glass</div>
```

**Presets:** `light`, `dark`, `card`, `strong`, `subtle`

### Glow Effects

```tsx
import { glowEffects, generateGlowEffect } from "@/components/micro-interactions"

<Button className={glowEffects.primaryHover}>
  Glowing button
</Button>

// Custom glow
const customGlow = generateGlowEffect("hsl(var(--accent))", "strong")
```

### Motion Presets

```tsx
import { motionPresets, staggerPresets } from "@/components/micro-interactions"

<motion.div {...motionPresets.fadeIn}>
  Fade in content
</motion.div>

<motion.div variants={staggerPresets.list}>
  {/* Staggered children */}
</motion.div>
```

**Motion Presets:**
- `fadeIn`, `slideUp`, `slideDown`, `slideLeft`, `slideRight`
- `scale`, `scaleIn`, `bounce`

**Stagger Presets:**
- `list`, `grid`, `slow`, `fast`

### Animation Timings

```tsx
import { animationTimings, transitions } from "@/components/micro-interactions"

// Duration values
animationTimings.fast        // "200ms"
animationTimings.normal      // "300ms"

// Framer Motion transitions
<motion.div transition={transitions.spring}>
  Animated
</motion.div>
```

**Transitions:**
- `fast`, `normal`, `slow`
- `spring`, `springBouncy`, `springGentle`

### Reduced Motion

```tsx
import { withReducedMotion } from "@/components/micro-interactions"

const animation = withReducedMotion(
  { scale: [1, 1.2, 1], duration: 0.5 },  // Normal
  { scale: 1, duration: 0.1 }              // Reduced motion
)
```

---

## Best Practices

1. **Respect User Preferences**: All components automatically respect `prefers-reduced-motion`
2. **Performance**: Use `AnimatePresence` for conditional animations to enable exit animations
3. **Accessibility**: All interactive elements include `data-testid` for testing
4. **Mobile First**: Components are responsive by default
5. **Brand Consistency**: Use the provided gradient and color variants to maintain brand identity

## Examples in Production

### Loading State for Data Fetch

```tsx
import { Skeleton, SkeletonCard } from "@/components/micro-interactions"
import { useQuery } from "@tanstack/react-query"

function TransactionsList() {
  const { data, isLoading } = useQuery({ queryKey: ["/api/transactions"] })
  
  if (isLoading) {
    return <SkeletonList count={5} />
  }
  
  return <div>{/* render transactions */}</div>
}
```

### Success Flow with Celebrations

```tsx
import { ConfettiCelebration, SuccessToast } from "@/components/micro-interactions"
import { useMutation } from "@tanstack/react-query"

function GoalForm() {
  const [showToast, setShowToast] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  
  const mutation = useMutation({
    mutationFn: createGoal,
    onSuccess: () => {
      setShowConfetti(true)
      setShowToast(true)
    }
  })
  
  return (
    <>
      <form onSubmit={handleSubmit}>
        {/* form fields */}
      </form>
      
      <ConfettiCelebration trigger={showConfetti} type="stars" />
      <SuccessToast
        show={showToast}
        title="Goal Created!"
        description="Your savings goal is now active"
        icon="trophy"
        onClose={() => setShowToast(false)}
      />
    </>
  )
}
```

### Page with Transitions

```tsx
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/micro-interactions"

function DashboardPage() {
  return (
    <PageTransition variant="slideUp">
      <StaggerContainer>
        <StaggerItem variant="fadeIn">
          <StatsCard />
        </StaggerItem>
        <StaggerItem variant="fadeIn">
          <ChartCard />
        </StaggerItem>
        <StaggerItem variant="fadeIn">
          <RecentTransactions />
        </StaggerItem>
      </StaggerContainer>
    </PageTransition>
  )
}
```

---

## Support

For questions or issues with these components, please refer to the [main project documentation](../../README.md) or contact the development team.
