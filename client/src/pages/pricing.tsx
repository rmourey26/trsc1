import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, ArrowLeft, Shield, Lock, X, ChevronRight, Star } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { Footer } from "@/components/footer";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const plans = [
  {
    id: "essential",
    name: "Essential",
    tagline: "Perfect for getting started",
    price: "$4.99",
    yearlyPrice: "$49",
    period: "/month",
    description: "Stop wondering 'Can I afford this?' See your next 90 days.",
    features: [
      "Connect up to 3 bank accounts",
      "See where your money will be in 30, 60, 90 days",
      "Weekly insights on your spending patterns",
    ],
    valueStatement: "Save enough for a weekend getaway every month",
    cta: "Start Free",
    highlighted: true,
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For serious savers and planners",
    price: "$9.99",
    yearlyPrice: "$99",
    period: "/month",
    description: "Plan your next big purchase with confidence.",
    features: [
      "Everything in Essential",
      "Unlimited bank connections",
      "AI-powered save suggestions",
      "Test 'what if' scenarios before big decisions",
      "Advanced spending insights",
    ],
    valueStatement: "Build an emergency fund or save for that vacation you've been dreaming about",
    cta: "Start Free",
    highlighted: false,
  },
  {
    id: "business",
    name: "Business",
    tagline: "For freelancers and small teams",
    price: "$14.99",
    yearlyPrice: "$149",
    period: "/month",
    description: "Manage irregular income like a pro.",
    features: [
      "Everything in Pro",
      "Track client payments and invoices",
      "Automatically set aside money for taxes",
      "Team access for you + 2 members",
    ],
    valueStatement: "Never scramble for tax money again. Always know if you can take that next project.",
    cta: "Start Free",
    highlighted: false,
  },
];

interface UserData {
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    subscriptionStatus?: string;
    trialEndsAt?: string;
  };
}

