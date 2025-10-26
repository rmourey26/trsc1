import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Heart, Users, Target, Sparkles, Brain, Lightbulb, Tag, Calculator, RefreshCw, TrendingUp, Activity, Bell, Check, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Footer } from "@/components/footer";

export default function About() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-sidebar/95 backdrop-blur-sm border-b border-sidebar-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <div className="cursor-pointer">
                <Logo size="lg" />
              </div>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" className="text-sidebar-foreground hover:text-sidebar-foreground" data-testid="link-home">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>About SaverFlow</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-tight">
            We know what it's like to <span className="text-primary">feel behind</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The Sunday scaries about money. The anxiety of wondering if you can afford something. The feeling that you should be doing better. We've been there. That's why we built this.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-4 mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl font-bold">The truth about why we built this</h2>
            <p className="text-xl text-muted-foreground">It started with Sunday night anxiety</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Target className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-xl font-semibold">The problem we felt</h3>
              <p className="text-muted-foreground leading-relaxed">
                One too many Sunday evenings spent anxiously checking our bank accounts. That pit in your stomach when you're not sure if you have enough. Not sure if that charge will go through. Not sure if you can afford to say yes to plans.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Heart className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-xl font-semibold">What we tried</h3>
              <p className="text-muted-foreground leading-relaxed">
                Every finance app. Mint. YNAB. Personal Capital. They all made us feel worse. More guilt. More shame. More "you should be better at this." We were exhausted.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">The question that changed everything</h3>
              <p className="text-muted-foreground leading-relaxed">
                What if there was a tool that just answered the question <span className="text-foreground font-medium">"will I be okay?"</span> No judgment. No complexity. Just clarity.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-chart-5" />
              </div>
              <h3 className="text-xl font-semibold">What we built</h3>
              <p className="text-muted-foreground leading-relaxed">
                SaverFlow. A tool that shows you 30, 60, 90 days ahead so you can stop worrying and start living. Because financial stress shouldn't be your default state.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-4xl font-bold">What we actually believe</h2>
            <p className="text-xl text-muted-foreground">These aren't marketing slogans. This is our foundation.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold">You're not bad with money</h3>
              <p className="text-muted-foreground leading-relaxed">
                You're just overwhelmed. The system is designed to stress you out. We're here to change that. Every feature we build is meant to give you peace, not pressure.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-2xl font-semibold">No jargon, no judgment</h3>
              <p className="text-muted-foreground leading-relaxed">
                Finance bros love complicated terms to make themselves feel smart. We use words like "you'll have enough for rent." Because clarity beats complexity. Always.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Target className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-2xl font-semibold">Privacy isn't negotiable</h3>
              <p className="text-muted-foreground leading-relaxed">
                Your coffee habit is your business. Your impulse buys are your business. We see patterns to help you—but we'll never sell your data or judge your choices. Period.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-chart-5" />
              </div>
              <h3 className="text-2xl font-semibold">Technology for humans</h3>
              <p className="text-muted-foreground leading-relaxed">
                AI should make your life easier, not creepier. Ours finds money you can actually save. You decide if you want to. That's it. No tricks, no manipulation.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Proprietary Technologies */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Brain className="w-4 h-4" />
              <span>Our Technology Vision</span>
            </div>
            <h2 className="text-4xl font-bold">Building the future of financial clarity</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              We're developing advanced systems to help you understand your money better. Here's what we're building.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center shrink-0">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold">FlowIQ™ Engine</h3>
                    <Badge variant="default" className="bg-chart-4 hover:bg-chart-4 text-white">
                      <Check className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    AI-powered cash flow forecasting that predicts future balances, bills, and spending trends using historical patterns. Shows you 30, 60, and 90-day projections with confidence scoring so you always know what's ahead.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-4 to-chart-2 flex items-center justify-center shrink-0">
                  <Lightbulb className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold">SmartSave™ Recommendations</h3>
                    <Badge variant="default" className="bg-chart-4 hover:bg-chart-4 text-white">
                      <Check className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    AI-powered saving suggestions that analyze your spending patterns and identify real opportunities to save without sacrificing your lifestyle. Get personalized recommendations you can approve or dismiss with a single click.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-2 to-primary flex items-center justify-center shrink-0">
                  <Tag className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold">AutoCategorize+™</h3>
                    <Badge variant="default" className="bg-chart-4 hover:bg-chart-4 text-white">
                      <Check className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    We're developing a hybrid AI + rules-based system to tag transactions with contextual accuracy—vendor type, spending intent, time patterns. Our goal is insights that go deeper than standard transaction data.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-5 to-chart-4 flex items-center justify-center shrink-0">
                  <Calculator className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold">Scenario Builder 2.0™</h3>
                    <Badge variant="default" className="bg-chart-4 hover:bg-chart-4 text-white">
                      <Check className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Planning tools to test "what-if" scenarios—new rent, car payment, income changes—and see how they'd affect your future balance across 30, 60, and 90 days. Make confident decisions with real projections.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-chart-4 flex items-center justify-center shrink-0">
                  <RefreshCw className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold">CashPulse™ Sync</h3>
                    <Badge variant="default" className="bg-chart-4 hover:bg-chart-4 text-white">
                      <Check className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Our approach to keeping your account data current through secure bank connections. We're working on optimized refresh systems to minimize delays while maintaining bank-level encryption and security.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-2 to-chart-5 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold">MicroGoal™ Automation</h3>
                    <Badge variant="default" className="bg-chart-4 hover:bg-chart-4 text-white">
                      <Check className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    The vision for behavior-based savings triggers—like "Save $5 every day you spend less than $20 on food." Small, automatic steps that make saving effortless without thinking about it.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-4 to-primary flex items-center justify-center shrink-0">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold">FlowScore™</h3>
                    <Badge variant="default" className="bg-chart-4 hover:bg-chart-4 text-white">
                      <Check className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Your financial wellness score (0-100) based on cash stability, savings rate, transaction consistency, and engagement streak. Track your progress over time with detailed breakdowns and personalized improvement tips.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-5 to-chart-2 flex items-center justify-center shrink-0">
                  <Bell className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xl font-semibold">AI Nudges System™</h3>
                    <Badge variant="default" className="bg-chart-4 hover:bg-chart-4 text-white">
                      <Check className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Smart notifications that adapt to your preferences—learning when to nudge and when to stay quiet. Our goal is helpful reminders that feel supportive, not spammy. The right push at the right time.
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="mt-12 text-center">
            <Card className="p-8 bg-gradient-to-br from-primary/5 to-chart-2/5 border-primary/10">
              <p className="text-lg text-foreground leading-relaxed max-w-3xl mx-auto">
                <span className="font-semibold">This is our roadmap.</span> We're building these systems from the ground up to work together—creating a predictive, behavior-driven financial clarity platform, not just another budgeting app. Some features are live, others are in development. We'll always be transparent about what's here and what's coming.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl sm:text-5xl font-bold leading-tight">This is for you if you're tired</h2>
          <p className="text-xl text-muted-foreground">
            Tired of wondering. Tired of worrying. Tired of feeling behind. We built this for people who just want to know they'll be okay.
          </p>
          <a href="/api/login">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-about">
              Get Started Free
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
