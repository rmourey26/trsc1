import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAccessibility } from "@/contexts/accessibility-context";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accessibility,
  Eye,
  Type,
  Zap,
  Volume2,
  Keyboard,
  RotateCcw,
  Contrast,
} from "lucide-react";
import { KeyboardShortcutsDialog } from "@/components/accessibility/keyboard-shortcuts-dialog";
import { useState } from "react";

export default function AccessibilitySettings() {
  const { settings, setHighContrast, setTextSize, setReducedMotion, setScreenReaderMode, resetSettings } = useAccessibility();
  const [showShortcuts, setShowShortcuts] = useState(false);

  return (
    <div className="space-y-6" role="main" id="main-content">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2" data-testid="heading-accessibility-settings">
          <Accessibility className="h-8 w-8" aria-hidden="true" />
          Accessibility Settings
        </h1>
        <p className="text-muted-foreground mt-2" data-testid="text-description">
          Customize SaverFlow to meet your accessibility needs. All settings are saved automatically.
        </p>
      </div>

      <Card data-testid="card-visual-settings">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" aria-hidden="true" />
            Visual Settings
          </CardTitle>
          <CardDescription>
            Adjust visual display options for better readability
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between" data-testid="setting-high-contrast">
            <div className="space-y-1 flex-1">
              <Label htmlFor="high-contrast" className="text-base font-medium flex items-center gap-2">
                <Contrast className="h-4 w-4" aria-hidden="true" />
                High Contrast Mode
              </Label>
              <p className="text-sm text-muted-foreground">
                Increases color contrast for better visibility. Meets WCAG AAA standards.
              </p>
            </div>
            <Switch
              id="high-contrast"
              checked={settings.highContrast}
              onCheckedChange={setHighContrast}
              data-testid="switch-high-contrast"
              aria-label="Toggle high contrast mode"
            />
          </div>

          <Separator />

          <div className="space-y-3" data-testid="setting-text-size">
            <Label className="text-base font-medium flex items-center gap-2">
              <Type className="h-4 w-4" aria-hidden="true" />
              Text Size
            </Label>
            <p className="text-sm text-muted-foreground">
              Adjust the size of text throughout the application
            </p>
            <div className="flex gap-2" role="radiogroup" aria-label="Text size options">
              <Button
                variant={settings.textSize === "small" ? "default" : "outline"}
                onClick={() => setTextSize("small")}
                data-testid="button-text-size-small"
                aria-label="Small text size"
                role="radio"
                aria-checked={settings.textSize === "small"}
              >
                Small
              </Button>
              <Button
                variant={settings.textSize === "medium" ? "default" : "outline"}
                onClick={() => setTextSize("medium")}
                data-testid="button-text-size-medium"
                aria-label="Medium text size (default)"
                role="radio"
                aria-checked={settings.textSize === "medium"}
              >
                Medium
              </Button>
              <Button
                variant={settings.textSize === "large" ? "default" : "outline"}
                onClick={() => setTextSize("large")}
                data-testid="button-text-size-large"
                aria-label="Large text size"
                role="radio"
                aria-checked={settings.textSize === "large"}
              >
                Large
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-motion-settings">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" aria-hidden="true" />
            Motion & Animation
          </CardTitle>
          <CardDescription>
            Control animations and motion effects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between" data-testid="setting-reduced-motion">
            <div className="space-y-1 flex-1">
              <Label htmlFor="reduced-motion" className="text-base font-medium">
                Reduced Motion
              </Label>
              <p className="text-sm text-muted-foreground">
                Minimize or disable animations and transitions for a calmer experience
              </p>
            </div>
            <Switch
              id="reduced-motion"
              checked={settings.reducedMotion}
              onCheckedChange={setReducedMotion}
              data-testid="switch-reduced-motion"
              aria-label="Toggle reduced motion"
            />
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-screen-reader-settings">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            Screen Reader
          </CardTitle>
          <CardDescription>
            Enhanced support for screen readers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between" data-testid="setting-screen-reader">
            <div className="space-y-1 flex-1">
              <Label htmlFor="screen-reader" className="text-base font-medium">
                Screen Reader Mode
              </Label>
              <p className="text-sm text-muted-foreground">
                Optimizes the interface for screen reader users with enhanced ARIA labels
              </p>
            </div>
            <Switch
              id="screen-reader"
              checked={settings.screenReaderMode}
              onCheckedChange={setScreenReaderMode}
              data-testid="switch-screen-reader"
              aria-label="Toggle screen reader mode"
            />
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-keyboard-settings">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" aria-hidden="true" />
            Keyboard Navigation
          </CardTitle>
          <CardDescription>
            Learn keyboard shortcuts and navigation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            SaverFlow is fully navigable using only your keyboard. Press{" "}
            <Badge variant="outline" className="font-mono text-xs mx-1">
              ?
            </Badge>{" "}
            to view all available keyboard shortcuts.
          </p>
          <Button
            variant="outline"
            onClick={() => setShowShortcuts(true)}
            data-testid="button-view-shortcuts"
            aria-label="View keyboard shortcuts"
          >
            <Keyboard className="h-4 w-4 mr-2" aria-hidden="true" />
            View Keyboard Shortcuts
          </Button>
        </CardContent>
      </Card>

      <Card data-testid="card-accessibility-info">
        <CardHeader>
          <CardTitle>Accessibility Information</CardTitle>
          <CardDescription>
            Our commitment to accessibility
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm">
              SaverFlow is designed to meet{" "}
              <strong>WCAG 2.1 Level AA</strong> standards for accessibility.
            </p>
            <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
              <li>Full keyboard navigation support</li>
              <li>Screen reader compatible with ARIA labels</li>
              <li>Customizable text sizes and contrast</li>
              <li>Respects system preferences for reduced motion</li>
              <li>Focus indicators on all interactive elements</li>
              <li>Skip links for efficient navigation</li>
            </ul>
          </div>
          
          <Separator />
          
          <div className="space-y-2">
            <p className="text-sm font-medium">Need Help?</p>
            <p className="text-sm text-muted-foreground">
              If you encounter any accessibility barriers or have suggestions for improvement,
              please contact our support team. We're committed to making SaverFlow accessible to everyone.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end" data-testid="section-reset">
        <Button
          variant="outline"
          onClick={resetSettings}
          data-testid="button-reset-settings"
          aria-label="Reset all accessibility settings to default"
        >
          <RotateCcw className="h-4 w-4 mr-2" aria-hidden="true" />
          Reset to Defaults
        </Button>
      </div>

      {showShortcuts && (
        <KeyboardShortcutsDialog />
      )}
    </div>
  );
}
