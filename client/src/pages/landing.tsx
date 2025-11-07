import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { 
  ArrowRight, TrendingUp, Sparkles, Shield, Check, ChevronRight, BarChart3, Lightbulb, 
  Wallet, Brain, Zap, Clock, TrendingDown, X, User, ChevronLeft, Target, Lock,
  CreditCard, DollarSign, Calendar, Bell, PieChart, Activity, Star, Code, CheckCircle2, Mail, Trash2,
  Info, CheckCircle
} from "lucide-react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { Footer } from "@/components/footer";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { PhoneLogin } from "@/components/phone-login";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";

// Animated particles background component
function AnimatedParticles() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 2,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden opacity-30 pointer-events-none">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-gradient-to-br from-primary to-chart-2"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 15, 0],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// Animated counter component
function AnimatedCounter({ end, duration = 2 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = end / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [end, duration]);

  return <span>{count.toLocaleString()}</span>;
}

// Waitlist Form Component
function WaitlistForm() {
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);

  const waitlistSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    name: z.string().optional(),
    honeypot: z.string().optional(),
  });

  type WaitlistFormData = z.infer<typeof waitlistSchema>;

  const form = useForm<WaitlistFormData>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: {
      email: "",
      name: "",
      honeypot: "",
    },
  });

  const onSubmit = async (data: WaitlistFormData) => {
    // Honeypot check - if filled, likely a bot
    if (data.honeypot) {
      console.log("Bot detected via honeypot");
      return;
    }

    try {
      await apiRequest("POST", "/api/waitlist", {
        email: data.email,
        name: data.name || undefined,
      });

      setIsSuccess(true);
      form.reset();

      setTimeout(() => {
        setIsSuccess(false);
      }, 5000);
    } catch (error: any) {
      toast({
        title: "Something went wrong",
        description: error.message || "Failed to join waitlist. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card border rounded-xl p-8 space-y-4"
        data-testid="success-message"
      >
        <div className="flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-chart-4/10 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-chart-4" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-xl font-bold">You're on the list!</h3>
          <p className="text-muted-foreground">
            We'll notify you when SaverFlow launches. Get ready to see your financial future.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <Card className="p-6 space-y-6">
      <div className="space-y-2">
        <h3 className="text-2xl font-display font-bold">Join the Waitlist</h3>
        <p className="text-sm text-muted-foreground">
          Be the first to experience SaverFlow
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Hidden honeypot field */}
          <input
            type="text"
            {...form.register("honeypot")}
            className="sr-only"
            tabIndex={-1}
            autoComplete="off"
            data-testid="input-honeypot"
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email address</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    data-testid="input-email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Name <span className="text-muted-foreground text-xs">(optional)</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="text"
                    placeholder="Your name"
                    data-testid="input-name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={form.formState.isSubmitting}
            data-testid="button-submit-waitlist"
          >
            {form.formState.isSubmitting ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2"
                />
                Joining...
              </>
            ) : (
              "Join the waitlist"
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Secure, read-only. We never move your money.{" "}
            <a 
              href="#security"
              className="underline hover:text-foreground transition-colors"
              data-testid="link-security"
            >
              Learn more about security
            </a>
          </p>
        </form>
      </Form>
    </Card>
  );
}

// Interactive Dashboard Demo Component
function DashboardDemo() {
  const [activeView, setActiveView] = useState<'forecast' | 'insights' | 'savings'>('forecast');

  return (
    <div className="space-y-4">
      {/* View Toggle */}
      <div className="flex gap-2 p-1 bg-card/50 rounded-lg border">
        {(['forecast', 'insights', 'savings'] as const).map((view) => (
          <button
            key={view}
            onClick={() => setActiveView(view)}
            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all ${
              activeView === view
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover-elevate'
            }`}
            data-testid={`button-demo-${view}`}
          >
            {view.charAt(0).toUpperCase() + view.slice(1)}
          </button>
        ))}
      </div>

      {/* Animated Dashboard Views */}
      <AnimatePresence mode="wait">
        {activeView === 'forecast' && (
          <motion.div
            key="forecast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-br from-primary/5 to-chart-2/5 rounded-xl p-6 space-y-4 border"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">90-Day Forecast</h3>
              <span className="text-xs px-2 py-1 rounded-full bg-chart-4/20 text-chart-4 font-semibold">
                92% Accurate
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: '30 Days', amount: '+$1,250', change: '+8%' },
                { label: '60 Days', amount: '+$2,480', change: '+12%' },
                { label: '90 Days', amount: '+$3,920', change: '+18%' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-card/80 rounded-lg p-3 text-center space-y-1"
                >
                  <div className="text-xs text-muted-foreground">{item.label}</div>
                  <div className="text-lg font-bold text-chart-4">{item.amount}</div>
                  <div className="text-xs text-chart-2">{item.change}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeView === 'insights' && (
          <motion.div
            key="insights"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-br from-chart-2/5 to-accent/5 rounded-xl p-6 space-y-3 border"
          >
            <h3 className="text-lg font-bold">FlowIQ™ Insights</h3>
            {[
              { icon: Lightbulb, text: 'You can save $340 by skipping 3 subscriptions' },
              { icon: TrendingUp, text: 'Your income stability: Excellent (95/100)' },
              { icon: Clock, text: 'Best time to make large purchases: Week of Nov 15' },
            ].map((insight, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-3 bg-card/80 rounded-lg p-3"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <insight.icon className="w-4 h-4 text-primary" />
                </div>
                <p className="text-sm">{insight.text}</p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {activeView === 'savings' && (
          <motion.div
            key="savings"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-br from-chart-4/5 to-primary/5 rounded-xl p-6 space-y-3 border"
          >
            <h3 className="text-lg font-bold">SmartSave™ Suggestions</h3>
            {[
              { amount: '$75', reason: 'Safe to save today' },
              { amount: '$120', reason: 'Weekly auto-save' },
            ].map((save, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card/80 rounded-lg p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-chart-4">{save.amount}</div>
                    <div className="text-xs text-muted-foreground">{save.reason}</div>
                  </div>
                  <Button size="sm" className="bg-chart-4 hover:bg-chart-4/90">
                    Approve
                  </Button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Testimonials Carousel Component
function TestimonialsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const testimonials = [
    {
      quote: "Finally understand where my money goes each month. The 90-day forecast is a game changer.",
      author: "Sarah M.",
      role: "Small Business Owner",
      color: "chart-4",
    },
    {
      quote: "Saved $850 in 3 months just by following the AI suggestions. No stress, no guilt.",
      author: "Marcus T.",
      role: "Teacher",
      color: "primary",
    },
    {
      quote: "Love how it shows if I can actually afford something before I buy it. No more regret purchases.",
      author: "Jessica L.",
      role: "Freelance Designer",
      color: "chart-2",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-8 space-y-6">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-5 h-5 fill-chart-4 text-chart-4" />
              ))}
            </div>
            <p className="text-lg leading-relaxed italic">"{testimonials[currentIndex].quote}"</p>
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-${testimonials[currentIndex].color} to-accent flex items-center justify-center`}>
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-semibold">{testimonials[currentIndex].author}</div>
                <div className="text-sm text-muted-foreground">{testimonials[currentIndex].role}</div>
              </div>
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-center gap-4 mt-6">
        <Button
          variant="outline"
          size="icon"
          onClick={handlePrev}
          data-testid="button-testimonial-prev"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div className="flex gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                i === currentIndex ? 'bg-primary w-6' : 'bg-muted-foreground/30'
              }`}
              data-testid={`button-testimonial-dot-${i}`}
            />
          ))}
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={handleNext}
          data-testid="button-testimonial-next"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

// Pricing Toggle and Cards Component
function PricingToggle() {
  const [isYearly, setIsYearly] = useState(false);

  const pricingPlans = [
    {
      id: 'essential',
      name: 'Essential',
      monthlyPrice: 4.99,
      yearlyPrice: 49.90,
      popular: false,
      features: [
        'Connect up to 3 accounts',
        '90-day forecast',
        'Weekly insights',
      ],
      buttonVariant: 'outline' as const,
    },
    {
      id: 'pro',
      name: 'Pro',
      monthlyPrice: 9.99,
      yearlyPrice: 99.90,
      popular: true,
      features: [
        'Unlimited accounts',
        'What-if scenarios',
        'SmartSave suggestions',
        'Advanced insights',
      ],
      buttonVariant: 'default' as const,
    },
    {
      id: 'business',
      name: 'Business',
      monthlyPrice: 14.99,
      yearlyPrice: 149.90,
      popular: false,
      features: [
        'All Pro features',
        'Payout and invoice tracking',
        'Tax reserve automation',
        'Priority support',
      ],
      buttonVariant: 'outline' as const,
    },
  ];

  return (
    <div className="space-y-12">
      {/* Toggle Switch */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="flex items-center justify-center gap-4"
      >
        <span
          className={`text-lg font-medium transition-colors ${
            !isYearly ? 'text-foreground' : 'text-muted-foreground'
          }`}
          data-testid="text-monthly"
        >
          Monthly
        </span>
        <Switch
          checked={isYearly}
          onCheckedChange={setIsYearly}
          data-testid="switch-billing"
        />
        <div className="flex items-center gap-2">
          <span
            className={`text-lg font-medium transition-colors ${
              isYearly ? 'text-foreground' : 'text-muted-foreground'
            }`}
            data-testid="text-yearly"
          >
            Yearly
          </span>
          <Badge 
            className="bg-chart-4 hover:bg-chart-4 text-white"
            data-testid="badge-save"
          >
            Save 17%
          </Badge>
        </div>
      </motion.div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {pricingPlans.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className={`p-8 space-y-6 h-full flex flex-col ${
                plan.popular
                  ? 'border-2 border-primary shadow-xl hover:shadow-2xl'
                  : 'hover-elevate'
              } transition-all`}
              data-testid={`card-pricing-${plan.id}`}
            >
              {/* Card Header */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold" data-testid={`text-plan-name-${plan.id}`}>
                    {plan.name}
                  </h3>
                  {plan.popular && (
                    <Badge 
                      className="bg-primary hover:bg-primary text-primary-foreground"
                      data-testid="badge-popular"
                    >
                      Most popular
                    </Badge>
                  )}
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <motion.div
                    key={isYearly ? 'yearly' : 'monthly'}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-baseline gap-1"
                  >
                    <span className="text-5xl font-bold" data-testid={`text-price-${plan.id}`}>
                      ${isYearly ? plan.yearlyPrice.toFixed(2) : plan.monthlyPrice.toFixed(2)}
                    </span>
                    <span className="text-muted-foreground text-lg" data-testid={`text-period-${plan.id}`}>
                      /{isYearly ? 'yr' : 'mo'}
                    </span>
                  </motion.div>
                </div>
              </div>

              {/* Features List */}
              <div className="space-y-3 flex-1">
                {plan.features.map((feature, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3"
                    data-testid={`feature-${plan.id}-${i}`}
                  >
                    <CheckCircle className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span className="text-sm leading-relaxed">{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              <Button
                variant={plan.buttonVariant}
                size="lg"
                className="w-full"
                data-testid={`button-trial-${plan.id}`}
              >
                Start free trial
              </Button>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Free Trial Callout */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 }}
        className="text-center"
      >
        <p className="text-sm text-muted-foreground" data-testid="text-trial-info">
          All plans include a 7-day free trial. Cancel anytime.
        </p>
      </motion.div>
    </div>
  );
}

export default function Landing() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [, navigate] = useLocation();
  const [devLoginLoading, setDevLoginLoading] = useState(false);

  // Clear dev mode logout flag when user is authenticated (for OAuth/Google login)
  useEffect(() => {
    if (user && import.meta.env.DEV) {
      const urlParams = new URLSearchParams(window.location.search);
      // Only clear if NOT just logged out (logout param present)
      if (!urlParams.has('logout')) {
        sessionStorage.removeItem('devModeLoggedOut');
      }
    }
  }, [user]);

  // Dev-login handler (only available in development)
  const handleDevLogin = async () => {
    setDevLoginLoading(true);
    try {
      const response = await fetch('/api/dev-login', {
        method: 'GET',
        credentials: 'include', // Important: include cookies
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Dev Session Created! 🚀",
          description: "Redirecting to onboarding...",
        });
        
        // Wait a moment for toast to show, then redirect
        setTimeout(() => {
          navigate('/onboarding');
        }, 500);
      } else {
        throw new Error(data.message || 'Dev login failed');
      }
    } catch (error: any) {
      console.error('Dev login error:', error);
      toast({
        title: "Dev Login Failed",
        description: error.message || "Failed to create development session",
        variant: "destructive",
      });
    } finally {
      setDevLoginLoading(false);
    }
  };

  const isDevelopment = import.meta.env.DEV;

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Schema.org markup for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "SaverFlow",
            "applicationCategory": "FinanceApplication",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD",
              "priceValidUntil": "2025-12-31",
              "availability": "https://schema.org/InStock",
              "name": "7-Day Free Trial"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.9",
              "ratingCount": "500"
            },
            "description": "AI-powered cash flow forecasting that shows you where your money will be in 30, 60, and 90 days. Get smart savings suggestions and insights tailored to your financial life.",
            "operatingSystem": "Web, iOS, Android"
          })
        }}
      />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900 dark:bg-slate-950 border-b border-slate-800 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="text-white">
                <HamburgerMenu />
              </div>
              <a href="/" className="cursor-pointer">
                <Logo size="lg" />
              </a>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <Button 
                  variant="ghost" 
                  className="text-white hover:text-white hover:bg-white/10" 
                  data-testid="link-logout"
                  onClick={async () => {
                    try {
                      // Set dev mode logout flag to prevent auto-reauth in development
                      if (import.meta.env.DEV) {
                        sessionStorage.setItem('devModeLoggedOut', 'true');
                      }
                      // Call logout endpoint to destroy session
                      await fetch("/api/logout", { method: "GET", credentials: "include" });
                      // Immediately clear the user query cache to prevent showing stale data
                      queryClient.setQueryData(["/api/auth/user"], null);
                      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
                      // Navigate to landing page with logout parameter
                      window.location.href = "/?logout=success";
                    } catch (error) {
                      console.error("Logout error:", error);
                      // Still navigate away even if logout fails
                      window.location.href = "/?logout=success";
                    }
                  }}
                >
                  Sign Out
                </Button>
              ) : (
                <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" className="text-white hover:text-white hover:bg-white/10" data-testid="link-login">
                      Sign In
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <PhoneLogin />
                    
                    <div className="mt-6 space-y-3">
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-muted"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <a href="/api/login" className="block">
                          <Button 
                            variant="outline" 
                            size="lg" 
                            className="w-full"
                            data-testid="button-google-login-header"
                          >
                            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            Google
                          </Button>
                        </a>
                        <a href="/api/login" className="block">
                          <Button 
                            variant="outline" 
                            size="lg" 
                            className="w-full"
                            data-testid="button-apple-login-header"
                          >
                            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                            </svg>
                            Apple
                          </Button>
                        </a>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
              <div className="text-white">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Waitlist Form */}
      <main>
        <section className="relative min-h-[85vh] pt-24 sm:pt-32 pb-20 overflow-hidden">
          {/* Animated gradient background with particles */}
          <div className="absolute inset-0 bg-gradient-to-br from-brand-navy/10 via-background to-brand-blue/10 dark:from-brand-navy/20 dark:to-brand-blue/20" />
          <AnimatedParticles />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left: Hero Content */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="space-y-6"
              >
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="text-5xl sm:text-6xl md:text-7xl font-display font-bold tracking-tight leading-tight"
                  data-testid="hero-headline"
                >
                  See your next 90 days of{" "}
                  <span className="gradient-text">money</span> before it happens
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="text-lg text-muted-foreground leading-relaxed"
                  data-testid="hero-subtext"
                >
                  SaverFlow shows your future balance, predicts expenses, and helps you save smarter
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="pt-4"
                >
                  <p className="text-sm text-muted-foreground flex items-center gap-2" data-testid="reassurance-line">
                    <Shield className="w-4 h-4 text-chart-4" />
                    Secure, read-only. We never move your money.
                  </p>
                </motion.div>
              </motion.div>

              {/* Right: Waitlist Form */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="relative flex items-center justify-center lg:justify-end"
              >
                <div className="w-full max-w-md">
                  <WaitlistForm />
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      {/* Security/Trust Section */}
      <section id="security" className="py-20 px-4 sm:px-6 lg:px-8 border-y bg-gradient-to-r from-primary/5 to-chart-2/5" data-testid="section-security">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4 mb-16"
          >
            <h2 className="text-3xl font-bold" data-testid="heading-security">
              Your security is our priority
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Lock,
                title: 'Read-only bank connections',
                description: 'Through trusted providers like Plaid',
              },
              {
                icon: Shield,
                title: 'Bank-level encryption',
                description: 'In transit and at rest',
              },
              {
                icon: X,
                title: 'Disconnect anytime',
                description: 'You control your data',
              },
              {
                icon: Trash2,
                title: 'Delete your data',
                description: 'Available in settings',
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="p-6 space-y-4 h-full text-center" data-testid={`card-security-${i}`}>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
                    <feature.icon className="w-6 h-6 text-primary" data-testid={`icon-security-${i}`} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold" data-testid={`title-security-${i}`}>
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground" data-testid={`description-security-${i}`}>
                      {feature.description}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Dashboard Preview Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8" data-testid="section-demo-dashboard">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="text-center space-y-4 mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-display font-bold" data-testid="heading-demo-dashboard">
              Your financial forecast at a glance
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="subheading-demo-dashboard">
              See where your money is headed with confidence-scored predictions
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Confidence Badge */}
            <div className="flex justify-center">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border cursor-help" data-testid="badge-confidence">
                      <Info className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">
                        <span style={{ color: 'hsl(var(--brand-lime))' }} className="font-bold">85%</span> Confidence
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent data-testid="tooltip-confidence">
                    <p>Based on your spending patterns and income history</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* Forecast Chart */}
            <Card data-testid="card-forecast-chart">
              <CardContent className="pt-6">
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { day: 'Today', P10: 5247, P50: 5247, P90: 5247 },
                        { day: '+30d', P10: 3800, P50: 4500, P90: 5200 },
                        { day: '+60d', P10: 3200, P50: 4200, P90: 5400 },
                        { day: '+90d', P10: 2900, P50: 4000, P90: 5600 },
                      ]}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                      <XAxis 
                        dataKey="day" 
                        className="text-xs"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <YAxis 
                        className="text-xs"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        tickFormatter={(value) => `$${value.toLocaleString()}`}
                        domain={[0, 10000]}
                      />
                      <RechartsTooltip 
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Legend 
                        wrapperStyle={{ paddingTop: '20px' }}
                        formatter={(value) => {
                          const labels: Record<string, string> = {
                            P10: 'Worst Case (P10)',
                            P50: 'Expected (P50)',
                            P90: 'Best Case (P90)',
                          };
                          return labels[value] || value;
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="P10" 
                        stroke="hsl(var(--muted-foreground))" 
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ fill: 'hsl(var(--muted-foreground))', r: 4 }}
                        activeDot={{ r: 6 }}
                        data-testid="line-p10"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="P50" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        dot={{ fill: 'hsl(var(--primary))', r: 5 }}
                        activeDot={{ r: 7 }}
                        data-testid="line-p50"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="P90" 
                        stroke="hsl(var(--chart-4))" 
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ fill: 'hsl(var(--chart-4))', r: 4 }}
                        activeDot={{ r: 6 }}
                        data-testid="line-p90"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* SmartSave Suggestion Card */}
            <Card className="hover-elevate transition-all" data-testid="card-smartsave-suggestion">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Lightbulb className="w-5 h-5 text-primary" data-testid="icon-smartsave" />
                    </div>
                    <div className="space-y-3 flex-1">
                      <h3 className="font-semibold text-lg" data-testid="title-smartsave">
                        SmartSave suggestion
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-smartsave">
                        You spent $85 less on dining this week. Save this amount to reach your Emergency Fund 2 months faster.
                      </p>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-4">
                    <Badge 
                      className="text-lg font-bold px-4 py-2" 
                      style={{ backgroundColor: 'hsl(var(--brand-lime))', color: 'hsl(var(--brand-navy))' }}
                      data-testid="badge-amount"
                    >
                      $85
                    </Badge>
                    <Button variant="outline" size="sm" data-testid="button-apply-suggestion">
                      Apply suggestion
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Interactive Dashboard Demo */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4 mb-12"
          >
            <h2 className="text-4xl sm:text-5xl font-bold">See your money in motion</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Switch between forecast views, insights, and savings suggestions in real-time
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <DashboardDemo />
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8" data-testid="section-pricing">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4 mb-12"
          >
            <h2 className="text-4xl sm:text-5xl font-display font-bold" data-testid="heading-pricing">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-pricing-subtitle">
              Start free, upgrade anytime. No hidden fees.
            </p>
          </motion.div>

          {/* Billing Toggle */}
          <PricingToggle />
        </div>
      </section>

      {/* Social Proof with Animated Counters */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/5 to-chart-2/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { end: 347, prefix: '$', suffix: '/mo', label: 'Users save on average' },
              { end: 92, suffix: '%', label: 'Forecast accuracy' },
              { end: 5, suffix: ' min', label: 'Aha moment in <' },
              { end: 2.4, prefix: '$', suffix: 'M', label: 'Saved by our community' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="space-y-2"
                data-testid={`stat-${i}`}
              >
                <div className="text-5xl font-bold gradient-text">
                  {stat.prefix}
                  <AnimatedCounter end={stat.end} />
                  {stat.suffix}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Showcase - Proprietary Technologies */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4 mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold">Powered by proprietary AI</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              SaverFlow's exclusive technologies work together to give you unmatched financial clarity
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: 'FlowIQ™',
                tagline: '90-Day Money Forecast',
                description: 'See exactly what\'s coming in 30, 60, and 90 days based on YOUR spending patterns—not budgets or generic estimates. Learns how YOU use money and gets smarter over time.',
                color: 'primary',
              },
              {
                icon: Lightbulb,
                title: 'SmartSave™',
                tagline: 'Automated Savings You\'ll Never Miss',
                description: 'Get personalized saving suggestions tailored to YOUR patterns—not generic advice. Set it and forget it. We find safe amounts to save automatically based on how YOU spend.',
                color: 'chart-2',
              },
              {
                icon: Zap,
                title: 'AutoSave™',
                tagline: 'Permission-Based Automation',
                description: 'Set it and forget it. We learn YOUR spending patterns and move money automatically (with your permission). Saves amounts you won\'t miss based on how YOU use money.',
                color: 'chart-4',
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <Card className="p-8 space-y-6 hover-elevate transition-all h-full border-2 hover:border-primary/50 group">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-${feature.color}/20 to-${feature.color}/10 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-8 h-8 text-${feature.color}`} />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-2xl font-bold">{feature.title}</h3>
                      <p className="text-sm text-primary font-medium">{feature.tagline}</p>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4 mb-12"
          >
            <h2 className="text-4xl sm:text-5xl font-bold">SaverFlow vs Traditional Banking Apps</h2>
            <p className="text-xl text-muted-foreground">
              See why thousands are switching to the future of money management
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Card className="overflow-hidden">
              <div className="grid grid-cols-3 gap-0">
                <div className="p-4 bg-muted/50 font-semibold"></div>
                <div className="p-4 bg-gradient-to-br from-primary/10 to-chart-2/10 font-semibold text-center border-x">
                  SaverFlow
                </div>
                <div className="p-4 bg-muted/50 font-semibold text-center">Traditional Apps</div>
              </div>

              {[
                { feature: '90-day cash flow forecast', saverflow: true, traditional: false },
                { feature: 'AI-powered savings suggestions', saverflow: true, traditional: false },
                { feature: 'Real-time spending insights', saverflow: true, traditional: true },
                { feature: 'Behavioral pattern analysis', saverflow: true, traditional: false },
                { feature: 'Predictive shortage alerts', saverflow: true, traditional: false },
                { feature: 'Basic transaction tracking', saverflow: true, traditional: true },
                { feature: 'Gamification & rewards', saverflow: true, traditional: false },
                { feature: 'SMS-based authentication', saverflow: true, traditional: false },
              ].map((row, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className={`grid grid-cols-3 gap-0 ${i % 2 === 0 ? 'bg-background' : 'bg-muted/10'}`}
                >
                  <div className="p-4 text-sm">{row.feature}</div>
                  <div className="p-4 flex items-center justify-center border-x">
                    {row.saverflow ? (
                      <Check className="w-6 h-6 text-chart-4" data-testid={`check-saverflow-${i}`} />
                    ) : (
                      <X className="w-6 h-6 text-muted-foreground/30" />
                    )}
                  </div>
                  <div className="p-4 flex items-center justify-center">
                    {row.traditional ? (
                      <Check className="w-6 h-6 text-muted-foreground" />
                    ) : (
                      <X className="w-6 h-6 text-destructive/50" data-testid={`x-traditional-${i}`} />
                    )}
                  </div>
                </motion.div>
              ))}
            </Card>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8" data-testid="section-how-it-works">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4 mb-16"
          >
            <h2 className="text-3xl font-display font-bold" data-testid="heading-how-it-works">
              How it works
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: 'Connect safely',
                description: 'Link your bank with read-only access. We never move money.',
              },
              {
                icon: TrendingUp,
                title: 'See your forecast',
                description: 'View your 30/60/90-day balance predictions with confidence scores.',
              },
              {
                icon: Sparkles,
                title: 'Save smarter',
                description: 'Get AI-powered suggestions to save without sacrifice.',
              },
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <Card className="p-6 space-y-4 h-full" data-testid={`card-how-it-works-${i}`}>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <step.icon className="w-6 h-6 text-primary" data-testid={`icon-step-${i}`} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold" data-testid={`title-step-${i}`}>
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed" data-testid={`description-step-${i}`}>
                      {step.description}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/5 to-chart-2/5" data-testid="section-social-proof">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {[
              {
                quote: "SaverFlow gave me clarity I never had. Seeing my forecast changed how I spend.",
                name: "Sarah K.",
                role: "Freelancer",
                initials: "SK",
              },
              {
                quote: "The AI suggestions are spot-on. I'm saving $500/month without feeling restricted.",
                name: "Marcus T.",
                role: "Teacher",
                initials: "MT",
              },
              {
                quote: "Finally, a finance app that doesn't make me anxious. The predictions are surprisingly accurate.",
                name: "Jamie L.",
                role: "Designer",
                initials: "JL",
              },
            ].map((testimonial, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <Card className="p-6 space-y-4 h-full" data-testid={`card-testimonial-${i}`}>
                  <div className="flex items-center gap-3">
                    <Avatar data-testid={`avatar-${i}`}>
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {testimonial.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold" data-testid={`name-${i}`}>
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-muted-foreground" data-testid={`role-${i}`}>
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed italic" data-testid={`quote-${i}`}>
                    "{testimonial.quote}"
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <p className="text-lg font-medium text-muted-foreground" data-testid="text-trust">
              Trusted by over 500 people building better flow
            </p>
          </motion.div>
        </div>
      </section>

      {/* Testimonials Carousel */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/5 to-chart-2/5">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4 mb-12"
          >
            <h2 className="text-4xl sm:text-5xl font-bold">Loved by savers everywhere</h2>
            <p className="text-xl text-muted-foreground">
              Join hundreds who've transformed their financial lives
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <TestimonialsCarousel />
          </motion.div>
        </div>
      </section>

      {/* Final CTA Section - Simplified */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-primary/10 via-chart-2/10 to-background">
        <div className="max-w-4xl mx-auto relative text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <h2 className="text-4xl sm:text-5xl font-bold leading-tight">
              Ready to take control of your finances?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Start your free trial today. No credit card required.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button 
              asChild
              size="lg" 
              className="w-full sm:w-auto text-lg px-8 py-6"
              data-testid="button-cta-signup"
            >
              <a href="/api/login">
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </a>
            </Button>
            <Button 
              asChild
              variant="outline" 
              size="lg" 
              className="w-full sm:w-auto text-lg px-8 py-6"
              data-testid="button-cta-learn-more"
            >
              <Link href="/how-it-works">
                Learn More
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground"
          >
            {[
              { icon: Shield, text: 'Bank-level security' },
              { icon: Check, text: 'Free 7-day trial' },
              { icon: Lock, text: 'Read-only access' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <item.icon className="w-4 h-4 text-chart-4" />
                <span>{item.text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <Footer />

      {/* Dev-login floating button (development only) */}
      {isDevelopment && !user && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-6 right-6 z-50"
        >
          <Button
            onClick={handleDevLogin}
            disabled={devLoginLoading}
            size="lg"
            className="gap-2 shadow-2xl hover:scale-105 transition-transform"
            data-testid="button-dev-login"
          >
            <Code className="w-5 h-5" />
            {devLoginLoading ? 'Creating Session...' : 'Dev Login'}
          </Button>
        </motion.div>
      )}
    </div>
  );
}
