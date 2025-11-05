import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Keyboard } from "lucide-react";

const shortcuts = [
  { keys: ["?"], description: "Show keyboard shortcuts" },
  { keys: ["Ctrl", "K"], description: "Open command palette" },
  { keys: ["Ctrl", "/"], description: "Focus search" },
  { keys: ["Escape"], description: "Close modal or dialog" },
  { keys: ["Tab"], description: "Navigate forward" },
  { keys: ["Shift", "Tab"], description: "Navigate backward" },
  { keys: ["Enter"], description: "Activate button or link" },
  { keys: ["Space"], description: "Toggle checkboxes and switches" },
  { keys: ["Arrow keys"], description: "Navigate menus and lists" },
];

export function KeyboardShortcutsDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement;
        if (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA") {
          e.preventDefault();
          setOpen(true);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl" data-testid="dialog-keyboard-shortcuts">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>
            Use these keyboard shortcuts to navigate SaverFlow more efficiently
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {shortcuts.map((shortcut, index) => (
            <div
              key={index}
              className="flex items-center justify-between py-2 border-b last:border-0"
              data-testid={`shortcut-item-${index}`}
            >
              <span className="text-sm">{shortcut.description}</span>
              <div className="flex gap-1">
                {shortcut.keys.map((key, keyIndex) => (
                  <Badge
                    key={keyIndex}
                    variant="outline"
                    className="font-mono text-xs px-2"
                    data-testid={`shortcut-key-${index}-${keyIndex}`}
                  >
                    {key}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="text-xs text-muted-foreground">
          Press <Badge variant="outline" className="font-mono text-xs mx-1">?</Badge> anytime to view these shortcuts
        </div>
      </DialogContent>
    </Dialog>
  );
}
