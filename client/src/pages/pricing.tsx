import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Footer } from "@/components/footer";
import { useQuery } from "@tanstack/react-query";

const plans = [
  {
    id: "free_trial",
    name: "Free Trial",
    price: "$0",
    period: "for 7 days",
    description: "Try SaverFlow with full access",
    features: [
      "All Plus features unlocked",
      "90-day forecast with AI suggestions",
      "Unlimited bank connections",
      "Priority data sync",
      "No credit card required",
    ],
    cta: "Start free trial",
    highlighted: false,
  },
  {
    id: "plus",
    name: "SaverFlow Plus",
    price: "$4.99",
    yearlyPrice: "$49",
    period: "/month",
    description: "Everything you need to see your financial future",
    features: [
      "Unlimited bank connections",
      "90-day forecast with AI suggestions",
      "Automated saving recommendations",
      "Priority data sync",
      "Monthly email summary + insights",
    ],
    cta: "Get Plus",
    highlighted: true,
  },
  {
    id: "pro",
    name: "SaverFlow Pro",
    price: "$9.99",
    yearlyPrice: "$99",
    period: "/month",
    description: "Advanced tools for serious financial planning",
    features: [
      "All Plus features",
      '"What-If" scenario builder',
      "Income smoothing for freelancers",
      "Advanced insights and goal tracking",
      "Early access to new features",
    ],
    cta: "Get Pro",
    highlighted: false,
  },
  {
    id: "business",
    name: "SaverFlow Business",
    price: "$14.99",
    yearlyPrice: "$149",
    period: "/month",
    description: "Built for freelancers and small businesses",
    features: [
      "All Pro features",
      "Multi-account dashboards",
      "Invoice and payout tracking",
      "Tax reserve automation",
      "Business expense categorization",
    ],
    cta: "Get Business",
    highlighted: false,
  },
];

interface UserData {
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
  };
}

export default function Pricing() {
  const { data: userData } = useQuery<UserData>({
    queryKey: ["/api/auth/user"],
  });
  const user = userData?.user;
  const [, navigate] = useLocation();

  const handleSelectPlan = (planId: string) => {
    if (!user) {
      navigate("/auth/register");
      return;
    }

    if (planId === "free_trial") {
      navigate("/dashboard");
      return;
    }

    navigate("/dashboard/settings");
  };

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
              {user ? (
                <Link href="/dashboard">
                  <Button variant="ghost" className="text-sidebar-foreground hover:text-sidebar-foreground" data-testid="link-dashboard">
                    Go to dashboard
                  </Button>
                </Link>
              ) : (
                <Link href="/">
                  <Button variant="ghost" className="text-sidebar-foreground hover:text-sidebar-foreground" data-testid="link-home">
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

      {/* Hero */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>Simple Pricing</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-tight">
            Choose the plan that fits <span className="text-primary">your flow</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Start with a 7-day free trial. No credit card required. Cancel anytime.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative flex flex-col ${
                plan.highlighted ? "border-primary shadow-lg" : ""
              }`}
              data-testid={`card-plan-${plan.id}`}
            >
              {plan.highlighted && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2" data-testid="badge-popular">
                  Most popular
                </Badge>
              )}
              
              <CardHeader className="pb-4 gap-1">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription className="text-sm">{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 space-y-6">
                {/* Price */}
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  {plan.yearlyPrice && (
                    <p className="text-sm text-muted-foreground mt-1">
                      or {plan.yearlyPrice}/year (save 17%)
                    </p>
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
                  className="w-full"
                  variant={plan.highlighted ? "default" : "outline"}
                  onClick={() => handleSelectPlan(plan.id)}
                  data-testid={`button-select-${plan.id}`}
                >
                  {plan.cta}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-center">Frequently asked questions</h2>
          
          <div className="space-y-6">
            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">What happens after my free trial ends?</h3>
              <p className="text-muted-foreground">
                You can choose to continue with a paid plan or your account will revert to view-only mode. You'll
                still have access to your data, but won't be able to add new connections or get AI suggestions.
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
                and can cancel anytime from Settings. You'll retain access until the end of your billing period.
              </p>
            </Card>

            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">What is your refund policy?</h3>
              <p className="text-muted-foreground">
                Subscriptions are non-refundable except where required by law. If you cancel, you'll retain access
                until the end of your current billing period (month or year). Your trial is completely free—no
                credit card required—so you can try SaverFlow risk-free before subscribing.
              </p>
            </Card>

            <Card className="p-6 space-y-3 gap-1">
              <h3 className="text-lg font-semibold">How do I cancel my subscription?</h3>
              <p className="text-muted-foreground">
                You can cancel anytime from Settings → Subscription. Cancellation takes effect at the end of your
                current billing period, so you'll keep access until then. No surprise charges.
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
          <Link href="/auth/register">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-cta">
              Start free trial
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
