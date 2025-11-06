import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Shield, Lock, Eye, Database, CheckCircle2, AlertTriangle } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { Footer } from "@/components/footer";

export default function DataProtection() {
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
              <Link href="/">
                <Button variant="ghost" className="text-white hover:text-white hover:bg-white/10" data-testid="link-home">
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
            <span>Data Protection</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">How SaverFlow Protects Your Data</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We take data protection seriously. Here's exactly how we keep your information safe.
          </p>
        </div>
      </section>

      {/* Security Pillars */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Bank-Level Security */}
          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Shield className="w-6 h-6 text-chart-4" />
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Bank-Level Security</h2>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow uses the same 256-bit AES encryption that banks use to protect your data. All data transmitted between your device and our servers is encrypted using industry-standard TLS 1.3 protocols.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">256-bit AES encryption</strong>
                      <p className="text-sm text-muted-foreground">Military-grade encryption for all stored data</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">TLS 1.3 in transit</strong>
                      <p className="text-sm text-muted-foreground">Latest encryption protocol for data transmission</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">SOC 2 Type II compliance</strong>
                      <p className="text-sm text-muted-foreground">Third-party audited security controls</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Read-Only Access */}
          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Eye className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Read-Only Access</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We connect to your bank accounts with <strong>read-only access</strong>, which means we can only view your transaction history to provide insights and forecasts. We cannot move, transfer, or withdraw your money.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">No login credentials stored</strong>
                      <p className="text-sm text-muted-foreground">We never see or store your bank password</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">View-only permissions</strong>
                      <p className="text-sm text-muted-foreground">We can read your transaction history only</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">Secure financial data providers</strong>
                      <p className="text-sm text-muted-foreground">We use trusted third-party services like Plaid</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          {/* We Never Move Your Money */}
          <Card className="p-8 space-y-4 border-2 border-chart-4/20">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-chart-4" />
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">We Never Move Your Money</h2>
                <p className="text-lg text-foreground leading-relaxed">
                  This is important: <strong>SaverFlow cannot and will never move, transfer, or withdraw funds from your accounts</strong>. We only provide visibility and insights.
                </p>
                <div className="bg-muted/50 border border-border rounded-lg p-4">
                  <p className="text-sm text-muted-foreground italic">
                    "Think of SaverFlow as a financial telescope — we help you see your money more clearly, but we never touch it."
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Data Privacy */}
          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <Database className="w-6 h-6 text-chart-2" />
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Your Data, Your Control</h2>
                <p className="text-muted-foreground leading-relaxed">
                  You own your data. We give you complete control over what we collect, how we use it, and the ability to delete it anytime.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">Delete your data anytime</strong>
                      <p className="text-sm text-muted-foreground">One-click permanent deletion in Settings</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">No data selling</strong>
                      <p className="text-sm text-muted-foreground">We never sell your information to third parties</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">Minimal data collection</strong>
                      <p className="text-sm text-muted-foreground">We only collect what's needed for forecasts</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">GDPR & CCPA compliant</strong>
                      <p className="text-sm text-muted-foreground">Full compliance with data protection laws</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          {/* AI & Data Processing */}
          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">How We Use AI Safely</h2>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow uses AI to generate personalized saving suggestions and insights. Here's how we protect your privacy:
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">Anonymized data only</strong>
                      <p className="text-sm text-muted-foreground">We send only financial patterns to AI providers, never your name, email, or account numbers</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">No AI training</strong>
                      <p className="text-sm text-muted-foreground">Your data is never used to train AI models</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">Trusted providers</strong>
                      <p className="text-sm text-muted-foreground">We use OpenAI with enterprise-grade security agreements</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Transparency */}
          <Card className="p-8 space-y-4 bg-primary/5 border-2 border-primary/20">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Our Commitment to Transparency</h2>
              <p className="text-muted-foreground leading-relaxed">
                Security isn't just about technology — it's about trust. We're committed to being transparent about:
              </p>
              <ul className="space-y-2 text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-foreground mt-0.5">•</span>
                  <span>What data we collect and why</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-foreground mt-0.5">•</span>
                  <span>How we use your information to provide value</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-foreground mt-0.5">•</span>
                  <span>Who we share data with (spoiler: almost no one)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-foreground mt-0.5">•</span>
                  <span>How you can access, export, or delete your data</span>
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed pt-4">
                Read our complete <Link href="/privacy"><span className="text-primary hover:underline cursor-pointer">Privacy Policy</span></Link> and <Link href="/security"><span className="text-primary hover:underline cursor-pointer">Security documentation</span></Link> for full details.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold">Ready to experience financial calm?</h2>
          <p className="text-xl text-muted-foreground">
            Join <strong>500+ people in early access</strong> who trust SaverFlow with their financial data.
          </p>
          <a href="/api/login">
            <Button size="lg" className="text-base px-8" data-testid="button-start-free-trial">
              Start Free Trial
            </Button>
          </a>
          <p className="text-sm text-muted-foreground">
            Bank-level security. Read-only access. We never move your money.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
