import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FloatingActionButtonProps {
  onClick: () => void;
  icon?: ReactNode;
  label?: string;
  className?: string;
  testId?: string;
  position?: "bottom-right" | "bottom-center" | "bottom-left";
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "w-12 h-12",
  md: "w-14 h-14",
  lg: "w-16 h-16",
};

const positionClasses = {
  "bottom-right": "bottom-20 right-6 md:bottom-8 md:right-8",
  "bottom-center": "bottom-20 left-1/2 -translate-x-1/2 md:bottom-8",
  "bottom-left": "bottom-20 left-6 md:bottom-8 md:left-8",
};

export function FloatingActionButton({
  onClick,
  icon = <Plus className="w-6 h-6" />,
  label,
  className,
  testId = "fab",
  position = "bottom-right",
  size = "lg",
}: FloatingActionButtonProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className={cn(
        "fixed z-50",
        positionClasses[position],
        className
      )}
      data-testid={testId}
    >
      <Button
        onClick={onClick}
        size="icon"
        className={cn(
          "rounded-full shadow-2xl bg-primary hover:bg-primary/90",
          "border-4 border-background",
          sizeClasses[size]
        )}
        data-testid={`${testId}-button`}
      >
        {icon}
        {label && <span className="sr-only">{label}</span>}
      </Button>
    </motion.div>
  );
}
