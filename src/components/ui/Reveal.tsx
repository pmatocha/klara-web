"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";

type Props = {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  once?: boolean;
  className?: string;
};

export function Reveal({
  children,
  delay = 0,
  y = 12,
  once = true,
  className,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { margin: "0px 0px -5% 0px", amount: "some", once });
  const [focused, setFocused] = useState(false);
  const reduce = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      className={`section-reveal ${className ?? ""}`}
      onFocusCapture={() => setFocused(true)}
      initial={reduce ? { opacity: 1 } : { opacity: 0, y }}
      animate={
        reduce
          ? { opacity: 1, y: 0 }
          : inView || focused
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y }
      }
      transition={{ duration: reduce || focused ? 0 : 0.55, ease: "easeOut", delay: reduce || focused ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}
