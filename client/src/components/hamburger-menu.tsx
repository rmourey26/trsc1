import { useState } from "react";
import { Link } from "wouter";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";

export function HamburgerMenu() {
  const [open, setOpen] = useState(false);

  const navSections = [
    {
      title: "Product",
      links: [
        { href: "/#features", label: "Features", isHash: true },
        { href: "/pricing", label: "Pricing" },
        { href: "/how-it-works", label: "How It Works" },
        { href: "/security", label: "Security" },
        { href: "/api/login", label: "Sign In", external: true },
      ],
    },
    {
      title: "Company",
      links: [
        { href: "/about", label: "About Us" },
        { href: "/blog", label: "Blog" },
        { href: "/careers", label: "Careers" },
        { href: "/press", label: "Press Kit" },
      ],
    },
    {
      title: "Legal",
      links: [
        { href: "/privacy", label: "Privacy Policy" },
        { href: "/terms", label: "Terms of Service" },
        { href: "/cookies", label: "Cookie Policy" },
        { href: "/security", label: "Security" },
        { href: "/compliance", label: "Compliance" },
      ],
    },
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-sidebar-foreground hover:text-sidebar-foreground"
          aria-label="Open navigation menu"
          data-testid="button-menu"
        >
          <Menu className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-full pb-8">
          <div className="space-y-6 mt-6">
            {navSections.map((section) => (
              <div key={section.title} className="space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  {section.title}
                </h3>
                <ul className="space-y-2">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      {link.isHash ? (
                        <SheetClose asChild>
                          <a
                            href={link.href}
                            className="block py-2 text-foreground hover:text-primary transition-colors"
                            data-testid={`link-menu-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                            onClick={() => setOpen(false)}
                          >
                            {link.label}
                          </a>
                        </SheetClose>
                      ) : link.external ? (
                        <SheetClose asChild>
                          <a
                            href={link.href}
                            className="block py-2 text-foreground hover:text-primary transition-colors"
                            data-testid={`link-menu-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            {link.label}
                          </a>
                        </SheetClose>
                      ) : (
                        <SheetClose asChild>
                          <Link href={link.href}>
                            <span
                              className="block py-2 text-foreground hover:text-primary transition-colors cursor-pointer"
                              data-testid={`link-menu-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                            >
                              {link.label}
                            </span>
                          </Link>
                        </SheetClose>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
