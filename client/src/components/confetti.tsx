import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface ConfettiProps {
  show: boolean;
  onComplete?: () => void;
}

export function Confetti({ show, onComplete }: ConfettiProps) {
  const [pieces, setPieces] = useState<{ id: number; x: number; color: string; rotation: number }[]>([]);

  useEffect(() => {
    if (show) {
      const confettiPieces = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        color: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"][Math.floor(Math.random() * 5)],
        rotation: Math.random() * 360,
      }));
      setPieces(confettiPieces);

      const timer = setTimeout(() => {
        setPieces([]);
        onComplete?.();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!show || pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((piece) => (
        <motion.div
          key={piece.id}
          className="absolute w-3 h-3 rounded-sm"
          style={{
            backgroundColor: piece.color,
            left: `${piece.x}%`,
            top: "-10%",
          }}
          initial={{
            y: 0,
            rotate: piece.rotation,
            opacity: 1,
          }}
          animate={{
            y: "120vh",
            rotate: piece.rotation + 720,
            opacity: 0,
          }}
          transition={{
            duration: 2 + Math.random(),
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
}
