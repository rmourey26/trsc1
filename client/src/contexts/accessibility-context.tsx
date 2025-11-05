import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type TextSize = "small" | "medium" | "large";

type AccessibilitySettings = {
  highContrast: boolean;
  textSize: TextSize;
  reducedMotion: boolean;
  screenReaderMode: boolean;
};

type AccessibilityContextType = {
  settings: AccessibilitySettings;
  setHighContrast: (enabled: boolean) => void;
  setTextSize: (size: TextSize) => void;
  setReducedMotion: (enabled: boolean) => void;
  setScreenReaderMode: (enabled: boolean) => void;
  resetSettings: () => void;
};

const defaultSettings: AccessibilitySettings = {
  highContrast: false,
  textSize: "medium",
  reducedMotion: false,
  screenReaderMode: false,
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(defaultSettings);

  useEffect(() => {
    const stored = localStorage.getItem("accessibility-settings");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSettings(parsed);
      } catch (e) {
        console.error("Failed to parse accessibility settings", e);
      }
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches && !stored) {
      setSettings((prev) => ({ ...prev, reducedMotion: true }));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("accessibility-settings", JSON.stringify(settings));

    const root = document.documentElement;
    
    if (settings.highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }

    root.setAttribute("data-text-size", settings.textSize);

    if (settings.reducedMotion) {
      root.classList.add("reduce-motion");
    } else {
      root.classList.remove("reduce-motion");
    }

    if (settings.screenReaderMode) {
      root.classList.add("screen-reader-mode");
    } else {
      root.classList.remove("screen-reader-mode");
    }
  }, [settings]);

  const setHighContrast = (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, highContrast: enabled }));
  };

  const setTextSize = (size: TextSize) => {
    setSettings((prev) => ({ ...prev, textSize: size }));
  };

  const setReducedMotion = (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, reducedMotion: enabled }));
  };

  const setScreenReaderMode = (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, screenReaderMode: enabled }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        setHighContrast,
        setTextSize,
        setReducedMotion,
        setScreenReaderMode,
        resetSettings,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
}
