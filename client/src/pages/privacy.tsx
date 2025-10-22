import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Shield } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Privacy() {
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
            <span>Privacy Policy</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-lg text-muted-foreground">Last updated: January 2025</p>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <Card className="p-8 space-y-6">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Your Privacy Matters</h2>
              <p className="text-muted-foreground leading-relaxed">
                At SaverFlow, we believe your financial data is yours and yours alone. This Privacy Policy explains how we collect, use, and protect your information.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Information We Collect</h3>
              <div className="space-y-3 text-muted-foreground leading-relaxed">
                <p><strong className="text-foreground">Account Information:</strong> When you create an account, we collect your name, email address, and password (encrypted).</p>
                <p><strong className="text-foreground">Financial Data:</strong> With your permission, we securely access read-only transaction data from your connected bank accounts through our trusted partners.</p>
                <p><strong className="text-foreground">Usage Data:</strong> We collect anonymized usage statistics to improve SaverFlow, such as which features you use and how often.</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">How We Use Your Information</h3>
              <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside">
                <li>Provide accurate cash flow forecasts</li>
                <li>Generate personalized AI-powered saving suggestions</li>
                <li>Send you weekly flow reports (if enabled)</li>
                <li>Improve our service and develop new features</li>
                <li>Ensure security and prevent fraud</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">How We Protect Your Data</h3>
              <div className="space-y-3 text-muted-foreground leading-relaxed">
                <p><strong className="text-foreground">Encryption:</strong> All data is encrypted in transit (TLS/SSL) and at rest (AES-256).</p>
                <p><strong className="text-foreground">Read-Only Access:</strong> We never have permission to move money or make transactions on your behalf.</p>
                <p><strong className="text-foreground">Secure Partners:</strong> We work with industry-leading providers for bank connections and data storage.</p>
                <p><strong className="text-foreground">Limited Access:</strong> Only essential team members can access user data, and all access is logged.</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Data Sharing</h3>
              <p className="text-muted-foreground leading-relaxed">
                We do not sell your personal information. Ever. We only share data with:
              </p>
              <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside">
                <li><strong className="text-foreground">Service Providers:</strong> Trusted partners who help us operate SaverFlow (e.g., hosting, analytics)</li>
                <li><strong className="text-foreground">Legal Requirements:</strong> When required by law or to protect our rights</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Your Rights</h3>
              <p className="text-muted-foreground leading-relaxed">You have full control over your data:</p>
              <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside">
                <li><strong className="text-foreground">Access:</strong> Request a copy of all your data at any time</li>
                <li><strong className="text-foreground">Export:</strong> Download your data in JSON format from your settings</li>
                <li><strong className="text-foreground">Delete:</strong> Permanently delete your account and all associated data</li>
                <li><strong className="text-foreground">Correct:</strong> Update or correct any inaccurate information</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Cookies</h3>
              <p className="text-muted-foreground leading-relaxed">
                We use essential cookies to keep you logged in and remember your preferences (like dark mode). We do not use tracking cookies or third-party advertising cookies.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Changes to This Policy</h3>
              <p className="text-muted-foreground leading-relaxed">
                We may update this Privacy Policy from time to time. We'll notify you of any significant changes via email or through the app.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Contact Us</h3>
              <p className="text-muted-foreground leading-relaxed">
                If you have questions about this Privacy Policy or how we handle your data, please contact us at <a href="mailto:privacy@saverflow.com" className="text-primary hover:underline">privacy@saverflow.com</a>.
              </p>
            </div>
          </Card>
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
