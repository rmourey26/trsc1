import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, FileText, UserCheck, Database, Sparkles, AlertTriangle, Copyright, Scale, MapPin, Mail } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Footer } from "@/components/footer";

export default function Terms() {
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
            <FileText className="w-4 h-4" />
            <span>Terms of Service</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">Terms of Service</h1>
          <p className="text-lg text-muted-foreground">Last updated: January 2025</p>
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
                  <p><strong className="text-foreground">Read-Only Access:</strong> SaverFlow only accesses your financial data in read-only mode. We cannot and will not initiate transactions, move funds, or make changes to your accounts.</p>
                  <p><strong className="text-foreground">Accuracy:</strong> While we strive for accuracy in our forecasts and suggestions, SaverFlow provides informational tools only and should not be considered financial advice.</p>
                  <p><strong className="text-foreground">Third-Party Services:</strong> We use trusted third-party services (like Plaid) to securely connect to your bank accounts. Your use of these services is subject to their terms as well.</p>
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
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow uses AI to generate saving suggestions and insights. These suggestions are for informational purposes only and should not be considered personalized financial advice. You are solely responsible for any financial decisions you make.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">4. Prohibited Activities</h3>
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
                <h3 className="text-xl font-semibold">5. Intellectual Property</h3>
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
                <h3 className="text-xl font-semibold">6. Limitation of Liability</h3>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow is provided "as is" without warranties of any kind. We are not liable for any damages arising from your use of the service, including but not limited to financial losses based on forecasts or suggestions.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-chart-5" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">7. Termination</h3>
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

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold">Ready to get started?</h2>
          <p className="text-xl text-muted-foreground">
            Join SaverFlow and take control of your financial future.
          </p>
          <Link href="/register">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-terms">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
