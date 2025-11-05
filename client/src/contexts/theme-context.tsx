import * as React from "react";

export type CustomTheme = "ocean-blue" | "forest-green" | "sunset-orange" | "midnight-purple" | "minimalist-gray";
export type ThemeMode = "light" | "dark";

interface ThemeColors {
  primary: string;
  accent: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
}

const themeColors: Record<CustomTheme, ThemeColors> = {
  "ocean-blue": {
    primary: "260 80% 62%",
    accent: "280 70% 65%",
    chart1: "260 75% 60%",
    chart2: "235 70% 62%",
    chart3: "210 80% 58%",
    chart4: "165 70% 50%",
    chart5: "145 65% 48%",
  },
  "forest-green": {
    primary: "145 65% 48%",
    accent: "165 70% 50%",
    chart1: "145 65% 48%",
    chart2: "165 70% 50%",
    chart3: "135 60% 45%",
    chart4: "155 65% 52%",
    chart5: "125 60% 42%",
  },
  "sunset-orange": {
    primary: "20 95% 60%",
    accent: "340 85% 65%",
    chart1: "20 95% 60%",
    chart2: "30 90% 58%",
    chart3: "340 85% 65%",
    chart4: "10 90% 62%",
    chart5: "350 80% 60%",
  },
  "midnight-purple": {
    primary: "280 70% 65%",
    accent: "260 75% 62%",
    chart1: "280 70% 65%",
    chart2: "270 72% 63%",
    chart3: "260 75% 62%",
    chart4: "250 68% 60%",
    chart5: "290 65% 67%",
  },
  "minimalist-gray": {
    primary: "240 10% 45%",
    accent: "240 8% 55%",
    chart1: "240 10% 45%",
    chart2: "240 8% 55%",
    chart3: "240 12% 35%",
    chart4: "240 6% 65%",
    chart5: "240 14% 25%",
  },
};

type ThemeContextType = {
  mode: ThemeMode;
  customTheme: CustomTheme;
  setMode: (mode: ThemeMode) => void;
  setCustomTheme: (theme: CustomTheme) => void;
};

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = React.useState<ThemeMode>("light");
  const [customTheme, setCustomTheme] = React.useState<CustomTheme>("ocean-blue");

  React.useEffect(() => {
    const storedMode = localStorage.getItem("theme-mode") as ThemeMode;
    const storedTheme = localStorage.getItem("custom-theme") as CustomTheme;
    
    if (storedMode) setMode(storedMode);
    if (storedTheme) setCustomTheme(storedTheme);
  }, []);

  React.useEffect(() => {
    const root = document.documentElement;
    
    root.classList.remove("light", "dark");
    root.classList.add(mode);
    
    const colors = themeColors[customTheme];
    root.style.setProperty("--primary", colors.primary);
    root.style.setProperty("--accent", colors.accent);
    root.style.setProperty("--chart-1", colors.chart1);
    root.style.setProperty("--chart-2", colors.chart2);
    root.style.setProperty("--chart-3", colors.chart3);
    root.style.setProperty("--chart-4", colors.chart4);
    root.style.setProperty("--chart-5", colors.chart5);
    
    if (mode === "dark") {
      const darkPrimary = colors.primary.split(" ");
      const darkAccent = colors.accent.split(" ");
      root.style.setProperty("--primary", `${darkPrimary[0]} 75% 68%`);
      root.style.setProperty("--accent", `${darkAccent[0]} 70% 70%`);
      root.style.setProperty("--sidebar-primary", `${darkPrimary[0]} 75% 68%`);
      root.style.setProperty("--sidebar-ring", `${darkPrimary[0]} 75% 68%`);
      root.style.setProperty("--ring", `${darkPrimary[0]} 75% 68%`);
    } else {
      root.style.setProperty("--sidebar-primary", colors.primary);
      root.style.setProperty("--sidebar-ring", colors.primary);
      root.style.setProperty("--ring", colors.primary);
    }
    
    localStorage.setItem("theme-mode", mode);
    localStorage.setItem("custom-theme", customTheme);
  }, [mode, customTheme]);

  const value = React.useMemo(
    () => ({
      mode,
      customTheme,
      setMode,
      setCustomTheme,
    }),
    [mode, customTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const context = React.useContext(ThemeContext);
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};

export const themeMetadata: Record<CustomTheme, { name: string; description: string; emoji: string }> = {
  "ocean-blue": {
    name: "Ocean Blue",
    description: "Default water-flow theme with vibrant purple-blue gradient",
    emoji: "🌊",
  },
  "forest-green": {
    name: "Forest Green",
    description: "Earthy and calming tones inspired by nature",
    emoji: "🌲",
  },
  "sunset-orange": {
    name: "Sunset Orange",
    description: "Warm and energetic with vibrant orange hues",
    emoji: "🌅",
  },
  "midnight-purple": {
    name: "Midnight Purple",
    description: "Deep and luxurious purple tones",
    emoji: "🌙",
  },
  "minimalist-gray": {
    name: "Minimalist Gray",
    description: "Clean and professional neutral palette",
    emoji: "⚪",
  },
};
