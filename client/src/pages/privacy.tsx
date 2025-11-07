import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Shield, Lock, Eye, Database, Share2, UserCheck, Cookie } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { Footer } from "@/components/footer";

export default function Privacy() {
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
            <span>Privacy Policy</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-lg text-muted-foreground">Last updated: October 25, 2025</p>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Your Privacy Matters</h2>
                <p className="text-muted-foreground leading-relaxed">
                  At SaverFlow, we believe your financial data is yours and yours alone. This Privacy Policy explains how we collect, use, and protect your information.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <Database className="w-6 h-6 text-chart-2" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Information We Collect</h3>
                <div className="space-y-3 text-muted-foreground leading-relaxed">
                  <p><strong className="text-foreground">Account Information:</strong> When you create an account, we collect your name, email address, username, and password (securely hashed with bcrypt).</p>
                  <p><strong className="text-foreground">Financial Data:</strong> SaverFlow currently uses simulated banking data for demonstration. In production, we access read-only transaction data from your connected bank accounts through secure third-party services. We never store your bank login credentials.</p>
                  <p><strong className="text-foreground">Usage Data:</strong> We collect how you use SaverFlow (features accessed, goals created, AI suggestions approved/dismissed) to improve our service.</p>
                  <p><strong className="text-foreground">Payment Information:</strong> Subscription payments are processed by Stripe. We store only your subscription tier, billing cycle, and trial end date—never your credit card details.</p>
                  <p><strong className="text-foreground">AI Processing:</strong> When generating saving suggestions, we send anonymized financial patterns to OpenAI. We never share your name, email, or identifying information with AI providers.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Eye className="w-6 h-6 text-chart-4" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">How We Use Your Information</h3>
                <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside">
                  <li>Provide cash flow forecasts with confidence scoring</li>
                  <li>Generate personalized AI-powered saving suggestions using OpenAI</li>
                  <li>Track your savings goals and gamification progress (points, streaks, achievements)</li>
                  <li>Process subscription payments and manage billing</li>
                  <li>Send important account notifications (trial expiration, security alerts)</li>
                  <li>Improve our service and develop new features</li>
                  <li>Ensure security and prevent fraud</li>
                  <li>Comply with legal obligations</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-chart-5" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">How We Protect Your Data</h3>
                <div className="space-y-3 text-muted-foreground leading-relaxed">
                  <p><strong className="text-foreground">Encryption:</strong> All data transmission uses HTTPS (TLS/SSL). Passwords are hashed with bcrypt and never stored in plain text.</p>
                  <p><strong className="text-foreground">Read-Only Access:</strong> We never have permission to move money or make transactions on your behalf. Bank connections are read-only.</p>
                  <p><strong className="text-foreground">Secure Partners:</strong> We use Neon (PostgreSQL) for database hosting, OpenAI for AI suggestions (anonymized data only), and Stripe for payment processing.</p>
                  <p><strong className="text-foreground">Session-Based Auth:</strong> We use secure session-based authentication with no long-lived tokens.</p>
                  <p><strong className="text-foreground">Data Isolation:</strong> Your financial data is never mixed with other users' data and is stored with proper access controls.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Share2 className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Data Sharing</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We do not sell your personal or financial information. Ever. We only share data with:
                </p>
                <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside">
                  <li><strong className="text-foreground">OpenAI:</strong> Anonymized financial patterns to generate AI saving suggestions (no names, emails, or account numbers)</li>
                  <li><strong className="text-foreground">Stripe:</strong> Processes subscription payments (never sees your banking transaction data)</li>
                  <li><strong className="text-foreground">Neon/PostgreSQL:</strong> Secure database hosting for your account and transaction data</li>
                  <li><strong className="text-foreground">Legal Requirements:</strong> When required by law, court order, or to protect user safety</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <UserCheck className="w-6 h-6 text-chart-2" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Your Rights</h3>
                <p className="text-muted-foreground leading-relaxed">Under GDPR and CCPA, you have these rights:</p>
                <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside">
                  <li><strong className="text-foreground">Access:</strong> Request a copy of all data we hold about you</li>
                  <li><strong className="text-foreground">Correction:</strong> Update inaccurate or incomplete information in Settings</li>
                  <li><strong className="text-foreground">Deletion:</strong> Permanently delete your account and all data via Settings → Delete All Data (processed within 30 days)</li>
                  <li><strong className="text-foreground">Portability:</strong> Export your financial data in machine-readable format</li>
                  <li><strong className="text-foreground">Opt-Out:</strong> Unsubscribe from marketing emails (account security notifications still sent)</li>
                  <li><strong className="text-foreground">Withdraw Consent:</strong> Revoke permission for data processing at any time</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mt-3">
                  To exercise these rights, visit Settings → Connections & Security, or email <a href="mailto:privacy@saverflow.com" className="text-primary hover:underline">privacy@saverflow.com</a>.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Cookie className="w-6 h-6 text-chart-4" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Cookies</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We use essential cookies to keep you logged in and remember your preferences (like dark mode). We do not use tracking cookies or third-party advertising cookies.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-muted/30 border-primary/20">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Changes to This Policy:</strong> We may update this Privacy Policy from time to time. We'll notify you of any significant changes via email or through the app.
            </p>
          </Card>

          <Card className="p-6 bg-muted/30 border-primary/20">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Contact Us:</strong> If you have questions about this Privacy Policy or how we handle your data, please contact us at <a href="mailto:privacy@saverflow.com" className="text-primary hover:underline">privacy@saverflow.com</a>.
            </p>
          </Card>
        </div>
      </section>

      {/* Legal Links */}
      <section className="pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="p-6 bg-muted/30 border-primary/20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-sm font-medium">Related Legal Pages</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <Link href="/terms">
                  <span className="text-primary hover:underline cursor-pointer" data-testid="link-privacy-terms">
                    Terms of Service
                  </span>
                </Link>
                <Link href="/contact">
                  <span className="text-primary hover:underline cursor-pointer" data-testid="link-privacy-contact">
                    Contact Us
                  </span>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold">Ready to take control of your finances?</h2>
          <p className="text-xl text-muted-foreground">
            Your data is safe with us. Start using SaverFlow today.
          </p>
          <a href="/api/login">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-privacy">
              Start Free Trial
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
