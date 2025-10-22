import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Briefcase, Heart, Users, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Careers() {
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
            <Briefcase className="w-4 h-4" />
            <span>Careers</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
            Build the future of <span className="text-primary">financial clarity</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join us in making personal finance calm, clear, and accessible to everyone.
          </p>
        </div>
      </section>

      {/* Why Join */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Why SaverFlow?</h2>
            <p className="text-xl text-muted-foreground">
              We're building something different
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Mission-Driven</h3>
              <p className="text-muted-foreground leading-relaxed">
                We're solving a real problem: making personal finance less stressful and more human for millions of people.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-xl font-semibold">User-First Culture</h3>
              <p className="text-muted-foreground leading-relaxed">
                Every decision we make starts with: "Will this make our users' lives better?" If the answer is no, we don't do it.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-xl font-semibold">Calm, Thoughtful Work</h3>
              <p className="text-muted-foreground leading-relaxed">
                We value deep work, sustainable pace, and quality over quick wins. No hustle culture here.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl font-bold">Open Positions</h2>
            <p className="text-xl text-muted-foreground">
              We're not hiring right now, but we'd love to hear from you
            </p>
          </div>

          <Card className="p-12 text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Briefcase className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-2xl font-bold">No Open Roles — Yet</h3>
            <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              SaverFlow is currently in beta, and our small founding team is focused on building the best product possible. We're not actively hiring, but we're always interested in meeting talented people who share our vision.
            </p>
            <div className="pt-4">
              <p className="text-muted-foreground mb-4">
                Interested in joining us when we're ready? Send us a note:
              </p>
              <a href="mailto:careers@saverflow.com">
                <Button size="lg" data-testid="button-email-careers">
                  careers@saverflow.com
                </Button>
              </a>
            </div>
          </Card>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">What We Look For</h2>
            <p className="text-xl text-muted-foreground">
              Skills matter, but values matter more
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">Empathy for Users</h3>
              <p className="text-muted-foreground text-sm">
                You care deeply about making things that help real people live better lives.
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">Clear Communication</h3>
              <p className="text-muted-foreground text-sm">
                You explain complex ideas simply, without jargon or ego.
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">Thoughtful Execution</h3>
              <p className="text-muted-foreground text-sm">
                You take pride in your craft and sweat the details that matter.
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">Long-Term Thinking</h3>
              <p className="text-muted-foreground text-sm">
                You're building for the future, not just shipping features.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl font-bold">Want to see what we're building?</h2>
          <p className="text-xl text-muted-foreground">
            Try SaverFlow for yourself — it's free.
          </p>
          <Link href="/register">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-careers">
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
