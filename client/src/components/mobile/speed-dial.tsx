import { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface SpeedDialAction {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  testId?: string;
}

interface SpeedDialProps {
  actions: SpeedDialAction[];
  className?: string;
  testId?: string;
  position?: "bottom-right" | "bottom-center" | "bottom-left";
}

const positionClasses = {
  "bottom-right": "bottom-20 right-6 md:bottom-8 md:right-8",
  "bottom-center": "bottom-20 left-1/2 -translate-x-1/2 md:bottom-8",
  "bottom-left": "bottom-20 left-6 md:bottom-8 md:left-8",
};

export function SpeedDial({
  actions,
  className,
  testId = "speed-dial",
  position = "bottom-right",
}: SpeedDialProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => setIsOpen(!isOpen);

  const handleActionClick = (action: SpeedDialAction) => {
    action.onClick();
    setIsOpen(false);
  };

  return (
    <div
      className={cn(
        "fixed z-50 flex flex-col-reverse items-end gap-3",
        positionClasses[position],
        className
      )}
      data-testid={testId}
    >
      {/* Action Buttons */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col-reverse gap-3"
            data-testid={`${testId}-actions`}
          >
            {actions.map((action, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0, opacity: 0, y: 20 }}
                animate={{ 
                  scale: 1, 
                  opacity: 1, 
                  y: 0,
                  transition: { delay: index * 0.05 }
                }}
                exit={{ 
                  scale: 0, 
                  opacity: 0, 
                  y: 20,
                  transition: { delay: (actions.length - index) * 0.05 }
                }}
                className="flex items-center gap-3"
              >
                {/* Label */}
                <motion.div
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 20, opacity: 0 }}
                  className="bg-card px-3 py-2 rounded-lg shadow-lg border border-border whitespace-nowrap"
                >
                  <span className="text-sm font-medium">{action.label}</span>
                </motion.div>

                {/* Button */}
                <Button
                  onClick={() => handleActionClick(action)}
                  size="icon"
                  className="w-12 h-12 rounded-full shadow-lg"
                  data-testid={action.testId || `${testId}-action-${index}`}
                >
                  {action.icon}
                </Button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/50 backdrop-blur-sm -z-10"
            onClick={toggleOpen}
            data-testid={`${testId}-backdrop`}
          />
        )}
      </AnimatePresence>

      {/* Main Button */}
      <motion.div
        animate={{ rotate: isOpen ? 45 : 0 }}
        transition={{ duration: 0.2 }}
      >
        <Button
          onClick={toggleOpen}
          size="icon"
          className={cn(
            "w-16 h-16 rounded-full shadow-2xl",
            "bg-primary hover:bg-primary/90 border-4 border-background"
          )}
          data-testid={`${testId}-toggle`}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
        </Button>
      </motion.div>
    </div>
  );
}
