import { Link } from "wouter";
import { Logo } from "@/components/logo";
import { Twitter, Linkedin, Github, Mail, Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-900 dark:bg-slate-950 border-t border-slate-800 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main footer content */}
        <div className="grid md:grid-cols-6 gap-12 py-16">
          {/* Brand column */}
          <div className="md:col-span-2 space-y-6">
            <Link href="/">
              <div className="cursor-pointer">
                <Logo size="lg" />
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              SaverFlow empowers people to see their financial future clearly and move their money with confidence and understanding.
            </p>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-chart-4/10 border border-chart-4/20">
              <Shield className="w-4 h-4 text-chart-4 shrink-0" />
              <p className="text-xs text-slate-300 font-medium">
                Bank-level security. Read-only access. We never move your money.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="https://twitter.com/saverflow"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                aria-label="Twitter"
                data-testid="link-social-twitter"
              >
                <Twitter className="w-4 h-4 text-slate-400" />
              </a>
              <a
                href="https://linkedin.com/company/saverflow"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                aria-label="LinkedIn"
                data-testid="link-social-linkedin"
              >
                <Linkedin className="w-4 h-4 text-slate-400" />
              </a>
              <a
                href="https://github.com/saverflow"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                aria-label="GitHub"
                data-testid="link-social-github"
              >
                <Github className="w-4 h-4 text-slate-400" />
              </a>
              <a
                href="mailto:hello@saverflow.com"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                aria-label="Email"
                data-testid="link-social-email"
              >
                <Mail className="w-4 h-4 text-slate-400" />
              </a>
            </div>
          </div>

          {/* Product column */}
          <div className="space-y-4">
            <h4 className="font-semibold text-white text-sm uppercase tracking-wider">Product</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="/#features" className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-features">
                  Features
                </a>
              </li>
              <li>
                <Link href="/pricing">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-pricing">
                    Pricing
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/how-it-works">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-how-it-works">
                    How It Works
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/security">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-security">
                    Security
                  </span>
                </Link>
              </li>
              <li>
                <a
                  href="/api/login"
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  data-testid="link-footer-signin"
                >
                  Sign In
                </a>
              </li>
            </ul>
          </div>

          {/* Company column */}
          <div className="space-y-4">
            <h4 className="font-semibold text-white text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/about">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-about">
                    About Us
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/blog">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-blog">
                    Blog
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/careers">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-careers">
                    Careers
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/press">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-press">
                    Press Kit
                  </span>
                </Link>
              </li>
              <li>
                <a
                  href="mailto:hello@saverflow.com"
                  className="text-slate-400 hover:text-white transition-colors"
                  data-testid="link-footer-contact"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Security & Trust column */}
          <div className="space-y-4">
            <h4 className="font-semibold text-white text-sm uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-chart-4" />
              Security & Trust
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/security">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-how-we-keep-safe">
                    How We Keep Your Data Safe
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/security#read-only">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-read-only">
                    Read-Only Explained
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/security#encryption">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-encryption">
                    Security & Encryption
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/compliance">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-compliance">
                    Compliance
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/data-protection">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-data-protection">
                    Data Protection
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal column */}
          <div className="space-y-4">
            <h4 className="font-semibold text-white text-sm uppercase tracking-wider">Legal</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/privacy">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-privacy">
                    Privacy Policy
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/terms">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-terms">
                    Terms of Service
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/cookies">
                  <span className="text-slate-400 hover:text-white transition-colors cursor-pointer" data-testid="link-footer-cookies">
                    Cookie Policy
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex flex-col md:flex-row items-center gap-4 text-sm text-slate-500">
              <p>&copy; 2025 SaverFlow, Inc. All rights reserved.</p>
              <div className="hidden md:block w-1 h-1 rounded-full bg-slate-700" />
              <p>Made with care in San Francisco, CA</p>
            </div>
            <div className="flex items-center gap-6 text-xs text-slate-500">
              <Link href="/security">
                <span className="hover:text-slate-300 transition-colors cursor-pointer">
                  Security & Compliance
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
