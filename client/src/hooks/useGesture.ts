import { useRef, useCallback } from "react";
import { PanInfo, useMotionValue, useTransform } from "framer-motion";

export interface GestureHandlers {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onLongPress?: () => void;
  onPinchZoom?: (scale: number) => void;
  onPullToRefresh?: () => void;
}

interface UseGestureOptions {
  swipeThreshold?: number;
  longPressThreshold?: number;
  enableHaptic?: boolean;
}

export function useGesture(
  handlers: GestureHandlers,
  options: UseGestureOptions = {}
) {
  const {
    swipeThreshold = 50,
    longPressThreshold = 500,
    enableHaptic = true,
  } = options;

  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const touchStartTime = useRef<number>(0);
  const initialDistance = useRef<number>(0);

  const triggerHaptic = useCallback(() => {
    if (enableHaptic && "vibrate" in navigator) {
      navigator.vibrate(10);
    }
  }, [enableHaptic]);

  const handleDragStart = useCallback(() => {
    touchStartTime.current = Date.now();
    
    if (handlers.onLongPress) {
      longPressTimer.current = setTimeout(() => {
        triggerHaptic();
        handlers.onLongPress?.();
      }, longPressThreshold);
    }
  }, [handlers, longPressThreshold, triggerHaptic]);

  const handleDrag = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }
    },
    []
  );

  const handleDragEnd = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }

      const { offset, velocity } = info;
      const swipeVelocity = Math.abs(velocity.x) > Math.abs(velocity.y) ? velocity.x : velocity.y;
      const isQuickSwipe = Math.abs(swipeVelocity) > 500;

      if (Math.abs(offset.x) > Math.abs(offset.y)) {
        if (offset.x > swipeThreshold || (isQuickSwipe && offset.x > 20)) {
          triggerHaptic();
          handlers.onSwipeRight?.();
        } else if (offset.x < -swipeThreshold || (isQuickSwipe && offset.x < -20)) {
          triggerHaptic();
          handlers.onSwipeLeft?.();
        }
      } else {
        if (offset.y > swipeThreshold || (isQuickSwipe && offset.y > 20)) {
          triggerHaptic();
          if (offset.y > 100 && handlers.onPullToRefresh) {
            handlers.onPullToRefresh();
          } else {
            handlers.onSwipeDown?.();
          }
        } else if (offset.y < -swipeThreshold || (isQuickSwipe && offset.y < -20)) {
          triggerHaptic();
          handlers.onSwipeUp?.();
        }
      }
    },
    [handlers, swipeThreshold, triggerHaptic]
  );

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (e.touches.length === 2 && handlers.onPinchZoom) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      initialDistance.current = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
    }
  }, [handlers]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length === 2 && handlers.onPinchZoom && initialDistance.current > 0) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const currentDistance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      const scale = currentDistance / initialDistance.current;
      handlers.onPinchZoom(scale);
    }
  }, [handlers]);

  return {
    drag: true,
    dragConstraints: { left: 0, right: 0, top: 0, bottom: 0 },
    dragElastic: 0.2,
    onDragStart: handleDragStart,
    onDrag: handleDrag,
    onDragEnd: handleDragEnd,
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
  };
}

export function usePullToRefresh(onRefresh: () => void | Promise<void>) {
  const y = useMotionValue(0);
  const opacity = useTransform(y, [0, 100], [0, 1]);
  const scale = useTransform(y, [0, 100], [0.8, 1]);

  const handleDragEnd = useCallback(
    async (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (info.offset.y > 100) {
        await onRefresh();
      }
      y.set(0);
    },
    [onRefresh, y]
  );

  return {
    y,
    opacity,
    scale,
    drag: "y" as const,
    dragConstraints: { top: 0, bottom: 150 },
    dragElastic: 0.3,
    onDragEnd: handleDragEnd,
  };
}