export default function Pricing() {
  const { data: userData } = useQuery<UserData>({
    queryKey: ["/api/auth/user"],
  });
  const user = userData?.user;
  const [, navigate] = useLocation();
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const [showComparison, setShowComparison] = useState(false);

  const isTrialEnded = user?.subscriptionStatus === "trial_ended";
  const showUpgradePrompt = isTrialEnded;

  const handleSelectPlan = (planId: string) => {
    if (!user) {
      window.location.href = "/api/login";
      return;
    }

    navigate("/dashboard/settings");
  };

  const handleQuickUpgrade = (method: "apple" | "google") => {
    // This would integrate with actual payment processing
    console.log(`Quick upgrade via ${method} Pay`);
    navigate("/dashboard/settings");
  };

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900 dark:bg-slate-950 border-b border-slate-800 dark:border-slate-800">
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
                <Link href="/dashboard">
                  <Button variant="ghost" className="text-white hover:text-white hover:bg-white/10" data-testid="link-dashboard">
                    Go to dashboard
                  </Button>
                </Link>
              ) : (
                <Link href="/">
                  <Button variant="ghost" className="text-white hover:text-white hover:bg-white/10" data-testid="link-home">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                  </Button>
                </Link>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Upgrade Prompt for Trial Ended */}
      <AnimatePresence>
        {showUpgradePrompt && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-4"
          >
            <Card className="bg-gradient-to-r from-primary/10 to-chart-2/10 border-primary shadow-lg" data-testid="card-upgrade-prompt">
              <CardContent className="p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-1">Keep your flow for just $4.99/month</h3>
                    <p className="text-sm text-muted-foreground">Continue with full access to all Essential features</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => handleQuickUpgrade("apple")}
                      data-testid="button-quick-upgrade-apple"
                    >
                      <span className="text-lg">􀣺</span>
                      Apple Pay
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => handleQuickUpgrade("google")}
                      data-testid="button-quick-upgrade-google"
                    >
                      <span className="text-lg">G</span>
                      Google Pay
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>Simple Pricing</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight px-4">
            See your next 90 days. Save smarter. Feel calm.
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
            Choose the plan that helps you stop worrying and start knowing where your money will be.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                billingPeriod === "monthly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover-elevate"
              }`}
              data-testid="toggle-monthly"
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod("yearly")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                billingPeriod === "yearly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover-elevate"
              }`}
              data-testid="toggle-yearly"
            >
              Yearly
            </button>
            <Badge className="bg-chart-4 text-white border-none" data-testid="badge-save-annually">
              Save 17% annually
            </Badge>
          </div>

          {/* Compare Plans Toggle */}
          <button
            onClick={() => setShowComparison(!showComparison)}
            className="text-sm text-primary hover:underline flex items-center gap-1 mx-auto"
            data-testid="toggle-comparison"
          >
            {showComparison ? "Hide" : "Compare"} Plans
            <ChevronRight className={`w-4 h-4 transition-transform ${showComparison ? "rotate-90" : ""}`} />
          </button>
        </div>
      </section>

      {/* Money-Back Guarantee Badge */}
      <section className="pb-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-3xl mx-auto"
        >
          <Card className="bg-gradient-to-r from-chart-2/10 to-primary/10 border-primary/30" data-testid="card-money-back-guarantee">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">100% Money-Back Guarantee</h3>
                  <p className="text-sm text-muted-foreground">
                    Cancel anytime and receive prorated credit to your account for any unused subscription time. 
                    No questions asked.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`relative flex flex-col transition-all hover-elevate ${
                  plan.highlighted ? "bg-primary/5 border-primary shadow-lg scale-105" : ""
                }`}
                data-testid={`card-plan-${plan.id}`}
              >
                {plan.highlighted && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary" data-testid="badge-most-popular">
                    Most Popular
                  </Badge>
                )}
                
                <CardHeader className="pb-4 gap-2">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="text-xs font-medium text-foreground/60">
                    {plan.tagline}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 space-y-6">
                  {/* Price */}
                  <div>
                    <div className="flex items-baseline gap-1">
                      <motion.span
                        key={billingPeriod}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl font-bold"
                      >
                        {billingPeriod === "yearly" && plan.yearlyPrice 
                          ? plan.yearlyPrice.replace("/year", "")
                          : plan.price}
                      </motion.span>
                      <span className="text-muted-foreground text-lg">
                        {billingPeriod === "yearly" && plan.yearlyPrice ? "/year" : plan.period}
                      </span>
                    </div>
                    {billingPeriod === "monthly" && plan.yearlyPrice && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Billed monthly
                      </p>
                    )}
                  </div>

                  {/* Value Statement */}
                  <div className="bg-gradient-to-br from-primary/5 to-chart-2/5 rounded-lg p-4 border border-primary/10">
                    <p className="text-sm font-medium text-foreground leading-relaxed">
                      {plan.description}
                    </p>
                    {plan.valueStatement && (
                      <div className="flex items-start gap-2 mt-3">
                        <Sparkles className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-muted-foreground italic">
                          {plan.valueStatement}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm" data-testid={`feature-${plan.id}-${idx}`}>
                        <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Button
                    className="w-full group"
                    variant={plan.highlighted ? "default" : "outline"}
                    onClick={() => handleSelectPlan(plan.id)}
                    data-testid={`button-select-${plan.id}`}
                  >
                    {plan.cta}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-sm text-muted-foreground" data-testid="trust-badges">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            <span>Stripe Secure</span>
          </div>
          <div className="hidden sm:block w-1 h-1 rounded-full bg-muted-foreground/30" />
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            <span>Bank-Level Encryption</span>
          </div>
          <div className="hidden sm:block w-1 h-1 rounded-full bg-muted-foreground/30" />
          <div className="flex items-center gap-2">
            <X className="w-4 h-4 text-primary" />
            <span>Cancel Anytime</span>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <AnimatePresence>
        {showComparison && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto">
              <Card>
                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-4 font-semibold">Feature</th>
                          {plans.map(plan => (
                            <th key={plan.id} className="text-center py-4 font-semibold">{plan.name}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        <tr>
                          <td className="py-3 text-muted-foreground">Bank Connections</td>
                          <td className="py-3 text-center">Unlimited</td>
                          <td className="py-3 text-center">Unlimited</td>
                          <td className="py-3 text-center">Unlimited</td>
                        </tr>
                        <tr>
                          <td className="py-3 text-muted-foreground">Forecast Period</td>
                          <td className="py-3 text-center">90 days</td>
                          <td className="py-3 text-center">90 days</td>
                          <td className="py-3 text-center">90 days</td>
                        </tr>
                        <tr>
                          <td className="py-3 text-muted-foreground">AI Suggestions</td>
                          <td className="py-3 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                          <td className="py-3 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                          <td className="py-3 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                        </tr>
                        <tr>
                          <td className="py-3 text-muted-foreground">What-If Scenarios</td>
                          <td className="py-3 text-center">-</td>
                          <td className="py-3 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                          <td className="py-3 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                        </tr>
                        <tr>
                          <td className="py-3 text-muted-foreground">Invoice & Tax Tracking</td>
                          <td className="py-3 text-center">-</td>
                          <td className="py-3 text-center">-</td>
                          <td className="py-3 text-center"><Check className="w-4 h-4 text-primary mx-auto" /></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Testimonial */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-3xl mx-auto">
          <Card className="text-center p-8" data-testid="testimonial-card">
            <div className="flex justify-center mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-primary text-primary" />
              ))}
            </div>
            <blockquote className="text-xl font-medium mb-4">
              "SaverFlow helped me see exactly where my money was going and plan for the future. 
              The AI suggestions actually saved me $200 in the first month!"
            </blockquote>
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-semibold text-primary">MR</span>
              </div>
              <div className="text-left">
                <div className="font-semibold">Maria Rodriguez</div>
                <div className="text-sm text-muted-foreground">Freelance Designer</div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-center">Frequently asked questions</h2>
          
          <div className="space-y-6">
            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">What happens after my free trial ends?</h3>
              <p className="text-muted-foreground">
                You can choose to continue with a paid plan. If you don't select a plan, you'll lose access to SaverFlow features. 
                Your data is safely stored for 30 days, so you can reactivate anytime by selecting a plan.
              </p>
            </Card>

            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">Can I change plans later?</h3>
              <p className="text-muted-foreground">
                Yes! You can upgrade or downgrade your plan at any time from your settings. Changes take effect
                immediately, and we'll prorate any differences.
              </p>
            </Card>

            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">How do yearly plans work?</h3>
              <p className="text-muted-foreground">
                Yearly plans give you 2 months free compared to monthly billing (save 17%). You'll be charged once per year
                and can cancel anytime from Settings. When you cancel, access terminates immediately and you receive prorated credit 
                for any unused time.
              </p>
            </Card>

            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">What is your refund policy?</h3>
              <p className="text-muted-foreground">
                When you cancel, you receive prorated credit for any unused subscription time. 
                The credit is calculated as (unused days ÷ total days) × subscription price and automatically applies to future purchases. 
                Your 7-day trial is completely free—no credit card required—so you can try SaverFlow risk-free before subscribing.
              </p>
            </Card>

            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">How do I cancel my subscription?</h3>
              <p className="text-muted-foreground">
                You can cancel anytime from Settings → Billing. Cancellation takes effect immediately—you'll lose access 
                right away, but you'll receive prorated credit for any unused time. 
                No surprise charges, and you can reactivate anytime.
              </p>
            </Card>

            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">Is my financial data secure?</h3>
              <p className="text-muted-foreground">
                Absolutely. We use read-only access to view your transactions, never storing bank credentials. Your
                password is encrypted with industry-standard bcrypt, and all connections use HTTPS. You can
                disconnect or delete your data anytime.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl sm:text-5xl font-bold leading-tight">
            See your financial future clearly
          </h2>
          <p className="text-xl text-muted-foreground">
            Start your free 7-day trial today. No credit card required.
          </p>
          <a href="/api/login">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-cta">
              Start Free Trial →
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
