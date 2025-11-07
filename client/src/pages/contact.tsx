import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Mail, Clock, Send, MessageSquare, HelpCircle } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { Footer } from "@/components/footer";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";

const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

export default function Contact() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/contact", data);
      setIsSuccess(true);
      form.reset();
      toast({
        title: "Message sent!",
        description: "We'll get back to you within 24 hours.",
      });
      
      setTimeout(() => {
        setIsSuccess(false);
      }, 5000);
    } catch (error: any) {
      toast({
        title: "Failed to send message",
        description: error.message || "Please try again or email us directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <MessageSquare className="w-4 h-4" />
            <span>Get in Touch</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight" data-testid="heading-contact">
            Contact Us
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have questions about SaverFlow? We're here to help. Reach out and we'll get back to you as soon as possible.
          </p>
        </div>
      </section>

      {/* Contact Options */}
      <section className="pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {/* Email Card */}
            <Card className="p-6 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">Email Support</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Send us an email and we'll respond within 24 hours.
                </p>
                <a
                  href="mailto:support@saverflow.com"
                  className="text-primary hover:underline font-medium inline-flex items-center gap-2"
                  data-testid="link-email-support"
                >
                  support@saverflow.com
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </a>
              </div>
            </Card>

            {/* Response Time Card */}
            <Card className="p-6 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-chart-2" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">Response Time</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  We typically respond within 24 hours during business days.
                </p>
                <p className="text-sm text-muted-foreground">
                  For urgent security issues, please mark your email as "URGENT" in the subject line.
                </p>
              </div>
            </Card>
          </div>

          {/* Contact Form */}
          <Card className="p-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold" data-testid="heading-contact-form">Send us a message</h2>
                <p className="text-muted-foreground">
                  Fill out the form below and we'll get back to you soon.
                </p>
              </div>

              {isSuccess && (
                <Card className="p-4 bg-chart-4/10 border-chart-4/20">
                  <div className="flex items-start gap-3">
                    <Send className="w-5 h-5 text-chart-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-chart-4">Message sent successfully!</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        We've received your message and will respond within 24 hours.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your name"
                            data-testid="input-contact-name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@example.com"
                            data-testid="input-contact-email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="How can we help you?"
                            className="min-h-32 resize-none"
                            data-testid="input-contact-message"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={isSubmitting}
                    data-testid="button-submit-contact"
                  >
                    {isSubmitting ? (
                      <>
                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </div>
          </Card>

          {/* Help Links */}
          <Card className="p-6 mt-6 bg-muted/30 border-primary/20">
            <div className="flex items-start gap-4">
              <HelpCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="text-sm font-medium">Looking for something else?</p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <Link href="/privacy">
                    <span className="text-primary hover:underline cursor-pointer" data-testid="link-contact-privacy">
                      Privacy Policy
                    </span>
                  </Link>
                  <Link href="/terms">
                    <span className="text-primary hover:underline cursor-pointer" data-testid="link-contact-terms">
                      Terms of Service
                    </span>
                  </Link>
                  <Link href="/security">
                    <span className="text-primary hover:underline cursor-pointer" data-testid="link-contact-security">
                      Security & Trust
                    </span>
                  </Link>
                  <Link href="/how-it-works">
                    <span className="text-primary hover:underline cursor-pointer" data-testid="link-contact-how-it-works">
                      How It Works
                    </span>
                  </Link>
                </div>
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
            <Button size="lg" className="text-base px-8" data-testid="button-get-started-contact">
              Start Free Trial
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
