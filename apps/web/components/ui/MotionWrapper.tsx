"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface MotionWrapperProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  direction?: "up" | "down" | "left" | "right";
  className?: string;
}

export default function MotionWrapper({
  children,
  delay = 0,
  duration = 0.6,
  direction = "up",
  className = ""
}: MotionWrapperProps) {

  const directions = {
    up: { y: 20 },
    down: { y: -20 },
    left: { x: 20 },
    right: { x: -20 },
  };

  return (
    <motion.div
      className={className}

      // nunca ocultar UI en SSR
      initial={{ opacity: 1 }}

      // animación real
      animate={{
        opacity: 1,
        x: 0,
        y: 0
      }}

      // estado inicial visual SOLO en cliente (sin romper SSR)
      style={directions[direction]}

      transition={{
        duration,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      {children}
    </motion.div>
  );
}