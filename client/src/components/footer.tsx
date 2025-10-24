import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-primary-foreground">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" fill="currentColor"/>
                </svg>
              </div>
              <span className="text-xl font-bold">SaverFlow</span>
            </div>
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
