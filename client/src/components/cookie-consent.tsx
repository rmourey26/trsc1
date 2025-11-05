import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, Cookie, Shield, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CookiePreferences {
  essential: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

const DEFAULT_PREFERENCES: CookiePreferences = {
  essential: true, // Always required
  functional: true,
  analytics: false,
  marketing: false,
};

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      // Show banner after a brief delay for better UX
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, []);

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      essential: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    saveCookiePreferences(allAccepted);
    setShowBanner(false);
  };

  const handleRejectAll = () => {
    saveCookiePreferences(DEFAULT_PREFERENCES);
    setShowBanner(false);
  };

  const handleCustomize = () => {
    setShowSettings(true);
  };

  const saveCookiePreferences = (preferences: CookiePreferences) => {
    localStorage.setItem("cookie-consent", JSON.stringify({
      preferences,
      timestamp: new Date().toISOString(),
    }));
    
    // Dispatch custom event for other components to react to consent changes
    window.dispatchEvent(new CustomEvent("cookie-consent-updated", { 
      detail: preferences 
    }));
  };

  if (!showBanner) return null;

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6"
        >
          <Card className="max-w-4xl mx-auto p-6 shadow-2xl border-2">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Cookie className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg" data-testid="text-cookie-banner-title">
                      Cookie Preferences
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      We value your privacy
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowBanner(false)}
                  className="shrink-0"
                  data-testid="button-close-cookie-banner"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Content */}
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We use cookies to provide essential functionality, remember your preferences, and improve your experience. 
                  We do not use tracking or advertising cookies.
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Shield className="w-3 h-3" />
                  <span>
                    Your data is never sold. Read our{" "}
                    <Link href="/privacy">
                      <a className="underline hover:text-foreground" data-testid="link-privacy-policy">
                        Privacy Policy
                      </a>
                    </Link>
                    {" "}and{" "}
                    <Link href="/cookies">
                      <a className="underline hover:text-foreground" data-testid="link-cookie-policy">
                        Cookie Policy
                      </a>
                    </Link>
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleAcceptAll}
                  className="flex-1"
                  data-testid="button-accept-all-cookies"
                >
                  Accept All
                </Button>
                <Button
                  onClick={handleRejectAll}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-reject-all-cookies"
                >
                  Essential Only
                </Button>
                <Button
                  onClick={handleCustomize}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-customize-cookies"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Customize
                </Button>
              </div>
            </div>
          </Card>

          {/* Settings Modal */}
          {showSettings && (
            <CookieSettingsModal
              onClose={() => setShowSettings(false)}
              onSave={(preferences) => {
                saveCookiePreferences(preferences);
                setShowSettings(false);
                setShowBanner(false);
              }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface CookieSettingsModalProps {
  onClose: () => void;
  onSave: (preferences: CookiePreferences) => void;
}

function CookieSettingsModal({ onClose, onSave }: CookieSettingsModalProps) {
  const [preferences, setPreferences] = useState<CookiePreferences>(() => {
    const saved = localStorage.getItem("cookie-consent");
    if (saved) {
      return JSON.parse(saved).preferences;
    }
    return DEFAULT_PREFERENCES;
  });

  const togglePreference = (key: keyof CookiePreferences) => {
    if (key === "essential") return; // Essential cookies cannot be disabled
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl"
      >
        <Card className="p-6 max-h-[80vh] overflow-y-auto">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold" data-testid="text-cookie-settings-title">
                  Cookie Preferences
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage your cookie and privacy preferences
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                data-testid="button-close-cookie-settings"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Cookie Categories */}
            <div className="space-y-4">
              <CookieCategory
                title="Essential Cookies"
                description="Required for the website to function. These cannot be disabled."
                enabled={preferences.essential}
                required={true}
                onToggle={() => {}}
                testId="essential"
              />

              <CookieCategory
                title="Functional Cookies"
                description="Remember your preferences like theme, language, and settings for a better experience."
                enabled={preferences.functional}
                required={false}
                onToggle={() => togglePreference("functional")}
                testId="functional"
              />

              <CookieCategory
                title="Analytics Cookies"
                description="Help us understand how you use SaverFlow to improve the experience. All data is anonymized."
                enabled={preferences.analytics}
                required={false}
                onToggle={() => togglePreference("analytics")}
                testId="analytics"
              />

              <CookieCategory
                title="Marketing Cookies"
                description="Currently not used. We do not track you or show third-party ads."
                enabled={preferences.marketing}
                required={false}
                onToggle={() => togglePreference("marketing")}
                testId="marketing"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1"
                data-testid="button-cancel-cookie-settings"
              >
                Cancel
              </Button>
              <Button
                onClick={() => onSave(preferences)}
                className="flex-1"
                data-testid="button-save-cookie-settings"
              >
                Save Preferences
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}

interface CookieCategoryProps {
  title: string;
  description: string;
  enabled: boolean;
  required: boolean;
  onToggle: () => void;
  testId: string;
}

function CookieCategory({ 
  title, 
  description, 
  enabled, 
  required, 
  onToggle,
  testId 
}: CookieCategoryProps) {
  return (
    <div className="p-4 border rounded-lg space-y-2">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-semibold text-sm" data-testid={`text-cookie-${testId}-title`}>
            {title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {description}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {required ? (
            <span className="text-xs text-muted-foreground font-medium">
              Always Active
            </span>
          ) : (
            <button
              onClick={onToggle}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                enabled ? "bg-primary" : "bg-muted"
              }`}
              data-testid={`toggle-cookie-${testId}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  enabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Hook to check if a specific cookie category is enabled
export function useCookieConsent(category: keyof CookiePreferences): boolean {
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    const checkConsent = () => {
      const consent = localStorage.getItem("cookie-consent");
      if (consent) {
        const { preferences } = JSON.parse(consent);
        setIsEnabled(preferences[category] === true);
      } else {
        // Default to false if no consent given yet
        setIsEnabled(false);
      }
    };

    checkConsent();

    // Listen for consent updates
    window.addEventListener("cookie-consent-updated", checkConsent);
    return () => window.removeEventListener("cookie-consent-updated", checkConsent);
  }, [category]);

  return isEnabled;
}
