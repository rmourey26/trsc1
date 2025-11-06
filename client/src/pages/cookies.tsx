import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Cookie, Shield, Settings, Eye, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { Footer } from "@/components/footer";

export default function Cookies() {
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
            <Cookie className="w-4 h-4" />
            <span>Cookie Policy</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">Cookie Policy</h1>
          <p className="text-lg text-muted-foreground">Last updated: October 27, 2025</p>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Cookie className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">About Cookies</h2>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow uses cookies and similar tracking technologies to provide you with a better experience, keep you signed in, and understand how you use our service. This Cookie Policy explains what cookies are, how we use them, and how you can control them.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <Eye className="w-6 h-6 text-chart-2" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">What Are Cookies?</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Cookies are small text files that are placed on your device when you visit a website. They help websites remember your preferences, keep you logged in, and provide personalized experiences. Cookies contain a unique identifier but typically do not contain personal information like your name or email address.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Settings className="w-6 h-6 text-chart-4" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Types of Cookies We Use</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-semibold text-foreground">Essential Cookies (Always Active)</h4>
                    <p className="text-muted-foreground leading-relaxed">
                      These cookies are necessary for SaverFlow to function properly. They enable core features like secure authentication, session management, and basic security protections. Without these cookies, you wouldn't be able to sign in or use the service.
                    </p>
                    <ul className="space-y-1 text-muted-foreground text-sm list-disc list-inside ml-4">
                      <li>Authentication session cookies</li>
                      <li>Security and CSRF protection tokens</li>
                      <li>Load balancing cookies</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-foreground">Functional Cookies</h4>
                    <p className="text-muted-foreground leading-relaxed">
                      These cookies remember your preferences and choices to provide a personalized experience.
                    </p>
                    <ul className="space-y-1 text-muted-foreground text-sm list-disc list-inside ml-4">
                      <li>Theme preferences (light/dark mode)</li>
                      <li>Language settings</li>
                      <li>Dashboard layout preferences</li>
                      <li>Notification preferences</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-foreground">Analytics Cookies</h4>
                    <p className="text-muted-foreground leading-relaxed">
                      These cookies help us understand how you use SaverFlow so we can improve the service. They collect anonymized information about which features you use, how long you spend on different pages, and what actions you take.
                    </p>
                    <ul className="space-y-1 text-muted-foreground text-sm list-disc list-inside ml-4">
                      <li>Usage statistics and feature engagement</li>
                      <li>Performance monitoring</li>
                      <li>Error tracking and debugging</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center shrink-0">
                <Shield className="w-6 h-6 text-chart-5" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Third-Party Cookies</h3>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow integrates with trusted third-party services that may set their own cookies:
                </p>
                <ul className="space-y-2 text-muted-foreground leading-relaxed">
                  <li><strong className="text-foreground">OpenAI:</strong> Used for generating AI-powered saving suggestions and financial insights.</li>
                  <li><strong className="text-foreground">Stripe:</strong> Handles subscription billing and payment processing securely.</li>
                  <li><strong className="text-foreground">Authentication Providers:</strong> OIDC-based authentication for secure sign-in.</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  These third parties have their own cookie policies, and we encourage you to review them.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Managing Your Cookie Preferences</h3>
                <div className="space-y-3 text-muted-foreground leading-relaxed">
                  <p>
                    You have control over cookies. Most web browsers automatically accept cookies, but you can modify your browser settings to decline cookies if you prefer. However, please note that disabling essential cookies may prevent you from using certain features of SaverFlow.
                  </p>
                  <div className="space-y-2">
                    <p className="font-semibold text-foreground">Browser Controls:</p>
                    <ul className="space-y-1 text-sm list-disc list-inside ml-4">
                      <li>Chrome: Settings → Privacy and security → Cookies and other site data</li>
                      <li>Firefox: Settings → Privacy & Security → Cookies and Site Data</li>
                      <li>Safari: Preferences → Privacy → Manage Website Data</li>
                      <li>Edge: Settings → Cookies and site permissions → Manage and delete cookies</li>
                    </ul>
                  </div>
                  <p>
                    For more information about cookies and how to manage them, visit <a href="https://www.allaboutcookies.org" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">www.allaboutcookies.org</a>.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">Changes to This Cookie Policy</h3>
              <p className="text-muted-foreground leading-relaxed">
                We may update this Cookie Policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons. We'll notify you of any material changes by posting the new Cookie Policy on this page and updating the "Last updated" date.
              </p>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">Contact Us</h3>
              <p className="text-muted-foreground leading-relaxed">
                If you have questions about our use of cookies or this Cookie Policy, please contact us at <a href="mailto:privacy@saverflow.com" className="text-primary hover:underline">privacy@saverflow.com</a>.
              </p>
            </div>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
}
