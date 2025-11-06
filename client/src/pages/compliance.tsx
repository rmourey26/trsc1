import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Shield, FileCheck, Globe, CheckCircle2, Lock, Scale, Eye } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { Footer } from "@/components/footer";

export default function Compliance() {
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
            <FileCheck className="w-4 h-4" />
            <span>Compliance</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">Compliance & Regulations</h1>
          <p className="text-lg text-muted-foreground">Last updated: October 27, 2025</p>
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
                <h2 className="text-2xl font-bold">Our Commitment to Compliance</h2>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow is committed to protecting your privacy and maintaining the highest standards of data security and regulatory compliance. We adhere to international data protection regulations and financial service standards to ensure your information is handled responsibly and transparently.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <Globe className="w-6 h-6 text-chart-2" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">GDPR Compliance (EU)</h3>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow complies with the General Data Protection Regulation (GDPR), the comprehensive data protection law in the European Union. We respect your rights under GDPR and provide full control over your personal data.
                </p>
                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground">Your GDPR Rights:</h4>
                  <ul className="space-y-2 text-muted-foreground leading-relaxed">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Access:</strong> Request a copy of all personal data we hold about you</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Rectification:</strong> Correct inaccurate or incomplete data</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Erasure:</strong> Request deletion of your data ("right to be forgotten")</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Restrict Processing:</strong> Limit how we use your data</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Data Portability:</strong> Receive your data in a machine-readable format</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Object:</strong> Opt-out of certain data processing activities</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Scale className="w-6 h-6 text-chart-4" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">CCPA Compliance (California)</h3>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow complies with the California Consumer Privacy Act (CCPA), which grants California residents specific rights regarding their personal information.
                </p>
                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground">Your CCPA Rights:</h4>
                  <ul className="space-y-2 text-muted-foreground leading-relaxed">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Know:</strong> Request details about the personal information we collect, use, and share</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Delete:</strong> Request deletion of personal information we've collected</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Opt-Out:</strong> Opt-out of the sale of personal information (Note: SaverFlow does not sell personal data)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                      <span><strong className="text-foreground">Right to Non-Discrimination:</strong> Equal service and pricing regardless of exercising your privacy rights</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-chart-5" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Financial Data Security Standards</h3>
                <p className="text-muted-foreground leading-relaxed">
                  As a financial technology service, SaverFlow adheres to industry-leading security standards:
                </p>
                <ul className="space-y-2 text-muted-foreground leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">Encryption:</strong> All data is encrypted in transit (TLS 1.3) and at rest (AES-256)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">Secure Authentication:</strong> Passwords are hashed with bcrypt; OIDC-based authentication for secure sign-in</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">Read-Only Access:</strong> We only request read-only access to your financial accounts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">No Credential Storage:</strong> We never store your bank login credentials</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">Regular Security Audits:</strong> Third-party penetration testing and vulnerability assessments</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Eye className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">AI Transparency & Ethics</h3>
                <p className="text-muted-foreground leading-relaxed">
                  SaverFlow uses AI to generate financial insights and saving suggestions. We are committed to ethical and transparent AI practices:
                </p>
                <ul className="space-y-2 text-muted-foreground leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">Clear AI Disclosure:</strong> All AI-generated content is clearly labeled with an "AI" badge</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">Data Minimization:</strong> We send only anonymized financial patterns to OpenAI, never your personal information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">Human Review:</strong> Important financial decisions always require human confirmation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <span><strong className="text-foreground">No Training on Your Data:</strong> Your data is not used to train AI models</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">Data Retention</h3>
              <p className="text-muted-foreground leading-relaxed">
                We retain your personal data only as long as necessary to provide our services and comply with legal obligations:
              </p>
              <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside ml-4">
                <li><strong className="text-foreground">Active Accounts:</strong> Data retained while your account is active</li>
                <li><strong className="text-foreground">Inactive Accounts:</strong> Anonymized after 2 years of inactivity</li>
                <li><strong className="text-foreground">Deleted Accounts:</strong> Personal data deleted within 30 days; some financial records retained for 7 years for regulatory compliance</li>
                <li><strong className="text-foreground">Transaction Data:</strong> Retained for the period required by financial regulations</li>
              </ul>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">Exercising Your Rights</h3>
              <p className="text-muted-foreground leading-relaxed">
                To exercise any of your data protection rights, you can:
              </p>
              <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc list-inside ml-4">
                <li>Visit your <strong className="text-foreground">Account Settings</strong> to manage your data and privacy preferences</li>
                <li>Use the <strong className="text-foreground">"Delete My Data"</strong> feature in Settings to request account deletion</li>
                <li>Email us at <a href="mailto:privacy@saverflow.com" className="text-primary hover:underline">privacy@saverflow.com</a> for data access or portability requests</li>
                <li>Contact our Data Protection Officer at <a href="mailto:dpo@saverflow.com" className="text-primary hover:underline">dpo@saverflow.com</a></li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                We will respond to all requests within 30 days as required by applicable regulations.
              </p>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">International Data Transfers</h3>
              <p className="text-muted-foreground leading-relaxed">
                SaverFlow operates in the United States. If you are accessing our service from outside the US, your data may be transferred to and processed in the United States. We use Standard Contractual Clauses (SCCs) approved by the European Commission to ensure adequate protection for international data transfers.
              </p>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">Changes to Compliance Practices</h3>
              <p className="text-muted-foreground leading-relaxed">
                We continuously monitor changes to data protection laws and update our practices accordingly. Material changes to our compliance practices will be communicated via email and prominently displayed in the app.
              </p>
            </div>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">Contact & Complaints</h3>
              <div className="space-y-3 text-muted-foreground leading-relaxed">
                <p>
                  For compliance-related questions or concerns:
                </p>
                <ul className="space-y-1 list-disc list-inside ml-4">
                  <li>Email: <a href="mailto:privacy@saverflow.com" className="text-primary hover:underline">privacy@saverflow.com</a></li>
                  <li>Data Protection Officer: <a href="mailto:dpo@saverflow.com" className="text-primary hover:underline">dpo@saverflow.com</a></li>
                  <li>Mail: SaverFlow, Inc., Attn: Privacy & Compliance, 123 Market Street, San Francisco, CA 94103</li>
                </ul>
                <p>
                  If you are located in the EU, you have the right to lodge a complaint with your local supervisory authority if you believe we have not adequately addressed your concerns.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
}
