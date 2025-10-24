import { Link } from "wouter";
import { Logo } from "@/components/logo";

export function Footer() {
  return (
    <footer className="border-t py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link href="/">
              <div className="cursor-pointer">
                <Logo size="md" />
              </div>
            </Link>
            <p className="text-sm text-muted-foreground">
              Your money in motion — simplified.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/#features"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-features">Features</span></Link></li>
              <li><Link href="/pricing"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-pricing">Pricing</span></Link></li>
              <li><Link href="/security"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-security">Security</span></Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-about">About</span></Link></li>
              <li><Link href="/blog"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-blog">Blog</span></Link></li>
              <li><Link href="/careers"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-careers">Careers</span></Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/privacy"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-privacy">Privacy</span></Link></li>
              <li><Link href="/terms"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-terms">Terms</span></Link></li>
              <li><Link href="/security"><span className="hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-security-legal">Security</span></Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; 2025 SaverFlow. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
