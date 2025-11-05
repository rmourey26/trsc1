import { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface MobileFiltersProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: () => void;
  onReset: () => void;
  children: ReactNode;
  activeFiltersCount?: number;
  className?: string;
  testId?: string;
}

export function MobileFilters({
  isOpen,
  onClose,
  onApply,
  onReset,
  children,
  activeFiltersCount = 0,
  className,
  testId = "mobile-filters",
}: MobileFiltersProps) {
  const handleApply = () => {
    onApply();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            onClick={onClose}
            data-testid={`${testId}-backdrop`}
          />

          {/* Filter Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={cn(
              "fixed right-0 top-0 bottom-0 z-50",
              "w-full max-w-sm bg-card shadow-2xl",
              "flex flex-col",
              className
            )}
            data-testid={testId}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <Filter className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold">Filters</h2>
                {activeFiltersCount > 0 && (
                  <Badge variant="default" className="ml-2">
                    {activeFiltersCount}
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                data-testid={`${testId}-close`}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Filter Content */}
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-6" data-testid={`${testId}-content`}>
                {children}
              </div>
            </ScrollArea>

            {/* Footer Actions */}
            <div className="p-4 border-t border-border space-y-2">
              <Button
                onClick={handleApply}
                className="w-full"
                size="lg"
                data-testid={`${testId}-apply`}
              >
                Apply Filters
              </Button>
              <Button
                onClick={onReset}
                variant="outline"
                className="w-full"
                size="lg"
                data-testid={`${testId}-reset`}
              >
                Reset All
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
