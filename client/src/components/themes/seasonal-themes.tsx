import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Sparkles, Snowflake, Cloud, Sun, Leaf } from "lucide-react";

export type Season = "spring" | "summer" | "fall" | "winter";

export const seasonalThemes = {
  spring: {
    name: "Spring",
    icon: Cloud,
    colors: {
      primary: "150 65% 58%",
      accent: "165 70% 60%",
      chart1: "150 65% 58%",
      chart2: "165 70% 60%",
      chart3: "140 60% 55%",
      chart4: "170 68% 62%",
      chart5: "155 63% 60%",
    },
    decoration: "🌸",
  },
  summer: {
    name: "Summer",
    icon: Sun,
    colors: {
      primary: "45 95% 55%",
      accent: "35 90% 58%",
      chart1: "45 95% 55%",
      chart2: "35 90% 58%",
      chart3: "25 85% 60%",
      chart4: "55 90% 52%",
      chart5: "15 88% 62%",
    },
    decoration: "☀️",
  },
  fall: {
    name: "Fall",
    icon: Leaf,
    colors: {
      primary: "25 85% 60%",
      accent: "15 88% 62%",
      chart1: "25 85% 60%",
      chart2: "15 88% 62%",
      chart3: "35 80% 58%",
      chart4: "10 90% 65%",
      chart5: "30 82% 62%",
    },
    decoration: "🍂",
  },
  winter: {
    name: "Winter",
    icon: Snowflake,
    colors: {
      primary: "200 85% 65%",
      accent: "210 80% 60%",
      chart1: "200 85% 65%",
      chart2: "210 80% 60%",
      chart3: "190 82% 62%",
      chart4: "220 78% 58%",
      chart5: "195 80% 63%",
    },
    decoration: "❄️",
  },
};

export function getCurrentSeason(): Season {
  const month = new Date().getMonth();
  if (month >= 2 && month <= 4) return "spring"; // March-May
  if (month >= 5 && month <= 7) return "summer"; // June-August
  if (month >= 8 && month <= 10) return "fall"; // September-November
  return "winter"; // December-February
}

interface SeasonalDecorationsProps {
  season: Season;
  enabled?: boolean;
}

export function SeasonalDecorations({ season, enabled = true }: SeasonalDecorationsProps) {
  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {season === "winter" && <Snowflakes />}
      {season === "fall" && <FallingLeaves />}
      {season === "spring" && <FloatingPetals />}
      {season === "summer" && <SunRays />}
    </div>
  );
}

function Snowflakes() {
  return (
    <div className="snowflakes" aria-hidden="true">
      {Array.from({ length: 15 }).map((_, i) => (
        <div
          key={i}
          className="snowflake animate-fall"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${5 + Math.random() * 5}s`,
            opacity: 0.3 + Math.random() * 0.4,
            fontSize: `${10 + Math.random() * 10}px`,
          }}
        >
          ❄
        </div>
      ))}
      <style>{`
        .snowflakes {
          position: absolute;
          top: -10%;
          left: 0;
          width: 100%;
          height: 100%;
        }
        .snowflake {
          position: absolute;
          top: -10%;
          color: hsl(var(--primary) / 0.3);
          user-select: none;
        }
        @keyframes fall {
          to {
            transform: translateY(110vh) rotate(360deg);
          }
        }
        .animate-fall {
          animation: fall linear infinite;
        }
      `}</style>
    </div>
  );
}

function FallingLeaves() {
  return (
    <div className="falling-leaves" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="leaf animate-float"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 4}s`,
            animationDuration: `${6 + Math.random() * 4}s`,
            opacity: 0.3 + Math.random() * 0.3,
            fontSize: `${12 + Math.random() * 12}px`,
          }}
        >
          🍂
        </div>
      ))}
      <style>{`
        .falling-leaves {
          position: absolute;
          top: -10%;
          left: 0;
          width: 100%;
          height: 100%;
        }
        .leaf {
          position: absolute;
          top: -10%;
          color: hsl(var(--primary) / 0.4);
          user-select: none;
        }
        @keyframes float {
          to {
            transform: translateY(110vh) translateX(100px) rotate(720deg);
          }
        }
        .animate-float {
          animation: float ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

function FloatingPetals() {
  return (
    <div className="floating-petals" aria-hidden="true">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          className="petal animate-drift"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${7 + Math.random() * 5}s`,
            opacity: 0.2 + Math.random() * 0.3,
            fontSize: `${10 + Math.random() * 8}px`,
          }}
        >
          🌸
        </div>
      ))}
      <style>{`
        .floating-petals {
          position: absolute;
          top: -10%;
          left: 0;
          width: 100%;
          height: 100%;
        }
        .petal {
          position: absolute;
          top: -10%;
          color: hsl(var(--primary) / 0.3);
          user-select: none;
        }
        @keyframes drift {
          to {
            transform: translateY(110vh) translateX(-50px) rotate(360deg);
          }
        }
        .animate-drift {
          animation: drift ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

function SunRays() {
  return (
    <div className="sun-rays" aria-hidden="true">
      <div className="sun-glow" />
      <style>{`
        .sun-rays {
          position: absolute;
          top: 0;
          right: 0;
          width: 300px;
          height: 300px;
          pointer-events: none;
        }
        .sun-glow {
          position: absolute;
          top: -100px;
          right: -100px;
          width: 400px;
          height: 400px;
          background: radial-gradient(
            circle,
            hsl(var(--primary) / 0.15) 0%,
            transparent 70%
          );
          animation: pulse 8s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  );
}

