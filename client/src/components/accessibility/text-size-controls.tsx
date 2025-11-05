import { useAccessibility } from "@/contexts/accessibility-context";
import { Button } from "@/components/ui/button";
import { Type } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export function TextSizeControls() {
  const { settings, setTextSize } = useAccessibility();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          data-testid="button-text-size"
          aria-label="Adjust text size"
          className="h-9 w-9 border-2"
        >
          <Type className="h-[1.1rem] w-[1.1rem]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Text Size</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={settings.textSize} onValueChange={(value) => setTextSize(value as "small" | "medium" | "large")}>
          <DropdownMenuRadioItem value="small" data-testid="option-text-size-small">
            Small
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="medium" data-testid="option-text-size-medium">
            Medium (Default)
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="large" data-testid="option-text-size-large">
            Large
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
