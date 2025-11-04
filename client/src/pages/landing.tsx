import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowRight, TrendingUp, Sparkles, Shield, Check, ChevronRight, BarChart3, Lightbulb, Wallet } from "lucide-react";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { Footer } from "@/components/footer";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";

export default function Landing() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();
  
  // Check authentication status - handle 401 gracefully
  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    refetchOnWindowFocus: false,
  });

  const handleWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Thank you for your interest!",
      description: "We'll be in touch soon with early access details.",
    });
    setEmail("");
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-sidebar/95 backdrop-blur-sm border-b border-sidebar-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <HamburgerMenu />
              <Link href="/">
                <div className="cursor-pointer">
                  <Logo size="lg" />
                </div>
              </Link>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <a href="/api/logout">
                  <Button variant="ghost" className="text-sidebar-foreground hover:text-sidebar-foreground" data-testid="link-logout">Sign Out</Button>
                </a>
              ) : (
                <a href="/api/login">
                  <Button variant="ghost" className="text-sidebar-foreground hover:text-sidebar-foreground" data-testid="link-login">Sign In</Button>
                </a>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-32 pb-12 sm:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-block">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  <Sparkles className="w-4 h-4" />
                  <span>Where wellness meets wealth</span>
                </div>
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight">
                See your next 90 days of <span className="text-primary">money</span> before it happens.
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl">
                SaverFlow predicts your next 90 days of money so you can relax and spend with confidence. Not another budgeting app — your financial calm companion.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/api/login" className="w-full sm:w-auto">
                  <Button size="lg" className="text-sm sm:text-base px-4 sm:px-8 w-full" data-testid="button-get-started">
                    Start Free Trial
                    <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  </Button>
                </a>
                <Link href="/how-it-works" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="text-sm sm:text-base px-4 sm:px-8 w-full" data-testid="button-learn-more">
                    How It Works
                    <ChevronRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  </Button>
                </Link>
              </div>
              <p className="text-sm sm:text-base text-muted-foreground font-medium">
                Secure, read only. We never move your money.
              </p>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-chart-4 shrink-0" />
                    <span className="whitespace-nowrap">7-day free trial</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-chart-4 shrink-0" />
                    <span className="whitespace-nowrap">No credit card</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-chart-4 shrink-0" />
                    <span className="whitespace-nowrap">2 min setup</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    <div className="flex -space-x-2 shrink-0">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-primary to-chart-2 border-2 border-background flex items-center justify-center text-xs font-semibold text-white">
                          {String.fromCharCode(64 + i)}
                        </div>
                      ))}
                    </div>
                    <span className="text-muted-foreground leading-tight">
                      <strong className="font-bold text-foreground">Join 500+ people in early access</strong>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Most users save $200+ monthly using SaverFlow's SmartSave™ suggestions.
                  </p>
                </div>
              </div>
            </div>
            <div className="relative space-y-4 sm:space-y-6 hidden sm:block">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-chart-2/20 rounded-3xl blur-3xl" />
              
              {/* Main Flow Card */}
              <Card className="relative p-4 sm:p-6 space-y-3 sm:space-y-4 bg-card/50 backdrop-blur border-2 border-primary/20 hover-elevate transition-all">
                <div className="flex items-center justify-between min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-2 h-2 rounded-full bg-chart-4 animate-pulse shrink-0" />
                    <span className="text-xs sm:text-sm font-medium truncate">Live Balance Flow</span>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-chart-4 shrink-0">+$1,247</span>
                </div>
                <div className="h-28 flex items-end gap-1.5">
                  {[65, 45, 80, 55, 90, 70, 85, 95, 75, 88].map((height, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gradient-to-t from-primary via-chart-2 to-chart-4 rounded-t transition-all hover:opacity-80 cursor-pointer"
                      style={{ 
                        height: `${height}%`,
                        animation: `slideUp 0.5s ease-out ${i * 0.1}s both`
                      }}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">AI Suggested</span>
                    <div className="flex items-baseline gap-1">
                      <Sparkles className="w-3 h-3 text-primary" />
                      <span className="font-bold text-lg text-primary">$325</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">90-Day Forecast</span>
                    <div className="flex items-baseline gap-1">
                      <TrendingUp className="w-3 h-3 text-chart-4" />
                      <span className="font-bold text-lg text-chart-4">+$2,100</span>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Confidence Indicator */}
              <Card className="relative p-3 sm:p-4 bg-card/50 backdrop-blur">
                <div className="flex items-center justify-between min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                      <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-chart-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-muted-foreground">Forecast Confidence</div>
                      <div className="font-semibold text-xs sm:text-sm">87% Accurate</div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-1.5 h-6 rounded-full bg-chart-4" style={{ opacity: i * 0.25 }} />
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 border-y bg-background">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-sm text-muted-foreground mb-8 uppercase tracking-wider font-medium">
            Built with security and privacy in mind
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="w-16 h-16 rounded-lg bg-slate-900 dark:bg-slate-800 flex items-center justify-center">
                <Shield className="w-8 h-8 text-chart-4" />
              </div>
              <div className="text-sm font-semibold">Bank-Level</div>
              <div className="text-xs text-muted-foreground">256-bit Encryption</div>
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="w-16 h-16 rounded-lg bg-slate-900 dark:bg-slate-800 flex items-center justify-center">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" className="text-primary" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 17L12 22L22 17" stroke="currentColor" className="text-primary" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 12L12 17L22 12" stroke="currentColor" className="text-primary" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="text-sm font-semibold">Enterprise-Grade</div>
              <div className="text-xs text-muted-foreground">Security Standards</div>
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="w-16 h-16 rounded-lg bg-slate-900 dark:bg-slate-800 flex items-center justify-center">
                <svg className="w-8 h-8 text-chart-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <div className="text-sm font-semibold">Privacy-First</div>
              <div className="text-xs text-muted-foreground">Data Protection</div>
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="w-16 h-16 rounded-lg bg-slate-900 dark:bg-slate-800 flex items-center justify-center">
                <svg className="w-8 h-8 text-chart-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div className="text-sm font-semibold">Read-Only</div>
              <div className="text-xs text-muted-foreground">Bank Access</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Visual Demo Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold">How it works in 3 simple steps</h2>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              From forecast to savings in seconds. See your next 90 days, get smart insights, and save effortlessly.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1: Forecast */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0 }}
            >
              <Card className="p-6 space-y-4 hover-elevate transition-all h-full border-2 border-primary/20">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <BarChart3 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Step 1</div>
                    <h3 className="text-xl font-bold">Forecast</h3>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  See your next 90 days of money flow. Know exactly when money comes in, when bills hit, and what you'll have left.
                </p>
                <div className="bg-gradient-to-br from-primary/5 to-chart-2/5 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Next 90 Days</span>
                    <span className="font-semibold text-chart-4">87% Confidence</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "30 Days", value: "+$850", color: "chart-4" },
                      { label: "60 Days", value: "+$1,450", color: "chart-2" },
                      { label: "90 Days", value: "+$2,100", color: "primary" }
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ scale: 0.8, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: 0.2 + (i * 0.1) }}
                        className="text-center space-y-1"
                      >
                        <div className={`text-lg font-bold text-${item.color}`}>{item.value}</div>
                        <div className="text-xs text-muted-foreground">{item.label}</div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Step 2: Insight */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="p-6 space-y-4 hover-elevate transition-all h-full border-2 border-chart-2/20">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                    <Lightbulb className="w-6 h-6 text-chart-2" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Step 2</div>
                    <h3 className="text-xl font-bold">Insight</h3>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Get AI-powered analysis of your spending patterns, upcoming shortages, and opportunities to optimize.
                </p>
                <div className="bg-gradient-to-br from-chart-2/5 to-chart-4/5 rounded-lg p-4 space-y-3">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: 0.4 }}
                    className="flex items-start gap-2 text-xs"
                  >
                    <Sparkles className="w-4 h-4 text-chart-2 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium">Spending Insight</div>
                      <div className="text-muted-foreground">Dining out up 15% this week</div>
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: 0.5 }}
                    className="flex items-start gap-2 text-xs"
                  >
                    <Shield className="w-4 h-4 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium">Cash Flow Alert</div>
                      <div className="text-muted-foreground">$200 buffer until next payday</div>
                    </div>
                  </motion.div>
                </div>
              </Card>
            </motion.div>

            {/* Step 3: Save */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Card className="p-6 space-y-4 hover-elevate transition-all h-full border-2 border-chart-4/20">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                    <Wallet className="w-6 h-6 text-chart-4" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">Step 3</div>
                    <h3 className="text-xl font-bold">Save</h3>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Approve AI suggestions to save money automatically. No thinking required. Just tap and save.
                </p>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: 0.6 }}
                  className="bg-gradient-to-br from-chart-4/5 to-primary/5 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="font-medium mb-1">SmartSave™ Suggestion</div>
                      <div className="text-muted-foreground">Save $75 today — you won't miss it</div>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" className="flex-1 bg-chart-4 hover:bg-chart-4/90 text-xs h-7">
                      Approve
                    </Button>
                    <Button size="sm" variant="ghost" className="flex-1 text-xs h-7">
                      Skip
                    </Button>
                  </div>
                </motion.div>
              </Card>
            </motion.div>
          </div>

          {/* Connection Arrow Animation */}
          <div className="hidden md:flex items-center justify-center gap-4 mt-8">
            {[1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.8,
                  delay: 0.8 + (i * 0.2),
                  repeat: Infinity,
                  repeatDelay: 2
                }}
              >
                <ArrowRight className="w-5 h-5 text-muted-foreground/40" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/5 to-chart-2/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <div className="text-4xl sm:text-5xl font-bold text-primary">$12M+</div>
              <div className="text-sm text-muted-foreground">Money Tracked</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl sm:text-5xl font-bold text-chart-4">500+</div>
              <div className="text-sm text-muted-foreground">Early Access Users</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl sm:text-5xl font-bold text-chart-2">90 Days</div>
              <div className="text-sm text-muted-foreground">Forecast Range</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl sm:text-5xl font-bold text-foreground">24/7</div>
              <div className="text-sm text-muted-foreground">Always Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 space-y-3 hover-elevate transition-all">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg key={i} className="w-4 h-4 fill-chart-4 text-chart-4" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm leading-relaxed">"Finally understand where my money goes each month. The 90-day forecast is a game changer."</p>
              <p className="text-xs text-muted-foreground">— Sarah M., Small Business Owner</p>
            </Card>
            <Card className="p-6 space-y-3 hover-elevate transition-all">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg key={i} className="w-4 h-4 fill-chart-4 text-chart-4" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm leading-relaxed">"Saved $850 in 3 months just by following the AI suggestions. No stress, no guilt."</p>
              <p className="text-xs text-muted-foreground">— Marcus T., Teacher</p>
            </Card>
            <Card className="p-6 space-y-3 hover-elevate transition-all">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg key={i} className="w-4 h-4 fill-chart-4 text-chart-4" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm leading-relaxed">"Love how it shows if I can actually afford something before I buy it. No more regret purchases."</p>
              <p className="text-xs text-muted-foreground">— Jamie L., Designer</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-3 sm:space-y-4 mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold px-4">We built this for people who feel behind</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              You're not bad with money. You're just tired of tools that make it harder. Here's what actually helps.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <Card className="p-6 sm:p-8 space-y-3 sm:space-y-4 hover-elevate transition-all">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-semibold">Answer "Can I afford this?"</h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                The question that keeps you up at night. Will you have enough for rent next month? That dinner out? We show you 30, 60, 90 days ahead—so you know before you worry.
              </p>
            </Card>

            <Card className="p-6 sm:p-8 space-y-3 sm:space-y-4 hover-elevate transition-all">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-chart-2" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-semibold">Save without the guilt</h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                No more "I should be saving more." Our AI finds the money you can actually afford to save right now. Move $25 today. Tap yes. Feel good about it.
              </p>
            </Card>

            <Card className="p-6 sm:p-8 space-y-3 sm:space-y-4 hover-elevate transition-all">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-chart-4" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-semibold">We won't judge your spending</h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Your coffee habit? That impulse buy? Not our business. We show you patterns, not lectures. Bank-level security, read-only access, zero judgment.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="p-6 sm:p-8 md:p-12 space-y-6 sm:space-y-8 bg-gradient-to-br from-primary/5 to-chart-2/5 border-primary/10">
            <div className="text-center space-y-4 sm:space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-medium">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Why we exist</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight px-4">
                Money does not have to feel heavy.
              </h2>
              <div className="space-y-4 sm:space-y-5 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                <p className="text-foreground font-semibold text-lg sm:text-xl pt-2">
                  SaverFlow helps you feel financially well by giving you clarity, calm, and control — savings is simply the result of that wellness.
                </p>
                <p>
                  You work hard for what you earn. SaverFlow gives you a sense of control not by cutting joy but by removing uncertainty. Because confidence feels better than control.
                </p>
                <p className="text-foreground font-medium pt-4">
                  We built SaverFlow because we were tired of finance apps that made people feel worse, not better.
                </p>
                <p>
                  You deserve to know where you stand without the stress. You deserve tools that help, not overwhelm. You deserve to feel secure without sacrificing your life to spreadsheets.
                </p>
                <p className="text-foreground font-medium">
                  That is not a luxury. That is peace of mind. And that is what we are building for you.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold">How it works</h2>
            <p className="text-xl text-muted-foreground">Three simple steps to financial clarity.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Step 1: Connect */}
            <Card className="p-6 space-y-6 hover-elevate transition-all bg-card/50 backdrop-blur border-2 border-primary/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-xl font-bold text-white shadow-lg">
                  1
                </div>
                <div>
                  <h3 className="text-xl font-semibold">One minute to connect. Zero risk.</h3>
                  <p className="text-xs text-muted-foreground">Step 1</p>
                </div>
              </div>
              
              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-3 p-3 bg-background rounded border border-border hover-elevate">
                  <div className="w-10 h-10 rounded bg-gradient-to-br from-chart-4 to-primary flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">Chase Bank</div>
                    <div className="text-xs text-muted-foreground">Read-only access</div>
                  </div>
                  <Check className="w-5 h-5 text-chart-4" />
                </div>
                <div className="text-xs text-center text-muted-foreground">Bank-level encryption • Zero access to funds</div>
              </div>
              
              <p className="text-sm text-muted-foreground leading-relaxed">
                Bank level encryption. Read only access. We can see but never touch your money.
              </p>
            </Card>

            {/* Step 2: Forecast */}
            <Card className="p-6 space-y-6 hover-elevate transition-all bg-card/50 backdrop-blur border-2 border-chart-2/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-xl font-bold text-white shadow-lg">
                  2
                </div>
                <div>
                  <h3 className="text-xl font-semibold">Know exactly where you stand today, 30, 60, and 90 days out.</h3>
                  <p className="text-xs text-muted-foreground">Step 2</p>
                </div>
              </div>
              
              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground font-medium">Next 90 Days</span>
                  <span className="text-sm font-bold text-chart-4">+$2,340</span>
                </div>
                <div className="h-16 flex items-end gap-1">
                  {[40, 55, 48, 62, 58, 70, 75, 68, 80, 72, 85, 90].map((height, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gradient-to-t from-chart-2/60 to-chart-4/60 rounded-t"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Today</span>
                  <span className="text-muted-foreground">90 days</span>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground leading-relaxed">
                We spot your patterns and project your balance into the future. No charts to build. No math required.
              </p>
            </Card>

            {/* Step 3: Save */}
            <Card className="p-6 space-y-6 hover-elevate transition-all bg-card/50 backdrop-blur border-2 border-chart-4/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-xl font-bold text-white shadow-lg">
                  3
                </div>
                <div>
                  <h3 className="text-xl font-semibold">Save without thinking about it.</h3>
                  <p className="text-xs text-muted-foreground">Step 3</p>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-primary/5 to-chart-2/5 rounded-lg p-4 border border-primary/20 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium mb-1">Move $75 to savings today</div>
                    <div className="text-xs text-muted-foreground">Based on your week</div>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" className="flex-1 bg-chart-4 hover:bg-chart-4/90">Approve</Button>
                  <Button size="sm" variant="ghost" className="flex-1">Skip</Button>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground leading-relaxed">
                Our AI finds small chances to save that fit your actual life. Tap yes. Done.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/10 via-background to-chart-2/10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
            You deserve to sleep well at night.
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Not wondering if you will have enough. Not stressing about what ifs. Just knowing.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <a href="/api/login">
              <Button size="lg" className="text-lg px-10 py-6" data-testid="button-cta-start">
                Start Free Trial
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
            <a href="/api/login">
              <Button size="lg" variant="outline" className="text-lg px-10 py-6" data-testid="button-cta-login">
                Sign In
              </Button>
            </a>
          </div>
          <p className="text-sm text-muted-foreground pt-4">
            Start free for 7 days. No credit card. No surprises.
          </p>
          <p className="text-base sm:text-lg text-foreground font-medium pt-6">
            We built SaverFlow to help you feel calm about money again.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
