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
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
            Your money in motion — <span className="text-primary">simplified</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We believe managing money should be calm, clear, and human. SaverFlow makes financial clarity accessible to everyone.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <Card className="p-8 space-y-4">
            <h2 className="text-3xl font-bold">Our Story</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                SaverFlow was born from a simple frustration: personal finance apps were too complicated, too overwhelming, and spoke like banks instead of people.
              </p>
              <p>
                We asked ourselves: what if managing money felt less like accounting and more like understanding the natural flow of your life? What if you could see your financial future without needing a degree in finance?
              </p>
              <p>
                That's why we built SaverFlow — a financial flow management tool that uses clear forecasts, AI-powered insights, and human-friendly language to help you understand your money without the stress.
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
              <h3 className="text-xl font-semibold">Calm Over Complexity</h3>
              <p className="text-muted-foreground leading-relaxed">
                Financial tools should reduce stress, not add to it. We design for peace of mind, not anxiety.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-xl font-semibold">Human-Friendly Language</h3>
              <p className="text-muted-foreground leading-relaxed">
                We speak like a trusted friend, not a bank. No jargon, no pressure — just clarity.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Target className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-xl font-semibold">Transparency First</h3>
              <p className="text-muted-foreground leading-relaxed">
                Your data is yours. Read-only connections, encrypted storage, and full control — always.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-chart-5" />
              </div>
              <h3 className="text-xl font-semibold">AI as a Helper</h3>
              <p className="text-muted-foreground leading-relaxed">
                We use AI to provide helpful insights, not to replace human judgment. You're always in control.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl font-bold">Ready to simplify your financial flow?</h2>
          <p className="text-xl text-muted-foreground">
            Join thousands of people who've found clarity with SaverFlow.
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
