import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Pricing() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-sidebar/95 backdrop-blur-sm border-b border-sidebar-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <div className="cursor-pointer">
                <Logo size="md" />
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

      {/* Hero */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>Simple Pricing</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
            Start for <span className="text-primary">free</span>, forever
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            SaverFlow is completely free to use. No hidden fees, no credit card required, no surprises.
          </p>
        </div>
      </section>

      {/* Pricing Card */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 space-y-8 border-2 border-primary/20">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold">Free Forever</h2>
              <div className="space-y-2">
                <div className="text-6xl font-bold">$0</div>
                <p className="text-muted-foreground">No credit card required</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Everything you need to manage your flow:</h3>
              <ul className="space-y-3">
                {[
                  "Connect unlimited bank accounts",
                  "Real-time transaction tracking",
                  "Cash flow forecasts (30/60/90 days)",
                  "AI-powered saving suggestions",
                  "Savings goals tracking",
                  "Weekly flow reports via email",
                  "Bank-level security & encryption",
                  "Export your data anytime",
                  "Dark mode support",
                  "Mobile-friendly design"
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4">
              <Link href="/register">
                <Button size="lg" className="w-full text-base" data-testid="button-get-started-pricing">
                  Get Started Free
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-center">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">Is SaverFlow really free?</h3>
              <p className="text-muted-foreground">
                Yes! SaverFlow is completely free to use, with no hidden fees or premium tiers. We believe everyone deserves access to clear financial insights.
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">Do I need a credit card to sign up?</h3>
              <p className="text-muted-foreground">
                No. Just your email and a password. That's it.
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">How do you make money if it's free?</h3>
              <p className="text-muted-foreground">
                We're currently in beta and focused on building the best product possible. In the future, we may introduce optional premium features for power users, but the core SaverFlow experience will always be free.
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">Can I cancel anytime?</h3>
              <p className="text-muted-foreground">
                There's nothing to cancel! Since SaverFlow is free, you can simply stop using it anytime. You can also delete your account and all data from your settings page.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl font-bold">Ready to see your flow?</h2>
          <p className="text-xl text-muted-foreground">
            Join thousands of people simplifying their finances with SaverFlow.
          </p>
          <Link href="/register">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-cta">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; 2025 SaverFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
