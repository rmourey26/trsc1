import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { useTheme, themeMetadata, type CustomTheme } from "@/contexts/theme-context";
import { motion } from "framer-motion";

export function ThemePicker() {
  const { customTheme, setCustomTheme } = useTheme();

  const themes: CustomTheme[] = [
    "ocean-blue",
    "forest-green",
    "sunset-orange",
    "midnight-purple",
    "minimalist-gray",
  ];

  const getThemePreviewColors = (theme: CustomTheme) => {
    const previewColors: Record<CustomTheme, string[]> = {
      "ocean-blue": ["260 80% 62%", "280 70% 65%", "210 80% 58%"],
      "forest-green": ["145 65% 48%", "165 70% 50%", "135 60% 45%"],
      "sunset-orange": ["20 95% 60%", "340 85% 65%", "30 90% 58%"],
      "midnight-purple": ["280 70% 65%", "260 75% 62%", "270 72% 63%"],
      "minimalist-gray": ["240 10% 45%", "240 8% 55%", "240 12% 35%"],
    };
    return previewColors[theme];
  };

  return (
    <Card data-testid="card-theme-picker">
      <CardHeader>
        <CardTitle>Color Theme</CardTitle>
        <CardDescription>Choose a color theme that matches your style</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {themes.map((theme) => {
          const metadata = themeMetadata[theme];
          const isSelected = customTheme === theme;
          const colors = getThemePreviewColors(theme);

          return (
            <motion.div
              key={theme}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant={isSelected ? "default" : "outline"}
                className="w-full h-auto p-4 justify-start relative"
                onClick={() => setCustomTheme(theme)}
                data-testid={`button-theme-${theme}`}
              >
                <div className="flex items-center gap-4 w-full">
                  <div className="flex gap-1">
                    {colors.map((color, idx) => (
                      <div
                        key={idx}
                        className="w-6 h-6 rounded-md"
                        style={{ backgroundColor: `hsl(${color})` }}
                      />
                    ))}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold flex items-center gap-2">
                      <span>{metadata.emoji}</span>
                      <span>{metadata.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground font-normal">
                      {metadata.description}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-5 h-5 text-primary-foreground" data-testid="icon-selected-theme" />
                  )}
                </div>
              </Button>
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}
