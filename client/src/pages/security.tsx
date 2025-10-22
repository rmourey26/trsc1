import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Shield, Lock, Eye, Server, CheckCircle } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Security() {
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
            <Shield className="w-4 h-4" />
            <span>Security</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
            Your security is <span className="text-primary">non-negotiable</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We take security seriously. Here's how we protect your financial data.
          </p>
        </div>
      </section>

      {/* Security Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Lock className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Bank-Level Encryption</h3>
              <p className="text-muted-foreground leading-relaxed">
                All data is encrypted in transit using TLS 1.3 and at rest using AES-256 encryption — the same standards used by major financial institutions.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Eye className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-xl font-semibold">Read-Only Access</h3>
              <p className="text-muted-foreground leading-relaxed">
                We can only view your transaction history. We cannot move money, initiate transfers, or make any changes to your accounts — ever.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Server className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-xl font-semibold">Secure Infrastructure</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our infrastructure is hosted on industry-leading cloud providers with automatic security patches, regular backups, and 99.9% uptime.
              </p>
            </Card>

            <Card className="p-8 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-chart-5" />
              </div>
              <h3 className="text-xl font-semibold">Trusted Partners</h3>
              <p className="text-muted-foreground leading-relaxed">
                We use Plaid for bank connections — a trusted service used by Venmo, Robinhood, and thousands of other financial apps.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Security Practices */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Our Security Practices</h2>
            <p className="text-xl text-muted-foreground">
              How we keep your data safe every day
            </p>
          </div>

          <Card className="p-8 space-y-6">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Password Security
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Your password is hashed using bcrypt with per-user salts. We never store passwords in plain text, and we can't see your password — even if we wanted to.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Session Management
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Your login sessions are encrypted and automatically expire after inactivity. You can log out from all devices at any time.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Limited Access
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Only essential team members have access to production systems, and all access is logged and monitored. We follow the principle of least privilege.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Regular Audits
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                We regularly review our security practices, update dependencies, and conduct vulnerability scans to stay ahead of potential threats.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Data Retention
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                When you delete your account, all your data is permanently removed within 30 days. No hidden copies, no backups.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* Your Control */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">You're Always in Control</h2>
            <p className="text-xl text-muted-foreground">
              Your data belongs to you
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6 space-y-3 text-center">
              <div className="text-4xl font-bold text-primary">100%</div>
              <h3 className="font-semibold">Your Data</h3>
              <p className="text-sm text-muted-foreground">
                Export or delete your data anytime
              </p>
            </Card>

            <Card className="p-6 space-y-3 text-center">
              <div className="text-4xl font-bold text-primary">0</div>
              <h3 className="font-semibold">Data Sold</h3>
              <p className="text-sm text-muted-foreground">
                We never sell your information
              </p>
            </Card>

            <Card className="p-6 space-y-3 text-center">
              <div className="text-4xl font-bold text-primary">24/7</div>
              <h3 className="font-semibold">Monitoring</h3>
              <p className="text-sm text-muted-foreground">
                Always watching for threats
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl font-bold">Questions about security?</h2>
          <p className="text-xl text-muted-foreground">
            We're happy to answer them. Contact us at <a href="mailto:security@saverflow.com" className="text-primary hover:underline">security@saverflow.com</a>
          </p>
          <Link href="/register">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-security">
              Get Started Securely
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
