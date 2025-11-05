import { ReactNode, useState } from "react";
import { motion, PanInfo, useMotionValue, useTransform } from "framer-motion";
import { Trash2, Edit, Star, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SwipeAction {
  icon: ReactNode;
  label: string;
  color: string;
  bgColor: string;
  onAction: () => void;
  side: "left" | "right";
}

interface SwipeableItemProps {
  children: ReactNode;
  leftActions?: SwipeAction[];
  rightActions?: SwipeAction[];
  className?: string;
  testId?: string;
  onSwipeComplete?: (action: SwipeAction) => void;
}

export function SwipeableItem({
  children,
  leftActions = [],
  rightActions = [],
  className,
  testId = "swipeable-item",
  onSwipeComplete,
}: SwipeableItemProps) {
  const [isRevealing, setIsRevealing] = useState(false);
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [1, 0.8, 1, 0.8, 1]);

  const triggerHaptic = () => {
    if ("vibrate" in navigator) {
      navigator.vibrate(10);
    }
  };

  const handleDragStart = () => {
    setIsRevealing(true);
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsRevealing(false);
    
    const offset = info.offset.x;
    const velocity = Math.abs(info.velocity.x);
    const threshold = 80;

    if (Math.abs(offset) > threshold || velocity > 500) {
      let triggeredAction: SwipeAction | null = null;

      if (offset > 0 && leftActions.length > 0) {
        triggeredAction = leftActions[0];
      } else if (offset < 0 && rightActions.length > 0) {
        const actionIndex = Math.min(
          Math.floor(Math.abs(offset) / threshold) - 1,
          rightActions.length - 1
        );
        triggeredAction = rightActions[actionIndex];
      }

      if (triggeredAction) {
        triggerHaptic();
        triggeredAction.onAction();
        onSwipeComplete?.(triggeredAction);
      }
    }

    x.set(0);
  };

  const renderActions = (actions: SwipeAction[], side: "left" | "right") => {
    if (actions.length === 0) return null;

    return (
      <div
        className={cn(
          "absolute inset-y-0 flex items-center gap-2",
          side === "left" ? "left-0 pl-4" : "right-0 pr-4"
        )}
      >
        {actions.map((action, index) => (
          <motion.div
            key={index}
            className={cn(
              "flex flex-col items-center justify-center gap-1",
              "min-w-[4rem] h-full rounded-lg px-3",
              action.bgColor
            )}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: isRevealing ? 1 : 0,
              scale: isRevealing ? 1 : 0.8
            }}
            transition={{ duration: 0.2 }}
          >
            <div className={cn("text-white", action.color)}>
              {action.icon}
            </div>
            <span className="text-xs font-medium text-white">{action.label}</span>
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <div className="relative overflow-hidden" data-testid={testId}>
      {renderActions(leftActions, "left")}
      {renderActions(rightActions, "right")}
      
      <motion.div
        drag="x"
        dragConstraints={{ left: -200, right: 200 }}
        dragElastic={0.2}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        style={{ x, opacity }}
        className={cn(
          "relative bg-card cursor-grab active:cursor-grabbing",
          className
        )}
        data-testid={`${testId}-content`}
      >
        {children}
      </motion.div>
    </div>
  );
}

export const defaultSwipeActions = {
  delete: (onDelete: () => void): SwipeAction => ({
    icon: <Trash2 className="w-5 h-5" />,
    label: "Delete",
    color: "text-white",
    bgColor: "bg-destructive",
    onAction: onDelete,
    side: "right",
  }),
  
  edit: (onEdit: () => void): SwipeAction => ({
    icon: <Edit className="w-5 h-5" />,
    label: "Edit",
    color: "text-white",
    bgColor: "bg-primary",
    onAction: onEdit,
    side: "right",
  }),
  
  favorite: (onFavorite: () => void): SwipeAction => ({
    icon: <Star className="w-5 h-5" />,
    label: "Favorite",
    color: "text-white",
    bgColor: "bg-yellow-500",
    onAction: onFavorite,
    side: "left",
  }),
  
  categorize: (onCategorize: () => void): SwipeAction => ({
    icon: <Tag className="w-5 h-5" />,
    label: "Tag",
    color: "text-white",
    bgColor: "bg-blue-500",
    onAction: onCategorize,
    side: "left",
  }),
};
