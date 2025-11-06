import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/theme-context";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { mode, setMode } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setMode(mode === "light" ? "dark" : "light")}
      data-testid="button-theme-toggle"
      className="h-9 w-9 border-2 border-white/30 text-white hover:border-white/50 hover:bg-white/10"
    >
      {mode === "light" ? (
        <Moon className="h-[1.1rem] w-[1.1rem]" />
      ) : (
        <Sun className="h-[1.1rem] w-[1.1rem]" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
