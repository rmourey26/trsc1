import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Brain, 
  Lightbulb, 
  Tag, 
  Calculator, 
  RefreshCw, 
  TrendingUp, 
  Activity, 
  Bell,
  ArrowRight,
  Check,
  Sparkles,
  Shield,
  Zap,
  AlertCircle,
  HelpCircle,
  Target
} from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { Footer } from "@/components/footer";

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-background">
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
              <a href="/api/login">
                <Button variant="ghost" className="text-sidebar-foreground hover:text-sidebar-foreground" data-testid="link-login">
                  Sign In
                </Button>
              </a>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/10 via-chart-2/10 to-background">
        <div className="max-w-6xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>Powered by Proprietary Technology</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-chart-2 to-chart-4">
            How SaverFlow Works
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Stop the Sunday scaries. No more pit-in-stomach moments checking your balance. 
            SaverFlow uses advanced AI and behavioral intelligence to show you exactly where your money is going—and where it will be.
          </p>
          <div className="flex flex-wrap gap-4 justify-center pt-4">
            <Link href="/api/login">
              <Button size="lg" className="gap-2" data-testid="button-get-started-hero">
                Start Free Trial
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="outline" size="lg" data-testid="link-learn-more">
                Our Story
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* The Problem Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-4xl font-bold">You know the feeling</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              That nagging anxiety before checking your bank account. The guesswork. The surprise overdrafts. 
              The question that keeps you up: <span className="font-semibold text-foreground">"Will I have enough?"</span>
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-muted/30">
              <CardContent className="p-6 space-y-3">
                <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-chart-5" />
                </div>
                <h3 className="text-lg font-semibold">Sunday Scaries</h3>
                <p className="text-sm text-muted-foreground">
                  Every week, the dread of not knowing if you'll make it to payday without overdrawing.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-muted/30">
              <CardContent className="p-6 space-y-3">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <HelpCircle className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">Mystery Spending</h3>
                <p className="text-sm text-muted-foreground">
                  Where did $200 go this week? You have no idea. Transactions blur together.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-muted/30">
              <CardContent className="p-6 space-y-3">
                <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                  <Target className="w-6 h-6 text-chart-2" />
                </div>
                <h3 className="text-lg font-semibold">Broken Promises</h3>
                <p className="text-sm text-muted-foreground">
                  "I'll save this month" becomes "Maybe next month" because you lack visibility.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* The Solution - Our Technologies */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Shield className="w-4 h-4" />
              <span>8 Proprietary Technologies</span>
            </div>
            <h2 className="text-4xl font-bold">We built something different</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Not another budgeting app. SaverFlow uses advanced behavioral AI and predictive systems 
              to give you financial clarity and confidence.
            </p>
          </div>

          <div className="space-y-12">
            {/* FlowIQ™ Engine */}
            <Card className="overflow-hidden">
              <div className="grid md:grid-cols-[2fr,3fr]">
                <div className="p-8 bg-gradient-to-br from-primary/10 to-chart-2/10 flex flex-col justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4">
                    <Brain className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">FlowIQ™ Engine</h3>
                  <div className="inline-flex items-center gap-1 text-sm text-primary font-medium mb-4">
                    <Zap className="w-4 h-4" />
                    <span>Active</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Behavioral AI that predicts your future balance with confidence scoring—not guesswork.
                  </p>
                </div>
                <CardContent className="p-8 space-y-4">
                  <h4 className="font-semibold">How it helps you:</h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">See your balance 30, 60, and 90 days from now based on YOUR patterns—not averages</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">Know if you'll make rent before the anxiety kicks in</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">Get confidence scores so you know how reliable each prediction is</span>
                    </li>
                  </ul>
                </CardContent>
              </div>
            </Card>

            {/* FlowScore™ */}
            <Card className="overflow-hidden">
              <div className="grid md:grid-cols-[2fr,3fr]">
                <div className="p-8 bg-gradient-to-br from-chart-4/10 to-primary/10 flex flex-col justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-chart-4/20 flex items-center justify-center mb-4">
                    <Activity className="w-8 h-8 text-chart-4" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">FlowScore™</h3>
                  <div className="inline-flex items-center gap-1 text-sm text-primary font-medium mb-4">
                    <Zap className="w-4 h-4" />
                    <span>Active</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Your financial wellness score (0-100) based on cash stability, savings rate, and consistency.
                  </p>
                </div>
                <CardContent className="p-8 space-y-4">
                  <h4 className="font-semibold">How it helps you:</h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">Track your financial health like a credit score—but actually useful</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">Get clear insights: "Your runway is low" or "You're saving 22%—excellent!"</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">Watch your score improve as you make smarter money decisions</span>
                    </li>
                  </ul>
                </CardContent>
              </div>
            </Card>

            {/* SmartSave™ Recommendations */}
            <Card className="overflow-hidden">
              <div className="grid md:grid-cols-[2fr,3fr]">
                <div className="p-8 bg-gradient-to-br from-chart-2/10 to-chart-4/10 flex flex-col justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-chart-2/20 flex items-center justify-center mb-4">
                    <Lightbulb className="w-8 h-8 text-chart-2" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">SmartSave™ Recommendations</h3>
                  <div className="inline-flex items-center gap-1 text-sm text-primary font-medium mb-4">
                    <Zap className="w-4 h-4" />
                    <span>Active</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    AI identifies low-friction saving opportunities you'll actually do.
                  </p>
                </div>
                <CardContent className="p-8 space-y-4">
                  <h4 className="font-semibold">How it helps you:</h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">"Move $75 from coffee spending this week"—specific, actionable, realistic</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">Save without disrupting your lifestyle or feeling deprived</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">See outcome simulations before you commit</span>
                    </li>
                  </ul>
                </CardContent>
              </div>
            </Card>

            {/* Scenario Builder 2.0™ */}
            <Card className="overflow-hidden">
              <div className="grid md:grid-cols-[2fr,3fr]">
                <div className="p-8 bg-gradient-to-br from-chart-5/10 to-chart-4/10 flex flex-col justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-chart-5/20 flex items-center justify-center mb-4">
                    <Calculator className="w-8 h-8 text-chart-5" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Scenario Builder 2.0™</h3>
                  <div className="inline-flex items-center gap-1 text-sm text-primary font-medium mb-4">
                    <Zap className="w-4 h-4" />
                    <span>Active</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Test "what-if" scenarios before they happen.
                  </p>
                </div>
                <CardContent className="p-8 space-y-4">
                  <h4 className="font-semibold">How it will help you:</h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-muted-foreground/50 mt-0.5 shrink-0" />
                      <span className="text-sm">"What if my rent goes up $200?"—instantly see your 90-day forecast</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-muted-foreground/50 mt-0.5 shrink-0" />
                      <span className="text-sm">Make confident decisions about car payments, job changes, or moving</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-muted-foreground/50 mt-0.5 shrink-0" />
                      <span className="text-sm">Plan for life changes without the guesswork</span>
                    </li>
                  </ul>
                </CardContent>
              </div>
            </Card>

            {/* Remaining Technologies - Compact Grid */}
            <div className="grid md:grid-cols-2 gap-6 pt-8">
              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-2 to-primary flex items-center justify-center shrink-0">
                    <Tag className="w-6 h-6 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">AutoCategorize+™</h3>
                    <div className="inline-flex items-center gap-1 text-xs text-primary font-medium">
                      <Zap className="w-3 h-3" />
                      <span>Active</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      AI tags transactions with context—merchant type, spending intent, time patterns—for deeper insights.
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-chart-4 flex items-center justify-center shrink-0">
                    <RefreshCw className="w-6 h-6 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">CashPulse™ Sync</h3>
                    <div className="inline-flex items-center gap-1 text-xs text-primary font-medium">
                      <Zap className="w-3 h-3" />
                      <span>Active</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Near real-time account updates with optimized refresh systems and bank-level encryption.
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-2 to-chart-5 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">MicroGoal™ Automation</h3>
                    <div className="inline-flex items-center gap-1 text-xs text-primary font-medium">
                      <Zap className="w-3 h-3" />
                      <span>Active</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Behavior-based savings triggers—"Save $5 when you spend &lt;$20 on food"—effortless saving.
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-5 to-chart-2 flex items-center justify-center shrink-0">
                    <Bell className="w-6 h-6 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">AI Nudges System™</h3>
                    <div className="inline-flex items-center gap-1 text-xs text-primary font-medium">
                      <Zap className="w-3 h-3" />
                      <span>Active</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Adaptive notifications that learn when to nudge and when to stay quiet—helpful, not spammy.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How to Get Started */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-4xl font-bold">Get started in 3 minutes</h2>
            <p className="text-xl text-muted-foreground">
              No credit card required. No hidden fees. Just clarity.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-2xl font-bold text-primary">
                1
              </div>
              <h3 className="text-lg font-semibold">Sign Up Free</h3>
              <p className="text-sm text-muted-foreground">
                Create your account in seconds. No payment info needed.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-2xl font-bold text-primary">
                2
              </div>
              <h3 className="text-lg font-semibold">Connect Safely</h3>
              <p className="text-sm text-muted-foreground">
                Link your accounts with bank-level encryption. We never store credentials.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-2xl font-bold text-primary">
                3
              </div>
              <h3 className="text-lg font-semibold">See Your Future</h3>
              <p className="text-sm text-muted-foreground">
                Instantly view your financial forecast, FlowScore, and personalized saving opportunities.
              </p>
            </div>
          </div>

          <div className="text-center pt-12">
            <Link href="/api/login">
              <Button size="lg" className="gap-2" data-testid="button-get-started-bottom">
                Start Free Trial
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <p className="text-sm text-muted-foreground mt-4">
              <strong className="font-bold text-foreground">Join 500+ people in early access</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h3 className="text-2xl font-bold">Your data is safe with us</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center gap-2">
              <Shield className="w-8 h-8 text-primary" />
              <span className="text-sm font-medium">Bank-Level Encryption</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Shield className="w-8 h-8 text-primary" />
              <span className="text-sm font-medium">Read-Only Access</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Shield className="w-8 h-8 text-primary" />
              <span className="text-sm font-medium">Privacy-First</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            We use the same security standards as major banks. Your credentials are never stored, 
            and we only have read-only access to your accounts.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
