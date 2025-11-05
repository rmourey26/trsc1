import { useAccessibility } from "@/contexts/accessibility-context";
import { Button } from "@/components/ui/button";
import { Contrast } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function HighContrastToggle() {
  const { settings, setHighContrast } = useAccessibility();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={settings.highContrast ? "default" : "outline"}
          size="icon"
          onClick={() => setHighContrast(!settings.highContrast)}
          data-testid="button-high-contrast-toggle"
          aria-label={settings.highContrast ? "Disable high contrast mode" : "Enable high contrast mode"}
          aria-pressed={settings.highContrast}
          className="h-9 w-9 border-2"
        >
          <Contrast className="h-[1.1rem] w-[1.1rem]" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>Toggle high contrast mode</p>
      </TooltipContent>
    </Tooltip>
  );
}
