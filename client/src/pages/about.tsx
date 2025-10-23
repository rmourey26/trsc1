import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Heart, Users, Target, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function About() {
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

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>About SaverFlow</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-tight">
            We're building the financial tool we wish <span className="text-primary">we'd had</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Managing money should feel calm, clear, and human—not like homework. That's why we built SaverFlow.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <Card className="p-8 space-y-4">
            <h2 className="text-3xl font-bold">Our Story</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed text-lg">
              <p>
                Honestly? We got tired of finance apps that felt like accounting homework. They were overwhelming, spoke in jargon, and made us feel stressed instead of empowered.
              </p>
              <p>
                So we asked: what if there was a tool that just showed you what's happening with your money—clearly, simply, without the anxiety? What if you could see where you'll be in 30 days without needing a spreadsheet?
              </p>
              <p>
                That's SaverFlow. No budgets to maintain. No complicated dashboards. Just clear forecasts, helpful AI suggestions, and language that actually makes sense.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-4xl font-bold">What We Believe</h2>
            <p className="text-xl text-muted-foreground">The principles that guide everything we build</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold">Calm over complexity</h3>
              <p className="text-muted-foreground leading-relaxed">
                Money stress is real. So we built something that actually reduces it—not adds to it. Every feature is designed for peace of mind.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-2xl font-semibold">Talk like humans</h3>
              <p className="text-muted-foreground leading-relaxed">
                "Amortization schedule"? Nope. We say things like "you'll have enough for rent next month." Real talk, not bank speak.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Target className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-2xl font-semibold">Your data, your rules</h3>
              <p className="text-muted-foreground leading-relaxed">
                We can see your flow, but we can't touch your money. Read-only access, bank-level encryption, and you're in control—period.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-chart-5" />
              </div>
              <h3 className="text-2xl font-semibold">AI that actually helps</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our AI spots smart savings opportunities ("move $25 today and hit your goal faster"). You decide what to do. Simple as that.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl sm:text-5xl font-bold leading-tight">Ready to stop stressing about money?</h2>
          <p className="text-xl text-muted-foreground">
            See what thousands of people are already experiencing.
          </p>
          <Link href="/register">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-about">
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
