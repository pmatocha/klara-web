"use client";

import { motion } from "framer-motion";

type TextBox = { x: number; y: number; width: number; fontSize: string; lineHeight: string; color: string };
export type MovingText = {
  from: TextBox;
  to: TextBox;
  fontFamily: string;
  fontWeight: string;
  text: string;
  suffix?: string;
  fixedLayout?: { singleLine: boolean };
};
export const cardSurface = "bg-[color-mix(in_srgb,white_55%,rgb(var(--hero)))]";
export const frameMotion = { duration: 0.4, ease: "easeInOut" } as const;

function measureText(element: Element, stage: DOMRect): TextBox {
  const box = element.getBoundingClientRect();
  const { fontSize, lineHeight, color } = getComputedStyle(element);
  return { x: box.left - stage.left, y: box.top - stage.top, width: box.width, fontSize, lineHeight, color };
}

function isSingleLine(element: Element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  const rects = Array.from(range.getClientRects());
  return rects.every((rect) => Math.abs(rect.top - rects[0].top) < 1);
}

export function movingText(from: Element, to: Element, stage: DOMRect, text: string, {
  suffix,
  preserveLineBreaks,
}: { suffix?: string; preserveLineBreaks?: boolean } = {}): MovingText {
  const { fontFamily, fontWeight } = getComputedStyle(from);
  return {
    from: measureText(from, stage),
    to: measureText(to, stage),
    fontFamily,
    fontWeight,
    text,
    suffix,
    fixedLayout: preserveLineBreaks ? { singleLine: isSingleLine(from) } : undefined,
  };
}

export function SharedText({ movement, closing }: {
  movement: MovingText;
  closing: boolean;
}) {
  const { from, to, fixedLayout } = movement;

  return (
    <motion.span
      className="absolute left-0 top-0 block"
      style={{
        fontFamily: movement.fontFamily,
        fontWeight: movement.fontWeight,
        ...(fixedLayout && {
          width: from.width,
          fontSize: from.fontSize,
          lineHeight: from.lineHeight,
          whiteSpace: fixedLayout.singleLine ? "nowrap" : undefined,
          transformOrigin: "top left",
        }),
      }}
      initial={fixedLayout ? { x: from.x, y: from.y, color: from.color, scale: 1 } : from}
      animate={fixedLayout ? {
        x: to.x,
        y: to.y,
        color: to.color,
        scale: Number.parseFloat(to.fontSize) / Number.parseFloat(from.fontSize),
      } : to}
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
