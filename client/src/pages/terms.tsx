import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, FileText, UserCheck, Database, Sparkles, AlertTriangle, Copyright, Scale, MapPin, Mail } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { Footer } from "@/components/footer";

export default function Terms() {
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
            <FileText className="w-4 h-4" />
            <span>Terms of Service</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">Terms of Service</h1>
          <p className="text-lg text-muted-foreground">Last updated: October 25, 2025</p>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Agreement to Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  By accessing or using SaverFlow, you agree to be bound by these Terms of Service. If you disagree with any part of these terms, you may not use our service.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <UserCheck className="w-6 h-6 text-chart-2" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">1. Use of Service</h3>
                <div className="space-y-3 text-muted-foreground leading-relaxed">
                  <p><strong className="text-foreground">Eligibility:</strong> You must be at least 18 years old to use SaverFlow.</p>
                  <p><strong className="text-foreground">Account Security:</strong> You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.</p>
                  <p><strong className="text-foreground">Accurate Information:</strong> You agree to provide accurate, current, and complete information during registration and to keep it updated.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Database className="w-6 h-6 text-chart-4" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">2. Financial Data</h3>
                <div className="space-y-3 text-muted-foreground leading-relaxed">
                  <p><strong className="text-foreground">Simulated Data:</strong> SaverFlow currently uses simulated banking data for demonstration purposes. In production, we would connect to real bank accounts through secure, read-only third-party services.</p>
                  <p><strong className="text-foreground">Read-Only Access:</strong> SaverFlow only accesses your financial data in read-only mode. We cannot and will not initiate transactions, move funds, or make changes to your accounts.</p>
                  <p><strong className="text-foreground">Not a Bank:</strong> SaverFlow is not a bank, financial institution, or licensed financial advisor. We provide informational tools only.</p>
                  <p><strong className="text-foreground">No Financial Advice:</strong> While we strive for accuracy in our forecasts and suggestions, SaverFlow does not provide financial, tax, investment, or legal advice. Consult a licensed professional for personalized guidance.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-chart-5" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">3. AI-Powered Features</h3>
                <div className="space-y-3 text-muted-foreground leading-relaxed">
                  <p><strong className="text-foreground">AI Disclosure:</strong> SaverFlow uses OpenAI to generate saving suggestions and insights based on your anonymized financial patterns. These suggestions are for informational purposes only.</p>
                  <p><strong className="text-foreground">Not Financial Advice:</strong> AI-generated suggestions should not be considered personalized financial, investment, tax, or legal advice. You are solely responsible for any financial decisions you make.</p>
                  <p><strong className="text-foreground">Accuracy Limitations:</strong> AI forecasts and suggestions are probabilistic estimates based on historical patterns and may not reflect future outcomes. SaverFlow is not liable for any financial losses.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Scale className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">4. Subscriptions and Billing</h3>
                <div className="space-y-3 text-muted-foreground leading-relaxed">
                  <p><strong className="text-foreground">Free Trial:</strong> New users receive a 7-day free trial of all Plus features. You can cancel anytime before the trial ends to avoid charges.</p>
                  <p><strong className="text-foreground">Auto-Renewal:</strong> Paid subscriptions automatically renew at the end of each billing period (monthly or annual) unless canceled. You will be charged using your saved payment method.</p>
                  <p><strong className="text-foreground">Pricing:</strong> Subscription fees are stated on our Pricing page. We reserve the right to change prices with 30 days notice to existing subscribers.</p>
                  <p><strong className="text-foreground">Prorated Rebate Disbursement:</strong> When you cancel your subscription, you will receive prorated credit for any unused subscription time. The credit amount is calculated as (unused days / total days) × subscription price. Credits can be applied to future purchases or disbursed upon request.</p>
                  <p><strong className="text-foreground">Immediate Cancellation:</strong> Cancellations take effect immediately upon request. You will lose access to paid features instantly, and any prorated credit for unused time will be automatically issued to your account.</p>
                  <p><strong className="text-foreground">Business Plan Cancellations:</strong> For Business Plan subscriptions, cancellation immediately terminates access for all organization members (admin and team members). The subscription owner receives prorated credit for the entire organization's unused subscription time.</p>
                  <p><strong className="text-foreground">Payment Processing:</strong> All payments are processed securely through Stripe. SaverFlow does not store your credit card information.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">5. Prohibited Activities</h3>
                <p className="text-muted-foreground leading-relaxed">You agree not to:</p>
                <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside">
                  <li>Use SaverFlow for any illegal purpose or in violation of any laws</li>
                  <li>Attempt to gain unauthorized access to our systems or other users' accounts</li>
                  <li>Interfere with or disrupt the service or servers</li>
                  <li>Share your account credentials with others</li>
                  <li>Scrape, copy, or reverse engineer any part of SaverFlow</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <Copyright className="w-6 h-6 text-chart-2" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">6. Intellectual Property</h3>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow and its original content, features, and functionality are owned by SaverFlow and are protected by international copyright, trademark, and other intellectual property laws.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Scale className="w-6 h-6 text-chart-4" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">7. Limitation of Liability</h3>
                <div className="space-y-3 text-muted-foreground leading-relaxed">
                  <p><strong className="text-foreground">No Warranties:</strong> SaverFlow is provided "as is" without warranties of any kind, express or implied, including merchantability or fitness for a particular purpose.</p>
                  <p><strong className="text-foreground">Financial Losses:</strong> We are not liable for any financial losses arising from your use of SaverFlow, including losses based on forecasts, AI suggestions, or savings goals.</p>
                  <p><strong className="text-foreground">Third-Party Services:</strong> We are not responsible for issues caused by third-party services (Stripe, OpenAI, bank APIs) or interruptions in service availability.</p>
                  <p><strong className="text-foreground">Maximum Liability:</strong> Our total liability to you for all claims shall not exceed the amount you paid us in the 12 months prior to the claim.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-chart-5" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">8. Termination</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We reserve the right to suspend or terminate your account at any time for violation of these terms. You may also delete your account at any time from your settings page.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-muted/30 border-primary/20">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Changes to Terms:</strong> We may modify these terms at any time. We'll notify you of significant changes via email or through the app. Continued use of SaverFlow after changes constitutes acceptance of the new terms.
            </p>
          </Card>

          <Card className="p-6 bg-muted/30 border-primary/20">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Governing Law:</strong> These terms are governed by the laws of the United States, without regard to conflict of law provisions.
            </p>
          </Card>

          <Card className="p-6 bg-muted/30 border-primary/20">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Contact:</strong> Questions about these Terms of Service? Contact us at <a href="mailto:legal@saverflow.com" className="text-primary hover:underline">legal@saverflow.com</a>.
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
                <Link href="/privacy">
                  <span className="text-primary hover:underline cursor-pointer" data-testid="link-terms-privacy">
                    Privacy Policy
                  </span>
                </Link>
                <Link href="/contact">
                  <span className="text-primary hover:underline cursor-pointer" data-testid="link-terms-contact">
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
          <h2 className="text-3xl sm:text-4xl font-bold">Ready to get started?</h2>
          <p className="text-xl text-muted-foreground">
            Join SaverFlow and take control of your financial future.
          </p>
          <a href="/api/login">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-terms">
              Start Free Trial
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
