import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowRight, TrendingUp, Sparkles, Shield, Check, ChevronRight } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Landing() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const handleWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Thank you for your interest!",
      description: "We'll be in touch soon with early access details.",
    });
    setEmail("");
  };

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
              <Link href="/login">
                <Button variant="ghost" className="text-sidebar-foreground hover:text-sidebar-foreground" data-testid="link-login">Sign In</Button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-block">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  <Sparkles className="w-4 h-4" />
                  <span>Simple financial flow</span>
                </div>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                Your money in motion — <span className="text-primary">simplified</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                SaverFlow helps you see where your money is going, what's coming next, and how to stay ahead — all in one easy view.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="text-base px-8" data-testid="button-get-started">
                    Get Started Free
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <a href="#features">
                  <Button size="lg" variant="outline" className="text-base px-8" data-testid="button-learn-more">
                    Learn More
                    <ChevronRight className="ml-2 w-5 h-5" />
                  </Button>
                </a>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Free forever</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-chart-2/20 rounded-3xl blur-3xl" />
              <Card className="relative p-8 space-y-6 bg-card/50 backdrop-blur">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">Your Flow This Month</span>
                    <span className="text-sm font-semibold text-chart-4">+$1,247</span>
                  </div>
                  <div className="h-32 flex items-end gap-2">
                    {[65, 45, 80, 55, 90, 70, 85].map((height, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-primary to-chart-2 rounded-t-sm transition-all hover:opacity-80"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Saved automatically</span>
                    <span className="font-semibold">$325</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Next forecast</span>
                    <span className="font-semibold text-primary">+$2,100</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold">Why SaverFlow?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              SaverFlow gives you calm, confidence, and control — all without effort.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-8 space-y-4 hover-elevate transition-all">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Clear Forecasts</h3>
              <p className="text-muted-foreground leading-relaxed">
                See your future balance at a glance — no math required. Know what's coming in the next 30, 60, or 90 days.
              </p>
            </Card>

            <Card className="p-8 space-y-4 hover-elevate transition-all">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-xl font-semibold">Smart Tips</h3>
              <p className="text-muted-foreground leading-relaxed">
                AI-powered insights help you make better saving choices every week. Simple suggestions that actually work.
              </p>
            </Card>

            <Card className="p-8 space-y-4 hover-elevate transition-all">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-xl font-semibold">Always Secure</h3>
              <p className="text-muted-foreground leading-relaxed">
                Read-only connections, encrypted data, and full control for you. Your information stays yours — always.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold">How It Works</h2>
            <p className="text-xl text-muted-foreground">Three simple steps to financial clarity</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-2xl font-bold text-primary">
                1
              </div>
              <h3 className="text-xl font-semibold">Connect your accounts</h3>
              <p className="text-muted-foreground">
                Link your bank accounts safely through our trusted partners.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-2xl font-bold text-primary">
                2
              </div>
              <h3 className="text-xl font-semibold">Get your forecast</h3>
              <p className="text-muted-foreground">
                See exactly where your money will be in 30, 60, or 90 days.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-2xl font-bold text-primary">
                3
              </div>
              <h3 className="text-xl font-semibold">Follow smart tips</h3>
              <p className="text-muted-foreground">
                Accept simple saving suggestions to stay in your flow.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/10 via-background to-chart-2/10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl sm:text-5xl font-bold">
            See your flow. <span className="text-primary">Feel your freedom.</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Be the first to experience simple, smart financial clarity.
          </p>
          <form onSubmit={handleWaitlist} className="max-w-md mx-auto flex gap-2">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1"
              data-testid="input-waitlist-email"
            />
            <Button type="submit" size="lg" data-testid="button-join-waitlist">
              Join Waitlist
            </Button>
          </form>
          <p className="text-sm text-muted-foreground">
            Join 10,000+ early savers already on the list
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-primary-foreground">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" fill="currentColor"/>
                  </svg>
                </div>
                <span className="text-xl font-bold">SaverFlow</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your money in motion — simplified.
              </p>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/#features"><span className="hover:text-foreground transition-colors cursor-pointer">Features</span></Link></li>
                <li><Link href="/pricing"><span className="hover:text-foreground transition-colors cursor-pointer">Pricing</span></Link></li>
                <li><Link href="/security"><span className="hover:text-foreground transition-colors cursor-pointer">Security</span></Link></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/about"><span className="hover:text-foreground transition-colors cursor-pointer">About</span></Link></li>
                <li><Link href="/blog"><span className="hover:text-foreground transition-colors cursor-pointer">Blog</span></Link></li>
                <li><Link href="/careers"><span className="hover:text-foreground transition-colors cursor-pointer">Careers</span></Link></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/privacy"><span className="hover:text-foreground transition-colors cursor-pointer">Privacy</span></Link></li>
                <li><Link href="/terms"><span className="hover:text-foreground transition-colors cursor-pointer">Terms</span></Link></li>
                <li><Link href="/security"><span className="hover:text-foreground transition-colors cursor-pointer">Security</span></Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>&copy; 2025 SaverFlow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
