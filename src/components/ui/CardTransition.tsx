"use client";

import { motion } from "framer-motion";

type TextBox = { x: number; y: number; width: number; fontSize: string; lineHeight: string; color: string };
export type MovingText = { from: TextBox; to: TextBox; fontFamily: string; fontWeight: string; text: string; suffix?: string };
export const cardSurface = "bg-[color-mix(in_srgb,white_55%,rgb(var(--hero)))]";
export const frameMotion = { duration: 0.4, ease: "easeInOut" } as const;

function measureText(element: Element, stage: DOMRect): TextBox {
  const box = element.getBoundingClientRect();
  const { fontSize, lineHeight, color } = getComputedStyle(element);
  return { x: box.left - stage.left, y: box.top - stage.top, width: box.width, fontSize, lineHeight, color };
}

export function movingText(from: Element, to: Element, stage: DOMRect, text: string, suffix?: string): MovingText {
  const { fontFamily, fontWeight } = getComputedStyle(from);
  return { from: measureText(from, stage), to: measureText(to, stage), fontFamily, fontWeight, text, suffix };
}

export function SharedText({ movement, closing }: {
  movement: MovingText;
  closing: boolean;
}) {
  return (
    <motion.span
      className="absolute left-0 top-0 block"
      style={{ fontFamily: movement.fontFamily, fontWeight: movement.fontWeight }}
      initial={movement.from}
      animate={movement.to}
      transition={frameMotion}
    >
      {movement.text}
      {movement.suffix && (
        <motion.span
          initial={{ opacity: closing ? 0 : 1 }}
          animate={{ opacity: closing ? 1 : 0 }}
          transition={{ delay: 0.24, duration: 0.13 }}
        >
          {movement.suffix}
        </motion.span>
      )}
    </motion.span>
  );
}
