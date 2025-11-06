import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Image, FileText, Award } from "lucide-react";
import { Footer } from "@/components/footer";
import { Logo } from "@/components/logo";
import { Link } from "wouter";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Press() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900 dark:bg-slate-950 border-b border-slate-800 dark:border-slate-800">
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
              <Link href="/pricing">
                <Button variant="ghost" className="text-white hover:text-white hover:bg-white/10" data-testid="button-pricing">Pricing</Button>
              </Link>
              <a href="/api/login">
                <Button data-testid="button-signin">Sign In</Button>
              </a>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold mb-4">Press Kit</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Brand assets, company information, and media resources for SaverFlow
            </p>
          </div>

          {/* Company Info */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold mb-6">About SaverFlow</h2>
            <Card>
              <CardHeader>
                <CardTitle>Company Overview</CardTitle>
                <CardDescription>Key information about SaverFlow</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Mission Statement</h3>
                  <p className="text-muted-foreground">
                    SaverFlow empowers people to see their financial future clearly and move their money with confidence and understanding.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">What We Do</h3>
                  <p className="text-muted-foreground">
                    SaverFlow is a financial flow management application featuring 8 proprietary technologies including FlowIQ™ (AI forecasting), 
                    SmartSave™ (AI saving suggestions), AutoCategorize+™ (AI transaction categorization), Scenario Builder 2.0™ (what-if simulations), 
                    CashPulse™ Sync (real-time account sync), MicroGoal™ Automation (automated micro-savings), FlowScore™ (financial wellness scoring), 
                    and AI Nudges System™ (personalized financial tips).
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Founded</h3>
                  <p className="text-muted-foreground">2025</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Headquarters</h3>
                  <p className="text-muted-foreground">San Francisco, California</p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Brand Assets */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold mb-6">Brand Assets</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Image className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Logo Pack</CardTitle>
                      <CardDescription>Full-color, monochrome, and icon variants</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline" data-testid="button-download-logos">
                    <Download className="w-4 h-4 mr-2" />
                    Download Logos (.zip)
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Brand Guidelines</CardTitle>
                      <CardDescription>Typography, colors, and usage rules</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline" data-testid="button-download-guidelines">
                    <Download className="w-4 h-4 mr-2" />
                    Download Guidelines (.pdf)
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Image className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Product Screenshots</CardTitle>
                      <CardDescription>High-resolution app screenshots</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline" data-testid="button-download-screenshots">
                    <Download className="w-4 h-4 mr-2" />
                    Download Screenshots (.zip)
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Award className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Media Kit</CardTitle>
                      <CardDescription>Press releases and fact sheets</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline" data-testid="button-download-media-kit">
                    <Download className="w-4 h-4 mr-2" />
                    Download Media Kit (.zip)
                  </Button>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Color Palette */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold mb-6">Brand Colors</h2>
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <div className="h-24 rounded-lg bg-[#0EA5E9] border" />
                    <div className="text-sm">
                      <p className="font-semibold">Primary Blue</p>
                      <p className="text-xs text-muted-foreground">#0EA5E9</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-24 rounded-lg bg-[#10B981] border" />
                    <div className="text-sm">
                      <p className="font-semibold">Success Green</p>
                      <p className="text-xs text-muted-foreground">#10B981</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-24 rounded-lg bg-[#F59E0B] border" />
                    <div className="text-sm">
                      <p className="font-semibold">Warning Amber</p>
                      <p className="text-xs text-muted-foreground">#F59E0B</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-24 rounded-lg bg-[#0F172A] border" />
                    <div className="text-sm">
                      <p className="font-semibold">Dark Slate</p>
                      <p className="text-xs text-muted-foreground">#0F172A</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-2xl font-semibold mb-6">Media Inquiries</h2>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    For press inquiries, interviews, or additional information, please contact our media team:
                  </p>
                  <div className="space-y-2">
                    <p className="font-semibold">Email:</p>
                    <a 
                      href="mailto:press@saverflow.com" 
                      className="text-primary hover:underline"
                      data-testid="link-press-email"
                    >
                      press@saverflow.com
                    </a>
                  </div>
                  <div className="space-y-2">
                    <p className="font-semibold">General Inquiries:</p>
                    <a 
                      href="mailto:hello@saverflow.com" 
                      className="text-primary hover:underline"
                      data-testid="link-general-email"
                    >
                      hello@saverflow.com
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
