import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, Lock, Check, ArrowRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type PhoneLoginStep = "phone" | "code";

export function PhoneLogin() {
  const [step, setStep] = useState<PhoneLoginStep>("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const { toast } = useToast();

  // Timer countdown for code expiry
  useEffect(() => {
    if (timeLeft <= 0) {
      setCanResend(true);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          setCanResend(true);
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatPhoneForDisplay = (phone: string) => {
    // Format as +1 (234) 567-8900
    if (!phone.startsWith("+")) return phone;
    const cleaned = phone.slice(1);
    if (cleaned.length === 11) {
      return `+${cleaned[0]} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
    }
    return phone;
  };

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Validate phone number format
      const phoneRegex = /^\+[1-9]\d{1,14}$/;
      if (!phoneRegex.test(phoneNumber)) {
        setError("Please enter a valid phone number in E.164 format (e.g., +14155552671)");
        setIsLoading(false);
        return;
      }

      const response = await apiRequest("POST", "/api/auth/request-code", {
        phoneNumber: phoneNumber.trim(),
      });

      const data = await response.json();

      if (data.success) {
        setStep("code");
        setTimeLeft(300); // 5 minutes
        setCanResend(false);
        toast({
          title: "Code sent!",
          description: `We sent a 6-digit code to ${formatPhoneForDisplay(phoneNumber)}`,
        });
      }
    } catch (err: any) {
      const errorMessage = err.message || "Failed to send code. Please try again.";
      
      if (errorMessage.includes("429")) {
        setError("Too many requests. Please wait 10 minutes before trying again.");
      } else if (errorMessage.includes("400")) {
        setError("Invalid phone number format. Use +1234567890 format.");
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (code.length !== 6) {
        setError("Please enter the 6-digit code");
        setIsLoading(false);
        return;
      }

      const response = await apiRequest("POST", "/api/auth/verify-code", {
        phoneNumber: phoneNumber.trim(),
        code: code.trim(),
      });

      const data = await response.json();

      if (data.success) {
        // Clear dev mode logout flag on successful login
        if (import.meta.env.DEV) {
          sessionStorage.removeItem('devModeLoggedOut');
        }
        
        toast({
          title: "Success!",
          description: "You're all set. Redirecting...",
        });
        
        // Redirect to dashboard after successful authentication
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 1000);
      }
    } catch (err: any) {
      const errorMessage = err.message || "Invalid verification code";
      
      if (errorMessage.includes("401")) {
        setError("Invalid or expired code. Please try again or request a new code.");
      } else if (errorMessage.includes("429")) {
        setError("Too many attempts. Please request a new code.");
      } else if (errorMessage.includes("400")) {
        setError("This code has already been used. Please request a new one.");
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setCode("");
    setError("");
    await handleRequestCode(new Event("submit") as any);
  };

  const handleBackToPhone = () => {
    setStep("phone");
    setCode("");
    setError("");
    setTimeLeft(0);
    setCanResend(false);
  };

  return (
    <Card className="w-full max-w-md border-2">
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            {step === "phone" ? (
              <Phone className="w-5 h-5 text-primary" />
            ) : (
              <Lock className="w-5 h-5 text-primary" />
            )}
          </div>
          <div className="flex-1">
            <CardTitle className="text-2xl">
              {step === "phone" ? "Sign in with your phone" : "Enter verification code"}
            </CardTitle>
          </div>
        </div>
        <CardDescription className="text-base">
          {step === "phone" 
            ? "No passwords, no complexity. Just enter your number and we'll text you a code."
            : `We sent a code to ${formatPhoneForDisplay(phoneNumber)}`
          }
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <AnimatePresence mode="wait">
          {step === "phone" ? (
            <motion.form
              key="phone-form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleRequestCode}
              className="space-y-4"
            >
              <div className="space-y-2">
                <label htmlFor="phone-input" className="text-sm font-medium">
                  Phone Number
                </label>
                <Input
                  id="phone-input"
                  type="tel"
                  placeholder="+14155552671"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    setError("");
                  }}
                  disabled={isLoading}
                  className="text-lg h-12"
                  data-testid="input-phone-number"
                  autoComplete="tel"
                  autoFocus
                />
                <p className="text-xs text-muted-foreground">
                  Use international E.164 format: +[country code][number]
                  <br />
                  Example: +1 for USA, +44 for UK, +91 for India
                </p>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-sm text-destructive"
                  data-testid="text-error-message"
                >
                  {error}
                </motion.div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full h-12 text-base"
                disabled={isLoading || !phoneNumber}
                data-testid="button-send-code"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Sending code...
                  </>
                ) : (
                  <>
                    Send code
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </motion.form>
          ) : (
            <motion.form
              key="code-form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleVerifyCode}
              className="space-y-4"
            >
              <div className="space-y-2">
                <label htmlFor="code-input" className="text-sm font-medium">
                  Verification Code
                </label>
                <Input
                  id="code-input"
                  type="text"
                  placeholder="123456"
                  value={code}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setCode(value);
                    setError("");
                  }}
                  disabled={isLoading}
                  className="text-2xl text-center tracking-widest font-mono h-14"
                  data-testid="input-verification-code"
                  autoComplete="one-time-code"
                  autoFocus
                  maxLength={6}
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Enter the 6-digit code we texted you
                  </span>
                  {timeLeft > 0 && (
                    <span className="font-mono text-primary" data-testid="text-timer">
                      {formatTime(timeLeft)}
                    </span>
                  )}
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-sm text-destructive"
                  data-testid="text-error-message"
                >
                  {error}
                </motion.div>
              )}

              <div className="space-y-2">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-12 text-base"
                  disabled={isLoading || code.length !== 6}
                  data-testid="button-verify-code"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Verify code
                    </>
                  )}
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleBackToPhone}
                    disabled={isLoading}
                    className="flex-1"
                    data-testid="button-change-number"
                  >
                    Change number
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleResendCode}
                    disabled={isLoading || !canResend}
                    className="flex-1"
                    data-testid="button-resend-code"
                  >
                    {canResend ? "Resend code" : `Resend in ${formatTime(timeLeft)}`}
                  </Button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Trust badges */}
        <div className="pt-4 border-t space-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-4 h-4 rounded-full bg-chart-4/20 flex items-center justify-center">
              <Check className="w-3 h-3 text-chart-4" />
            </div>
            <span>Bank-level security • Your number stays private</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-4 h-4 rounded-full bg-chart-4/20 flex items-center justify-center">
              <Check className="w-3 h-3 text-chart-4" />
            </div>
            <span>No spam • We only text you verification codes</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
