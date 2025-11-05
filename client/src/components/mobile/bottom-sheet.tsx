import { useState, useEffect, useRef, ReactNode } from "react";
import { motion, AnimatePresence, PanInfo, useMotionValue, useTransform } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type SnapPoint = "collapsed" | "half" | "full";

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  snapPoints?: SnapPoint[];
  defaultSnap?: SnapPoint;
  showHandle?: boolean;
  showClose?: boolean;
  className?: string;
  testId?: string;
}

const SNAP_HEIGHTS = {
  collapsed: 0.2,
  half: 0.5,
  full: 0.9,
};

export function BottomSheet({
  isOpen,
  onClose,
  children,
  title,
  snapPoints = ["half", "full"],
  defaultSnap = "half",
  showHandle = true,
  showClose = true,
  className,
  testId = "bottom-sheet",
}: BottomSheetProps) {
  const [currentSnap, setCurrentSnap] = useState<SnapPoint>(defaultSnap);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== "undefined" && window.visualViewport) {
        const keyboardHeight = window.innerHeight - window.visualViewport.height;
        setKeyboardHeight(Math.max(0, keyboardHeight));
      }
    };

    if (typeof window !== "undefined" && window.visualViewport) {
      window.visualViewport.addEventListener("resize", handleResize);
      return () => window.visualViewport.removeEventListener("resize", handleResize);
    }
  }, []);

  const getCurrentHeight = () => {
    const windowHeight = window.innerHeight;
    return windowHeight * SNAP_HEIGHTS[currentSnap];
  };

  const getSnapHeight = (snap: SnapPoint) => {
    return window.innerHeight * SNAP_HEIGHTS[snap];
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const currentHeight = getCurrentHeight();
    const newY = currentHeight + info.offset.y;
    const velocity = info.velocity.y;

    if (velocity > 500 || newY < currentHeight * 0.5) {
      onClose();
      return;
    }

    let nearestSnap = currentSnap;
    let minDistance = Infinity;

    snapPoints.forEach((snap) => {
      const snapHeight = getSnapHeight(snap);
      const distance = Math.abs(snapHeight - (currentHeight - info.offset.y));
      if (distance < minDistance) {
        minDistance = distance;
        nearestSnap = snap;
      }
    });

    setCurrentSnap(nearestSnap);
  };

  const sheetHeight = getCurrentHeight();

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
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
            onClick={onClose}
            data-testid={`${testId}-backdrop`}
          />

          {/* Bottom Sheet */}
          <motion.div
            ref={sheetRef}
            initial={{ y: "100%" }}
            animate={{ 
              y: keyboardHeight > 0 ? -keyboardHeight : 0,
              height: sheetHeight 
            }}
            exit={{ y: "100%" }}
            transition={{ 
              type: "spring",
              damping: 30,
              stiffness: 300,
            }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            style={{ y }}
            className={cn(
              "fixed bottom-0 left-0 right-0 z-50",
              "bg-card rounded-t-3xl shadow-2xl",
              "flex flex-col overflow-hidden",
              className
            )}
            data-testid={testId}
          >
            {/* Drag Handle */}
            {showHandle && (
              <div className="flex items-center justify-center py-3" data-testid={`${testId}-handle`}>
                <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30" />
              </div>
            )}

            {/* Header */}
            {(title || showClose) && (
              <div className="flex items-center justify-between px-6 pb-4 pt-2">
                {title && (
                  <h2 className="text-xl font-semibold" data-testid={`${testId}-title`}>
                    {title}
                  </h2>
                )}
                {showClose && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="ml-auto"
                    data-testid={`${testId}-close`}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                )}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 pb-6" data-testid={`${testId}-content`}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