interface SeasonalThemePickerProps {
  currentSeason: Season;
  autoSeason: boolean;
  onSeasonChange: (season: Season) => void;
  onAutoSeasonChange: (auto: boolean) => void;
  decorationsEnabled: boolean;
  onDecorationsChange: (enabled: boolean) => void;
}

export function SeasonalThemePicker({
  currentSeason,
  autoSeason,
  onSeasonChange,
  onAutoSeasonChange,
  decorationsEnabled,
  onDecorationsChange,
}: SeasonalThemePickerProps) {
  const [detectedSeason, setDetectedSeason] = useState<Season>(getCurrentSeason());

  useEffect(() => {
    setDetectedSeason(getCurrentSeason());
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <CardTitle>Seasonal Themes</CardTitle>
          </div>
          <CardDescription>
            Let SaverFlow change with the seasons for a delightful experience
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="auto-season">Automatic Seasonal Theme</Label>
              <p className="text-sm text-muted-foreground">
                Automatically switch theme based on the current season
                {autoSeason && ` (Currently: ${seasonalThemes[detectedSeason].name})`}
              </p>
            </div>
            <Switch
              id="auto-season"
              checked={autoSeason}
              onCheckedChange={onAutoSeasonChange}
              data-testid="switch-auto-season"
            />
          </div>

          {!autoSeason && (
            <div className="space-y-3">
              <Label>Choose Your Season</Label>
              <RadioGroup
                value={currentSeason}
                onValueChange={(value) => onSeasonChange(value as Season)}
              >
                {Object.entries(seasonalThemes).map(([key, theme]) => {
                  const IconComponent = theme.icon;
                  return (
                    <div
                      key={key}
                      className="flex items-center space-x-3 rounded-md border p-4 hover-elevate"
                      data-testid={`season-option-${key}`}
                    >
                      <RadioGroupItem value={key} id={key} />
                      <Label
                        htmlFor={key}
                        className="flex items-center gap-3 cursor-pointer flex-1"
                      >
                        <IconComponent className="w-5 h-5 text-primary" />
                        <span className="font-medium">{theme.name}</span>
                        <span className="text-2xl ml-auto">{theme.decoration}</span>
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="space-y-0.5">
              <Label htmlFor="decorations">Seasonal Decorations</Label>
              <p className="text-sm text-muted-foreground">
                Show floating decorations (snowflakes, leaves, etc.)
              </p>
            </div>
            <Switch
              id="decorations"
              checked={decorationsEnabled}
              onCheckedChange={onDecorationsChange}
              data-testid="switch-decorations"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview Colors</CardTitle>
          <CardDescription>
            See how the {autoSeason ? seasonalThemes[detectedSeason].name : seasonalThemes[currentSeason].name} theme looks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-3">
            {Object.entries(
              seasonalThemes[autoSeason ? detectedSeason : currentSeason].colors
            ).map(([name, value]) => (
              <div key={name} className="space-y-2">
                <div
                  className="h-16 rounded-md border"
                  style={{ backgroundColor: `hsl(${value})` }}
                />
                <p className="text-xs text-center text-muted-foreground capitalize">
                  {name.replace(/([A-Z])/g, " $1").trim()}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function useSeasonalTheme() {
  const [season, setSeason] = useState<Season>(() => {
    const stored = localStorage.getItem("seasonal-theme");
    return (stored as Season) || getCurrentSeason();
  });

  const [autoSeason, setAutoSeason] = useState(() => {
    const stored = localStorage.getItem("auto-seasonal-theme");
    return stored !== "false";
  });

  const [decorationsEnabled, setDecorationsEnabled] = useState(() => {
    const stored = localStorage.getItem("seasonal-decorations");
    return stored !== "false";
  });

  useEffect(() => {
    if (autoSeason) {
      const currentSeason = getCurrentSeason();
      setSeason(currentSeason);
    }
  }, [autoSeason]);

  useEffect(() => {
    localStorage.setItem("seasonal-theme", season);
  }, [season]);

  useEffect(() => {
    localStorage.setItem("auto-seasonal-theme", String(autoSeason));
  }, [autoSeason]);

  useEffect(() => {
    localStorage.setItem("seasonal-decorations", String(decorationsEnabled));
  }, [decorationsEnabled]);

  useEffect(() => {
    const root = document.documentElement;
    const colors = seasonalThemes[season].colors;
    
    root.style.setProperty("--primary", colors.primary);
    root.style.setProperty("--accent", colors.accent);
    root.style.setProperty("--chart-1", colors.chart1);
    root.style.setProperty("--chart-2", colors.chart2);
    root.style.setProperty("--chart-3", colors.chart3);
    root.style.setProperty("--chart-4", colors.chart4);
    root.style.setProperty("--chart-5", colors.chart5);
  }, [season]);

  return {
    season,
    autoSeason,
    decorationsEnabled,
    setSeason,
    setAutoSeason,
    setDecorationsEnabled,
  };
}
